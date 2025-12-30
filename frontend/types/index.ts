export interface ESSSpec {
  capacity: number; // Wh
  chargeEfficiency: number; // 0-1
  dischargeEfficiency: number; // 0-1
  socMin: number; // 0-100
  socMax: number; // 0-100
  socInitial: number; // 0-100
}

export interface AnalysisRequest {
  id?: string;
  file_path?: string;
  ess_spec: ESSSpec;
  created_at?: string;
  status?: string;
}

export interface TimeSeriesData {
  timestamp: string;
  value: number;
}

export interface KPI {
  round_trip_efficiency: number;
  peak_reduction: number;
  pv_self_consumption: number;
  soc_violation_count: number;
  total_charge: number;
  total_discharge: number;
}

export interface ContractRisk {
  hours_ok: number;
  required_hours: number;
  risk_level: string;
}

export interface AnalysisResult {
  id: string;
  soc_series: TimeSeriesData[];
  charge_series: TimeSeriesData[];
  discharge_series: TimeSeriesData[];
  pv_series: TimeSeriesData[];
  smp_series: TimeSeriesData[];
  load_series: TimeSeriesData[];
  kpi: KPI;
  errors: string[];
  contract_risk?: ContractRisk;
}
