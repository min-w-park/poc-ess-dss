# ESS-DSS Deployment Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Development Setup](#development-setup)
4. [Production Deployment](#production-deployment)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software
- **Docker**: Version 20.10+
- **Docker Compose**: Version 1.29+
- **Git**: For version control (optional)

### Optional (for local development without Docker)
- **Node.js**: 18+ (for frontend development)
- **Go**: 1.20+ (for backend development)
- **Python**: 3.11+ (for analysis engine development)

### System Requirements
- **RAM**: Minimum 4GB (8GB recommended)
- **Disk**: 2GB free space
- **OS**: Linux, macOS, or Windows with WSL2

## Quick Start

### 1. Clone or Navigate to Project Directory

```bash
cd /Users/minwook/work/energy/ess-dss
```

### 2. Start All Services

**Option A: Using Docker Compose (Recommended)**
```bash
docker-compose up --build
```

**Option B: Using Start Script**
```bash
./start-dev.sh
```

**Option C: Using Makefile**
```bash
make up
```

### 3. Verify Services

Wait 10-15 seconds for all services to start, then test:

```bash
# Run automated tests
./test-api.sh

# Or manually check
curl http://localhost:8080/health
curl http://localhost:8000/health
```

### 4. Access Application

Open your browser and navigate to:
- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs (FastAPI auto-docs)

## Development Setup

### Running Services Individually

#### Frontend (with Hot Reload)
```bash
cd frontend
npm install
npm run dev
```
Access at: http://localhost:3000

#### Backend API
```bash
cd backend
go mod download
go run main.go
```
Access at: http://localhost:8080

#### Python Analysis Engine
```bash
cd python-engine
pip install -r requirements.txt
python main.py
```
Access at: http://localhost:8000

### Development Workflow

1. **Make Changes**: Edit files in your IDE
2. **Frontend**: Changes auto-reload (Next.js hot reload)
3. **Python**: Changes auto-reload (Uvicorn watch mode)
4. **Backend**: Restart service after changes:
   ```bash
   docker-compose restart api
   ```

### Environment Configuration

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` for custom configuration:
```env
# Backend
DB_PATH=/data/ess.db
STORAGE_PATH=/storage
PYTHON_ENGINE_URL=http://python-engine:8000

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## Production Deployment

### 1. Build Optimized Images

```bash
# Frontend - Production Build
cd frontend
npm run build

# Update docker-compose.yml for production
# Change command from 'npm run dev' to 'npm start'
```

### 2. Docker Compose Production Configuration

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://api:8080
      - NODE_ENV=production
    depends_on:
      - api
    restart: unless-stopped

  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      - PYTHON_ENGINE_URL=http://python-engine:8000
      - DB_PATH=/data/ess.db
      - STORAGE_PATH=/storage
    depends_on:
      - python-engine
    volumes:
      - ./storage:/storage
      - ./data:/data
    restart: unless-stopped

  python-engine:
    build:
      context: ./python-engine
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - STORAGE_PATH=/storage
    volumes:
      - ./storage:/storage
    restart: unless-stopped
```

### 3. Deploy with Production Config

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 4. Setup Nginx Reverse Proxy (Optional)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 5. Enable HTTPS with Let's Encrypt

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Testing

### Automated Testing

Run the comprehensive test suite:
```bash
./test-api.sh
```

This tests:
- Backend health endpoint
- Python engine health endpoint
- CSV file upload
- Analysis execution
- Result retrieval

### Manual Testing

#### 1. Test File Upload
```bash
curl -X POST http://localhost:8080/api/analysis/upload \
  -F "file=@storage/sample_load_data.csv"
```

#### 2. Test Analysis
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

#### 3. Test Frontend UI
1. Open http://localhost:3000
2. Click "Choose File" and select `storage/sample_load_data.csv`
3. Review default ESS parameters (pre-filled)
4. Click "Run Analysis"
5. View results with charts and KPIs

### Load Testing (Optional)

```bash
# Using Apache Bench
ab -n 100 -c 10 http://localhost:8080/health

# Using wrk
wrk -t4 -c100 -d30s http://localhost:8080/health
```

## Troubleshooting

### Services Won't Start

**Check if ports are in use:**
```bash
lsof -i :3000  # Frontend
lsof -i :8080  # Backend
lsof -i :8000  # Python
```

**Kill processes on ports:**
```bash
kill -9 $(lsof -t -i:3000)
```

**Check Docker is running:**
```bash
docker info
```

### Frontend Not Loading

**Check logs:**
```bash
docker-compose logs -f frontend
```

**Common issues:**
- npm install failed: Delete `frontend/node_modules` and rebuild
- Build errors: Check `frontend/.next` directory permissions

### Backend Errors

**Check logs:**
```bash
docker-compose logs -f api
```

**Common issues:**
- Database locked: Stop all services, delete `data/ess.db`, restart
- Port conflict: Change port in `docker-compose.yml`
- Cannot connect to Python engine: Ensure Python service is running

### Python Engine Issues

**Check logs:**
```bash
docker-compose logs -f python-engine
```

**Common issues:**
- Import errors: Rebuild image with `docker-compose build python-engine`
- File not found: Check storage volume mount permissions
- Analysis errors: Verify CSV format matches expected schema

### Database Issues

**Reset database:**
```bash
docker-compose down
rm -f data/ess.db
docker-compose up -d
```

**Backup database:**
```bash
cp data/ess.db data/ess.db.backup.$(date +%Y%m%d)
```

### Docker Issues

**Clean everything and rebuild:**
```bash
make clean
make rebuild
```

**Or manually:**
```bash
docker-compose down -v
docker system prune -af
docker-compose up --build
```

### Performance Issues

**Increase Docker resources:**
- Docker Desktop > Settings > Resources
- Increase Memory to 4GB+
- Increase CPUs to 2+

**Monitor resource usage:**
```bash
docker stats
```

## Monitoring

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f frontend
docker-compose logs -f python-engine
```

### Check Service Status

```bash
docker-compose ps
```

### Resource Usage

```bash
docker stats
```

## Backup and Recovery

### Backup Data

```bash
# Create backup directory
mkdir -p backups/$(date +%Y%m%d)

# Backup database
cp data/ess.db backups/$(date +%Y%m%d)/

# Backup uploaded files
tar -czf backups/$(date +%Y%m%d)/storage.tar.gz storage/
```

### Restore Data

```bash
# Restore database
cp backups/YYYYMMDD/ess.db data/

# Restore files
tar -xzf backups/YYYYMMDD/storage.tar.gz
```

## Maintenance

### Update Dependencies

**Frontend:**
```bash
cd frontend
npm update
npm audit fix
```

**Backend:**
```bash
cd backend
go get -u ./...
go mod tidy
```

**Python:**
```bash
cd python-engine
pip install --upgrade -r requirements.txt
```

### Clean Up Old Data

```bash
# Remove old analysis files (older than 30 days)
find storage/ -type f -mtime +30 -delete

# Vacuum database
sqlite3 data/ess.db "VACUUM;"
```

## Security Considerations

### Production Checklist

- [ ] Change default passwords/secrets
- [ ] Enable HTTPS/TLS
- [ ] Set up firewall rules
- [ ] Implement rate limiting
- [ ] Add authentication/authorization
- [ ] Enable CORS properly
- [ ] Set secure headers
- [ ] Regular security updates
- [ ] Implement logging and monitoring
- [ ] Backup strategy in place

### Recommended Security Headers

Add to Nginx config:
```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
```

## Support

For issues or questions:
1. Check logs: `docker-compose logs -f`
2. Review documentation: `README.md`, `QUICKSTART.md`
3. Run tests: `./test-api.sh`
4. Check service status: `docker-compose ps`

---

**Last Updated**: 2025-11-28
**Version**: 0.1.0
