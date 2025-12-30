from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import numpy as np
from typing import List, Dict, Optional
import os

app = FastAPI(title="ESS Analysis Engine")


class ESSSpec(BaseModel):
    capacity: float  # Wh
    charge_efficiency: float  # 0-1
    discharge_efficiency: float  # 0-1
    soc_min: float  # 0-100
    soc_max: float  # 0-100
    soc_initial: float  # 0-100


class AnalysisRequest(BaseModel):
    file_path: str
    ess_spec: Dict[str, float]


class TimeSeriesData(BaseModel):
    timestamp: str
    value: float


class KPI(BaseModel):
    round_trip_efficiency: float
    peak_reduction: float
    pv_self_consumption: float
    soc_violation_count: int
    total_charge: float
    total_discharge: float


class ContractRisk(BaseModel):
    hours_ok: float
    required_hours: float
    risk_level: str


class AnalysisResult(BaseModel):
    soc_series: List[TimeSeriesData]
    charge_series: List[TimeSeriesData]
    discharge_series: List[TimeSeriesData]
    pv_series: List[TimeSeriesData]
    smp_series: List[TimeSeriesData]
    load_series: List[TimeSeriesData]
    kpi: KPI
    errors: List[str]
    contract_risk: Optional[ContractRisk] = None


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/analyze", response_model=AnalysisResult)
def analyze(request: AnalysisRequest):
    try:
        # Parse ESS spec
        ess_spec = ESSSpec(**request.ess_spec)

        # Load CSV data
        df = load_csv_data(request.file_path)

        # Run simulation
        result = run_ess_simulation(df, ess_spec)

        return result

    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="CSV file not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


def load_csv_data(file_path: str) -> pd.DataFrame:
    """Load and parse CSV data"""
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    df = pd.read_csv(file_path)

    # Expected columns: timestamp, load, pv (optional), smp (optional)
    # Normalize column names
    df.columns = df.columns.str.lower().str.strip()

    # Ensure we have required columns
    if 'timestamp' not in df.columns:
        # Try to use first column as timestamp
        df['timestamp'] = df.iloc[:, 0]

    if 'load' not in df.columns:
        # Try common variations
        for col in df.columns:
            if 'load' in col.lower() or 'demand' in col.lower():
                df['load'] = df[col]
                break

    # Add default columns if missing
    if 'pv' not in df.columns:
        df['pv'] = 0.0

    if 'smp' not in df.columns:
        # Default SMP (System Marginal Price) - example values
        df['smp'] = 100.0  # ₩/kWh

    # Convert timestamp to datetime
    df['timestamp'] = pd.to_datetime(df['timestamp'])

    # Sort by timestamp
    df = df.sort_values('timestamp').reset_index(drop=True)

    return df


