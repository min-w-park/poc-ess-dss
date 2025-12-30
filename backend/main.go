package main

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	_ "modernc.org/sqlite"
)

var db *sql.DB

type ESSSpec struct {
	Capacity            float64 `json:"capacity"`
	ChargeEfficiency    float64 `json:"chargeEfficiency"`
	DischargeEfficiency float64 `json:"dischargeEfficiency"`
	SocMin              float64 `json:"socMin"`
	SocMax              float64 `json:"socMax"`
	SocInitial          float64 `json:"socInitial"`
}

type AnalysisRequest struct {
	ID        string   `json:"id,omitempty"`
	FilePath  string   `json:"file_path"`
	ESSSpec   ESSSpec  `json:"ess_spec"`
	CreatedAt string   `json:"created_at,omitempty"`
	Status    string   `json:"status,omitempty"`
}

func main() {
	// Initialize database
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "/data/ess.db"
	}

	// Ensure data directory exists
	os.MkdirAll(filepath.Dir(dbPath), 0755)

	var err error
	db, err = sql.Open("sqlite", dbPath)
	if err != nil {
		log.Fatal("Failed to open database:", err)
	}
	defer db.Close()

	// Create table
	createTable := `
	CREATE TABLE IF NOT EXISTS analysis_requests (
		id TEXT PRIMARY KEY,
		file_path TEXT NOT NULL,
		ess_spec TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		status TEXT DEFAULT 'pending',
		result_json TEXT
	);
	`
	if _, err := db.Exec(createTable); err != nil {
		log.Fatal("Failed to create table:", err)
	}

	// Ensure storage directory exists
	storagePath := os.Getenv("STORAGE_PATH")
	if storagePath == "" {
		storagePath = "/storage"
	}
	os.MkdirAll(storagePath, 0755)

	// Setup router
	r := chi.NewRouter()

	// Middleware
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:3000", "http://frontend:3000"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// Routes
	r.Get("/health", healthHandler)
	r.Post("/api/analysis/upload", uploadHandler)
	r.Post("/api/analysis/run", runAnalysisHandler)
	r.Get("/api/analysis/{id}", getAnalysisHandler)

	// Start server
	log.Println("Starting server on :8080")
	if err := http.ListenAndServe(":8080", r); err != nil {
		log.Fatal("Server failed:", err)
	}
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(map[string]string{
		"status": "ok",
	})
}

func uploadHandler(w http.ResponseWriter, r *http.Request) {
	// Parse multipart form
	if err := r.ParseMultipartForm(10 << 20); err != nil { // 10 MB max
		http.Error(w, "Failed to parse form", http.StatusBadRequest)
		return
	}

	file, header, err := r.FormFile("file")
	if err != nil {
		http.Error(w, "Failed to get file", http.StatusBadRequest)
		return
	}
	defer file.Close()

	// Create storage path
	storagePath := os.Getenv("STORAGE_PATH")
	if storagePath == "" {
		storagePath = "/storage"
	}

	filename := fmt.Sprintf("%d_%s", time.Now().Unix(), header.Filename)
	filepath := filepath.Join(storagePath, filename)

	// Save file
	dst, err := os.Create(filepath)
	if err != nil {
		http.Error(w, "Failed to save file", http.StatusInternalServerError)
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, file); err != nil {
		http.Error(w, "Failed to copy file", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"file_path": filepath,
	})
}

func runAnalysisHandler(w http.ResponseWriter, r *http.Request) {
	var req AnalysisRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Generate ID
	id := fmt.Sprintf("analysis_%d", time.Now().Unix())
	req.ID = id
	req.Status = "running"
	req.CreatedAt = time.Now().Format(time.RFC3339)

	// Save to database
	essSpecJSON, _ := json.Marshal(req.ESSSpec)
	_, err := db.Exec(
		"INSERT INTO analysis_requests (id, file_path, ess_spec, status) VALUES (?, ?, ?, ?)",
		req.ID, req.FilePath, string(essSpecJSON), req.Status,
	)
	if err != nil {
		log.Println("DB insert error:", err)
		http.Error(w, "Failed to save request", http.StatusInternalServerError)
		return
	}

	// Call Python engine
	pythonURL := os.Getenv("PYTHON_ENGINE_URL")
	if pythonURL == "" {
		pythonURL = "http://python-engine:8000"
	}

	pythonReq := map[string]interface{}{
		"file_path": req.FilePath,
		"ess_spec": map[string]float64{
			"capacity":             req.ESSSpec.Capacity,
			"charge_efficiency":    req.ESSSpec.ChargeEfficiency,
			"discharge_efficiency": req.ESSSpec.DischargeEfficiency,
			"soc_min":              req.ESSSpec.SocMin,
			"soc_max":              req.ESSSpec.SocMax,
			"soc_initial":          req.ESSSpec.SocInitial,
		},
	}

	jsonData, _ := json.Marshal(pythonReq)
	resp, err := http.Post(pythonURL+"/analyze", "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		log.Println("Python engine error:", err)
		db.Exec("UPDATE analysis_requests SET status = ? WHERE id = ?", "error", req.ID)
		http.Error(w, "Failed to connect to analysis engine", http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		log.Println("Python engine returned error:", string(body))
		db.Exec("UPDATE analysis_requests SET status = ? WHERE id = ?", "error", req.ID)
		http.Error(w, "Analysis failed", http.StatusInternalServerError)
		return
	}

	// Read result
	resultBody, err := io.ReadAll(resp.Body)
	if err != nil {
		log.Println("Failed to read result:", err)
		http.Error(w, "Failed to read result", http.StatusInternalServerError)
		return
	}

	// Save result to database
	_, err = db.Exec(
		"UPDATE analysis_requests SET status = ?, result_json = ? WHERE id = ?",
		"completed", string(resultBody), req.ID,
	)
	if err != nil {
		log.Println("Failed to update result:", err)
	}

	// Parse and return result
	var result map[string]interface{}
	json.Unmarshal(resultBody, &result)
	result["id"] = req.ID

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(result)
}

func getAnalysisHandler(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	var resultJSON string
	var status string
	err := db.QueryRow(
		"SELECT status, result_json FROM analysis_requests WHERE id = ?",
		id,
	).Scan(&status, &resultJSON)

	if err == sql.ErrNoRows {
		http.Error(w, "Analysis not found", http.StatusNotFound)
		return
	} else if err != nil {
		log.Println("DB query error:", err)
		http.Error(w, "Database error", http.StatusInternalServerError)
		return
	}

	if status != "completed" {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{
			"id":     id,
			"status": status,
		})
		return
	}

	// Return result
	var result map[string]interface{}
	json.Unmarshal([]byte(resultJSON), &result)
	result["id"] = id

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(result)
}
