# ESS Decision Support System (ESS-DSS)

Energy Storage System Decision Support System - A comprehensive platform for analyzing and optimizing ESS operations.

## Architecture

This MVP consists of three microservices orchestrated with Docker Compose:

- **Frontend** (Next.js + TypeScript + TailwindCSS) - Port 3000
- **Backend API** (Go + Chi Router + SQLite) - Port 8080
- **Analysis Engine** (Python + FastAPI + Pandas) - Port 8000

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- Go 1.21+ (for local development)
- Python 3.11+ (for local development)

### Running with Docker Compose

1. Start all services:
```bash
docker-compose up --build
```

2. Access the application:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080
   - Python Engine: http://localhost:8000

### Local Development

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

#### Backend
```bash
cd backend
go mod download
go run main.go
```

#### Python Engine
```bash
cd python-engine
pip install -r requirements.txt
python main.py
```

## UI Demo

![ESS-DSS UI demo](docs/demo-ui.gif)

To (re)record the demo using the real UI flow:

1. Start the stack (frontend must be reachable at `http://localhost:3000`).
2. In another terminal:

```bash
cd frontend
npm install
npx playwright install
npm run demo:record
```

The script uploads `storage/sample_load_data.csv`, runs analysis, and writes `docs/demo-ui.gif` (and `docs/demo-ui.webm`).

## Features

### Core Functionality

1. **CSV Upload**: Upload load data with timestamps
2. **ESS Configuration**:
   - Capacity (Wh)
   - Charge/Discharge efficiency
   - SoC min/max limits
   - Initial SoC

3. **Analysis Results**:
   - State of Charge (SoC) timeline
   - Charge/Discharge patterns
   - PV generation and consumption
   - System Marginal Price (SMP) correlation

4. **KPI Dashboard**:
   - Round-trip efficiency
   - Peak reduction
   - PV self-consumption rate
   - Total charge/discharge energy
   - SoC violation detection

5. **Error Detection**:
   - SoC boundary violations
   - Reverse discharge warnings
   - PV surplus waste alerts

6. **Contract Risk Assessment**:
   - Discharge duration tracking
   - Contract compliance scoring

## Demo Video

<video src="docs/demo-ui.webm" controls muted playsinline></video>

Generate the demo video with Playwright (records a short run using `storage/sample_load_data.csv`):

```bash
# Terminal 1: start services (API + engine)
docker-compose up --build

# Terminal 2: start the frontend
cd frontend
npm install
npx playwright install
npm run dev

# Terminal 3: record the demo
cd frontend
npm run demo:record
```

The recording is saved as `docs/demo-ui.webm`.

## API Endpoints

### Backend API (Port 8080)

- `GET /health` - Health check
- `POST /api/analysis/upload` - Upload CSV file
- `POST /api/analysis/run` - Run ESS analysis
- `GET /api/analysis/:id` - Get analysis results

### Python Engine (Port 8000)

- `GET /health` - Health check
- `POST /analyze` - Run analysis simulation

## CSV Format

Your CSV file should include the following columns:

```csv
timestamp,load,pv,smp
2024-01-01 00:00:00,5.2,0.0,95.5
2024-01-01 01:00:00,4.8,0.0,92.3
...
```

- `timestamp`: Date and time (YYYY-MM-DD HH:MM:SS)
- `load`: Load demand in kW
- `pv`: PV generation in kW (optional, defaults to 0)
- `smp`: System Marginal Price in ₩/kWh (optional, defaults to 100)

A sample file is provided at `storage/sample_load_data.csv`

## Database Schema

SQLite database (`/data/ess.db`):

```sql
CREATE TABLE analysis_requests (
    id TEXT PRIMARY KEY,
    file_path TEXT NOT NULL,
    ess_spec TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'pending',
    result_json TEXT
);
```

## Project Structure

```
ess-dss/
├── frontend/                 # Next.js frontend
│   ├── app/                 # App router pages
│   ├── components/          # React components
│   ├── lib/                 # API client
│   ├── types/               # TypeScript types
│   └── Dockerfile
├── backend/                 # Go API server
│   ├── main.go
│   ├── go.mod
│   └── Dockerfile
├── python-engine/           # Python analysis engine
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── storage/                 # File storage
│   └── sample_load_data.csv
├── data/                    # SQLite database (created on startup)
└── docker-compose.yml
```

## Development Roadmap

### Week 1 (Current MVP)
- [x] Project structure and Docker setup
- [x] Basic CSV upload and storage
- [x] Simple ESS simulation
- [x] Results visualization
- [x] Health checks

### Week 2 (Planned)
- [ ] Advanced ESS control strategies
- [ ] SMP-based optimization
- [ ] Historical data comparison
- [ ] Export reports (PDF/Excel)

### Week 3 (Planned)
- [ ] Multi-scenario analysis
- [ ] Cost-benefit calculations
- [ ] Battery degradation modeling
- [ ] Real-time monitoring dashboard

## Environment Variables

### Backend
- `DB_PATH`: Database file path (default: `/data/ess.db`)
- `STORAGE_PATH`: File storage path (default: `/storage`)
- `PYTHON_ENGINE_URL`: Python engine URL (default: `http://python-engine:8000`)

### Frontend
- `NEXT_PUBLIC_API_URL`: Backend API URL (default: `http://localhost:8080`)

### Python Engine
- `STORAGE_PATH`: File storage path (default: `/storage`)

## Troubleshooting

### Services not communicating
- Ensure all services are running: `docker-compose ps`
- Check logs: `docker-compose logs [service-name]`
- Verify network: `docker network inspect ess-dss_default`

### CSV upload fails
- Check file size (max 10MB)
- Verify CSV format matches expected structure
- Check storage directory permissions

### Analysis errors
- Verify CSV data is valid (no missing values)
- Check ESS spec parameters are within valid ranges
- Review Python engine logs: `docker-compose logs python-engine`

## License

MIT License - See LICENSE file for details

## Contributing

This is an MVP prototype. Contributions welcome!

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request
