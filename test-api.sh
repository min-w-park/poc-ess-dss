#!/bin/bash

# ESS-DSS API Testing Script

echo "==============================================="
echo "ESS Decision Support System - API Test Script"
echo "==============================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Backend Health
echo -e "${YELLOW}Test 1: Backend Health Check${NC}"
BACKEND_HEALTH=$(curl -s http://localhost:8080/health)
if echo "$BACKEND_HEALTH" | grep -q "ok"; then
    echo -e "${GREEN}✓ Backend is healthy${NC}"
    echo "  Response: $BACKEND_HEALTH"
else
    echo -e "${RED}✗ Backend health check failed${NC}"
    exit 1
fi
echo ""

# Test 2: Python Engine Health
echo -e "${YELLOW}Test 2: Python Engine Health Check${NC}"
PYTHON_HEALTH=$(curl -s http://localhost:8000/health)
if echo "$PYTHON_HEALTH" | grep -q "ok"; then
    echo -e "${GREEN}✓ Python Engine is healthy${NC}"
    echo "  Response: $PYTHON_HEALTH"
else
    echo -e "${RED}✗ Python Engine health check failed${NC}"
    exit 1
fi
echo ""

# Test 3: CSV Upload
echo -e "${YELLOW}Test 3: CSV File Upload${NC}"
if [ -f "./storage/sample_load_data.csv" ]; then
    UPLOAD_RESPONSE=$(curl -s -X POST http://localhost:8080/api/analysis/upload \
      -F "file=@./storage/sample_load_data.csv")

    FILE_PATH=$(echo "$UPLOAD_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('file_path', ''))")

    if [ -n "$FILE_PATH" ]; then
        echo -e "${GREEN}✓ File uploaded successfully${NC}"
        echo "  File path: $FILE_PATH"
    else
        echo -e "${RED}✗ File upload failed${NC}"
        echo "  Response: $UPLOAD_RESPONSE"
        exit 1
    fi
else
    echo -e "${YELLOW}! Sample file not found, using default path${NC}"
    FILE_PATH="/storage/sample_load_data.csv"
fi
echo ""

# Test 4: Analysis Execution
echo -e "${YELLOW}Test 4: Running ESS Analysis${NC}"
ANALYSIS_RESPONSE=$(curl -s -X POST http://localhost:8080/api/analysis/run \
  -H "Content-Type: application/json" \
  -d "{
    \"file_path\": \"$FILE_PATH\",
    \"ess_spec\": {
      \"capacity\": 10000,
      \"chargeEfficiency\": 0.95,
      \"dischargeEfficiency\": 0.95,
      \"socMin\": 10,
      \"socMax\": 90,
      \"socInitial\": 50
    }
  }")

ANALYSIS_ID=$(echo "$ANALYSIS_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('id', ''))" 2>/dev/null)

if [ -n "$ANALYSIS_ID" ]; then
    echo -e "${GREEN}✓ Analysis completed successfully${NC}"
    echo "  Analysis ID: $ANALYSIS_ID"
    echo ""

    # Display KPIs
    echo -e "${YELLOW}KPIs:${NC}"
    echo "$ANALYSIS_RESPONSE" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    kpi = data.get('kpi', {})
    print(f\"  Round-trip Efficiency: {kpi.get('round_trip_efficiency', 0):.2%}\")
    print(f\"  Peak Reduction: {kpi.get('peak_reduction', 0):.2f} kW\")
    print(f\"  PV Self-Consumption: {kpi.get('pv_self_consumption', 0):.2%}\")
    print(f\"  Total Charge: {kpi.get('total_charge', 0):.2f} kWh\")
    print(f\"  Total Discharge: {kpi.get('total_discharge', 0):.2f} kWh\")
    print(f\"  SoC Violations: {kpi.get('soc_violation_count', 0)}\")

    risk = data.get('contract_risk', {})
    print(f\"\\n  Contract Risk: {risk.get('risk_level', 'unknown').upper()}\")
    print(f\"  Discharge Hours: {risk.get('hours_ok', 0):.1f} / {risk.get('required_hours', 0):.1f}\")

    errors = data.get('errors', [])
    if errors:
        print(f\"\\n  Errors/Warnings: {len(errors)}\")
        for err in errors[:3]:
            print(f\"    - {err}\")
except Exception as e:
    print(f\"  Error parsing response: {e}\")
"
else
    echo -e "${RED}✗ Analysis failed${NC}"
    echo "  Response: $ANALYSIS_RESPONSE"
    exit 1
fi
echo ""

# Test 5: Retrieve Analysis
echo -e "${YELLOW}Test 5: Retrieve Analysis Results${NC}"
if [ -n "$ANALYSIS_ID" ]; then
    RETRIEVE_RESPONSE=$(curl -s http://localhost:8080/api/analysis/$ANALYSIS_ID)
    RETRIEVE_ID=$(echo "$RETRIEVE_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('id', ''))" 2>/dev/null)

    if [ "$RETRIEVE_ID" = "$ANALYSIS_ID" ]; then
        echo -e "${GREEN}✓ Analysis retrieved successfully${NC}"
        echo "  Retrieved ID: $RETRIEVE_ID"
    else
        echo -e "${RED}✗ Failed to retrieve analysis${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}! Skipping (no analysis ID)${NC}"
fi
echo ""

# Summary
echo "==============================================="
echo -e "${GREEN}All tests passed successfully!${NC}"
echo "==============================================="
echo ""
echo "Your ESS Decision Support System is fully operational."
echo ""
echo "Access points:"
echo "  - Frontend:      http://localhost:3000"
echo "  - Backend API:   http://localhost:8080"
echo "  - Python Engine: http://localhost:8000"
echo ""
