# Quick Start Guide

## Launch the Application (Docker)

1. **Start all services**:
```bash
./start-dev.sh
```

Or manually:
```bash
docker-compose up --build
```

2. **Access the application**:
   - Open your browser to: http://localhost:3000

3. **Upload and analyze**:
   - Click "Choose File" and select `storage/sample_load_data.csv`
   - Configure ESS parameters (defaults are pre-filled)
   - Click "Run Analysis"
   - View results with interactive charts

## Test the APIs

### Backend Health Check
```bash
curl http://localhost:8080/health
```

### Python Engine Health Check
```bash
curl http://localhost:8000/health
```

### Upload CSV
```bash
curl -X POST http://localhost:8080/api/analysis/upload \
  -F "file=@storage/sample_load_data.csv"
```

### Run Analysis
```bash
curl -X POST http://localhost:8080/api/analysis/run \
  -H "Content-Type: application/json" \
  -d '{
    "file_path": "/storage/sample_load_data.csv",
    "ess_spec": {
      "capacity": 10000,
      "chargeEfficiency": 0.95,
      "dischargeEfficiency": 0.95,
      "socMin": 10,
      "socMax": 90,
      "socInitial": 50
    }
  }'
```

## Stop the Application

```bash
docker-compose down
```

## Troubleshooting

### Port already in use
If you get port binding errors, check if the ports are already in use:
```bash
lsof -i :3000  # Frontend
lsof -i :8080  # Backend
lsof -i :8000  # Python
```

### View logs
```bash
docker-compose logs -f          # All services
docker-compose logs -f frontend # Frontend only
docker-compose logs -f api      # Backend only
docker-compose logs -f python-engine # Python only
```

### Rebuild containers
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up
```

### Clear database
```bash
rm -f data/ess.db
docker-compose restart api
```

## Development Mode

### Frontend only (with hot reload)
```bash
cd frontend
npm install
npm run dev
```

### Backend only
```bash
cd backend
go run main.go
```

### Python engine only
```bash
cd python-engine
pip install -r requirements.txt
python main.py
```

## CSV Data Format

Your CSV should have these columns:
- `timestamp`: Date/time in format "YYYY-MM-DD HH:MM:SS"
- `load`: Load demand in kW
- `pv`: PV generation in kW (optional)
- `smp`: System Marginal Price in ₩/kWh (optional)

Example:
```csv
timestamp,load,pv,smp
2024-01-01 00:00:00,5.2,0.0,95.5
2024-01-01 01:00:00,4.8,0.0,92.3
```

## Next Steps

1. Try different ESS configurations
2. Upload your own load data
3. Analyze the KPI metrics
4. Review the error detection results
5. Check contract risk assessment

For more details, see [README.md](README.md)
