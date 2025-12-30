.PHONY: help build up down logs clean test

help:
	@echo "ESS-DSS Development Commands"
	@echo "============================"
	@echo "make build    - Build all Docker containers"
	@echo "make up       - Start all services"
	@echo "make down     - Stop all services"
	@echo "make logs     - View logs from all services"
	@echo "make clean    - Remove containers, volumes, and database"
	@echo "make test     - Test API endpoints"
	@echo "make restart  - Restart all services"

build:
	docker-compose build

up:
	docker-compose up

up-detached:
	docker-compose up -d

down:
	docker-compose down

logs:
	docker-compose logs -f

clean:
	docker-compose down -v
	rm -f data/ess.db
	find storage -type f ! -name 'sample_load_data.csv' ! -name '.gitkeep' -delete

restart: down up

test:
	@echo "Testing Backend Health..."
	@curl -s http://localhost:8080/health | jq . || echo "Backend not ready"
	@echo "\nTesting Python Engine Health..."
	@curl -s http://localhost:8000/health | jq . || echo "Python engine not ready"
	@echo "\nTesting Frontend..."
	@curl -s http://localhost:3000 > /dev/null && echo "Frontend is up!" || echo "Frontend not ready"

status:
	docker-compose ps

rebuild: clean build up
