#!/bin/bash

echo "Starting ESS-DSS Development Environment..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "Error: Docker is not running. Please start Docker and try again."
    exit 1
fi

# Build and start services
echo "Building and starting Docker containers..."
docker-compose up --build

# Note: To run in detached mode, use: docker-compose up --build -d
# To view logs: docker-compose logs -f
# To stop: docker-compose down