def run_ess_simulation(df: pd.DataFrame, ess_spec: ESSSpec) -> AnalysisResult:
    """Run ESS simulation and calculate KPIs"""

    n = len(df)

    # Initialize arrays
    soc = np.zeros(n)  # State of Charge (%)
    charge = np.zeros(n)  # Charge power (kW)
    discharge = np.zeros(n)  # Discharge power (kW)

    # Convert capacity from Wh to kWh for easier calculations
    capacity_kwh = ess_spec.capacity / 1000.0

    # Initial SoC
    soc[0] = ess_spec.soc_initial

    # Extract load and PV data
    load = df['load'].values
    pv = df['pv'].values
    smp = df['smp'].values

    # Calculate time intervals (assume hourly if not specified)
    if n > 1:
        time_diff = (df['timestamp'].iloc[1] - df['timestamp'].iloc[0]).total_seconds() / 3600.0
    else:
        time_diff = 1.0  # 1 hour

    errors = []

    # Simple ESS control strategy:
    # - Charge when PV > Load (surplus PV)
    # - Discharge when Load > PV (deficit)
    # - Consider SMP for optimization (higher SMP = prefer discharge)

    for i in range(n):
        net_load = load[i] - pv[i]  # Positive = deficit, Negative = surplus

        if net_load < 0:
            # Surplus - try to charge
            available_charge = min(
                abs(net_load),  # Available surplus power
                capacity_kwh * (ess_spec.soc_max - soc[i]) / 100.0 / time_diff,  # Max charge based on SoC limit
                capacity_kwh * 0.5  # Max charge rate (C-rate = 0.5)
            )

            if available_charge > 0.01:  # Minimum threshold
                charge[i] = available_charge
                # Update SoC
                if i < n - 1:
                    energy_stored = charge[i] * ess_spec.charge_efficiency * time_diff
                    soc[i + 1] = soc[i] + (energy_stored / capacity_kwh) * 100.0

        elif net_load > 0:
            # Deficit - try to discharge
            available_discharge = min(
                net_load,  # Required power
                capacity_kwh * (soc[i] - ess_spec.soc_min) / 100.0 / time_diff,  # Max discharge based on SoC limit
                capacity_kwh * 0.5  # Max discharge rate (C-rate = 0.5)
            )

            if available_discharge > 0.01:  # Minimum threshold
                discharge[i] = available_discharge
                # Update SoC
                if i < n - 1:
                    energy_discharged = discharge[i] * time_diff / ess_spec.discharge_efficiency
                    soc[i + 1] = soc[i] - (energy_discharged / capacity_kwh) * 100.0

        # Carry forward SoC if no charge/discharge
        if i < n - 1 and charge[i] == 0 and discharge[i] == 0:
            soc[i + 1] = soc[i]

        # Check for SoC violations
        if i < n - 1:
            if soc[i + 1] < ess_spec.soc_min:
                errors.append(f"SoC below minimum at {df['timestamp'].iloc[i]}: {soc[i + 1]:.1f}%")
                soc[i + 1] = ess_spec.soc_min
            elif soc[i + 1] > ess_spec.soc_max:
                errors.append(f"SoC above maximum at {df['timestamp'].iloc[i]}: {soc[i + 1]:.1f}%")
                soc[i + 1] = ess_spec.soc_max

    # Calculate KPIs
    total_charge = np.sum(charge) * time_diff  # kWh
    total_discharge = np.sum(discharge) * time_diff  # kWh

    # Round-trip efficiency
    if total_charge > 0:
        round_trip_eff = (total_discharge / total_charge) * ess_spec.charge_efficiency * ess_spec.discharge_efficiency
    else:
        round_trip_eff = 0.0

    # Peak reduction
    peak_without_ess = np.max(load - pv)
    peak_with_ess = np.max(load - pv - discharge + charge)
    peak_reduction = max(0, peak_without_ess - peak_with_ess)

    # PV self-consumption
    total_pv = np.sum(pv) * time_diff
    pv_to_load = np.sum(np.minimum(pv, load)) * time_diff
    pv_to_ess = np.sum(charge) * time_diff
    if total_pv > 0:
        pv_self_consumption = (pv_to_load + pv_to_ess) / total_pv
    else:
        pv_self_consumption = 0.0

    # SoC violations
    soc_violation_count = len([e for e in errors if "SoC" in e])

    # Contract risk assessment
    discharge_hours = np.sum(discharge > 0.1) * time_diff
    required_hours = 4.0  # Example: 4 hours minimum

    if discharge_hours >= required_hours:
        risk_level = "low"
    elif discharge_hours >= required_hours * 0.7:
        risk_level = "medium"
    else:
        risk_level = "high"

    contract_risk = ContractRisk(
        hours_ok=discharge_hours,
        required_hours=required_hours,
        risk_level=risk_level
    )

    # Prepare time series data
    timestamps = df['timestamp'].dt.strftime('%Y-%m-%d %H:%M:%S').tolist()

    soc_series = [TimeSeriesData(timestamp=t, value=float(v)) for t, v in zip(timestamps, soc)]
    charge_series = [TimeSeriesData(timestamp=t, value=float(v)) for t, v in zip(timestamps, charge)]
    discharge_series = [TimeSeriesData(timestamp=t, value=float(v)) for t, v in zip(timestamps, discharge)]
    pv_series = [TimeSeriesData(timestamp=t, value=float(v)) for t, v in zip(timestamps, pv)]
    smp_series = [TimeSeriesData(timestamp=t, value=float(v)) for t, v in zip(timestamps, smp)]
    load_series = [TimeSeriesData(timestamp=t, value=float(v)) for t, v in zip(timestamps, load)]

    kpi = KPI(
        round_trip_efficiency=round_trip_eff,
        peak_reduction=peak_reduction,
        pv_self_consumption=pv_self_consumption,
        soc_violation_count=soc_violation_count,
        total_charge=total_charge,
        total_discharge=total_discharge
    )

    return AnalysisResult(
        soc_series=soc_series,
        charge_series=charge_series,
        discharge_series=discharge_series,
        pv_series=pv_series,
        smp_series=smp_series,
        load_series=load_series,
        kpi=kpi,
        errors=errors,
        contract_risk=contract_risk
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
