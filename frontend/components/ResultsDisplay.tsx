'use client';

import { AnalysisResult } from '@/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ResultsDisplayProps {
  result: AnalysisResult;
}

export default function ResultsDisplay({ result }: ResultsDisplayProps) {
  // Combine all time series data
  const chartData = result.soc_series.map((item, idx) => ({
    timestamp: item.timestamp,
    soc: item.value,
    charge: result.charge_series[idx]?.value || 0,
    discharge: result.discharge_series[idx]?.value || 0,
    pv: result.pv_series[idx]?.value || 0,
    smp: result.smp_series[idx]?.value || 0,
    load: result.load_series[idx]?.value || 0,
  }));

  return (
    <div className="space-y-6" data-testid="analysis-results">
      {/* COMPACT RESULTS HEADER */}
      <div className="card-glass text-center py-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/10 via-sky-400/10 to-violet-400/10"></div>

        <div className="relative flex items-center justify-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-sky-500 rounded-2xl flex items-center justify-center shadow-xl">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-3xl font-bold">
              <span className="bg-gradient-to-r from-emerald-600 via-sky-600 to-emerald-600 bg-clip-text text-transparent">
                Analysis Results
              </span>
            </h2>
            <p className="text-lg text-gray-700 font-medium">
              Key Performance Indicators and System Metrics
            </p>
          </div>
        </div>
      </div>

      {/* DASHBOARD GRID - ALL KPIS + CONTRACT RISK IN ONE ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* PRIMARY KPIS - 3 COLUMNS ON DESKTOP, STACK ON MOBILE */}
        <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Round-Trip Efficiency */}
          <div className="kpi-card-energy">
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2">
                <svg className="w-7 h-7 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                <h3 className="kpi-label text-base">Round-Trip Efficiency</h3>
              </div>
              <p className="kpi-value text-5xl">
                {(result.kpi.round_trip_efficiency * 100).toFixed(1)}%
              </p>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full transition-all duration-1000"
                  style={{ width: `${result.kpi.round_trip_efficiency * 100}%` }}
                ></div>
              </div>
              <p className="text-base text-gray-700 font-medium relative z-10">
                Energy conversion efficiency
              </p>
            </div>
          </div>

          {/* Peak Reduction */}
          <div className="kpi-card-energy">
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2">
                <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                </svg>
                <h3 className="kpi-label text-base">Peak Reduction</h3>
              </div>
              <p className="kpi-value text-5xl">
                {result.kpi.peak_reduction.toFixed(2)} kW
              </p>
              <p className="text-base text-gray-700 font-medium relative z-10 mt-4">
                Maximum load reduction achieved
              </p>
            </div>
          </div>

          {/* PV Self-Consumption */}
          <div className="kpi-card-energy">
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2">
                <svg className="w-7 h-7 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <h3 className="kpi-label text-base">PV Self-Consumption</h3>
              </div>
              <p className="kpi-value text-5xl">
                {(result.kpi.pv_self_consumption * 100).toFixed(1)}%
              </p>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-1000"
                  style={{ width: `${result.kpi.pv_self_consumption * 100}%` }}
                ></div>
              </div>
              <p className="text-base text-gray-700 font-medium relative z-10">
                Solar energy utilized locally
              </p>
            </div>
          </div>
        </div>

        {/* CONTRACT RISK - PROMINENT SIDEBAR */}
        {result.contract_risk && (
          <div
            className={`lg:col-span-3 card-glass border-4 ${
              result.contract_risk.risk_level === 'high'
                ? 'border-red-600 bg-gradient-to-br from-red-50/80 to-white/80'
                : result.contract_risk.risk_level === 'medium'
                ? 'border-yellow-600 bg-gradient-to-br from-yellow-50/80 to-white/80'
                : 'border-emerald-600 bg-gradient-to-br from-emerald-50/80 to-white/80'
            }`}
            role="status"
            aria-live="polite"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                  result.contract_risk.risk_level === 'high'
                    ? 'bg-gradient-to-br from-red-500 to-red-600'
                    : result.contract_risk.risk_level === 'medium'
                    ? 'bg-gradient-to-br from-yellow-500 to-yellow-600'
                    : 'bg-gradient-to-br from-emerald-500 to-emerald-600'
                }`}>
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900">
                  Contract Risk
                </h3>
              </div>

              <div className="bg-white/90 p-4 rounded-xl border-2 border-gray-300 shadow-md">
                <p className="text-base text-gray-700 mb-2 font-semibold">
                  Discharge Duration:
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {result.contract_risk.hours_ok.toFixed(1)}h
                  <span className="text-base font-medium text-gray-700 ml-1">
                    / {result.contract_risk.required_hours}h
                  </span>
                </p>
              </div>

              <div
                className={`p-4 rounded-xl border-2 shadow-md ${
                  result.contract_risk.risk_level === 'high'
                    ? 'bg-red-100/80 border-red-700'
                    : result.contract_risk.risk_level === 'medium'
                    ? 'bg-yellow-100/80 border-yellow-700'
                    : 'bg-emerald-100/80 border-emerald-700'
                }`}
              >
                <p className="text-base text-gray-700 mb-2 font-semibold">Risk Level:</p>
                <p
                  className={`text-3xl font-bold uppercase tracking-wider ${
                    result.contract_risk.risk_level === 'high'
                      ? 'text-red-700'
                      : result.contract_risk.risk_level === 'medium'
                      ? 'text-yellow-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {result.contract_risk.risk_level}
                </p>
                {result.contract_risk.risk_level === 'high' && (
                  <p className="text-base text-red-700 font-semibold mt-2">
                    Not meeting contract requirements
                  </p>
                )}
                {result.contract_risk.risk_level === 'medium' && (
                  <p className="text-base text-yellow-700 font-semibold mt-2">
                    Close to contract threshold
                  </p>
                )}
                {result.contract_risk.risk_level === 'low' && (
                  <p className="text-base text-emerald-700 font-semibold mt-2">
                    Performing well
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECONDARY KPI CARDS - COMPACT 3-COLUMN GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-glass text-center py-5 hover:scale-105 transition-transform duration-300">
          <h3 className="kpi-label text-base mb-2">Total Charge</h3>
          <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent">
            {result.kpi.total_charge.toFixed(2)} kWh
          </p>
          <p className="text-base text-gray-700 font-medium mt-2">
            Energy stored in battery
          </p>
        </div>

        <div className="card-glass text-center py-5 hover:scale-105 transition-transform duration-300">
          <h3 className="kpi-label text-base mb-2">Total Discharge</h3>
          <p className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {result.kpi.total_discharge.toFixed(2)} kWh
          </p>
          <p className="text-base text-gray-700 font-medium mt-2">
            Energy released from battery
          </p>
        </div>

        <div className="card-glass text-center py-5 hover:scale-105 transition-transform duration-300">
          <h3 className="kpi-label text-base mb-2">SoC Violations</h3>
          <p className={`text-4xl font-bold ${
            result.kpi.soc_violation_count > 0
              ? 'text-red-700'
              : 'bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent'
          }`}>
            {result.kpi.soc_violation_count}
          </p>
          <p className="text-base text-gray-700 font-medium mt-2">
            {result.kpi.soc_violation_count > 0
              ? 'Violations detected'
              : 'No violations - healthy'}
          </p>
        </div>
      </div>

      {/* CHARTS GRID - 2 COLUMNS ON DESKTOP FOR MINIMAL SCROLLING */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* State of Charge Chart */}
        <div className="card-glass space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b-2 border-gradient-to-r from-sky-300 to-emerald-300">
            <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-blue-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                State of Charge (SoC)
              </h3>
              <p className="text-base text-gray-700 font-medium">
                Battery charge level over time
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 60 }}>
              <defs>
                <linearGradient id="socGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" strokeWidth={1.5} />
              <XAxis
                dataKey="timestamp"
                tick={{ fontSize: 12, fontWeight: 600, fill: '#475569' }}
                angle={-45}
                textAnchor="end"
                height={80}
                stroke="#475569"
                strokeWidth={2}
              />
              <YAxis
                label={{
                  value: 'SoC (%)',
                  angle: -90,
                  position: 'insideLeft',
                  style: { fontSize: 16, fontWeight: 700, fill: '#0f172a' }
                }}
                tick={{ fontSize: 14, fontWeight: 600, fill: '#475569' }}
                stroke="#475569"
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  fontSize: '14px',
                  fontWeight: 600,
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '2px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '10px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '16px', fontWeight: 700, paddingTop: '10px' }}
                iconSize={18}
              />
              <Line
                type="monotone"
                dataKey="soc"
                stroke="url(#socGradient)"
                strokeWidth={3}
                dot={false}
                name="Battery Charge Level"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Charge/Discharge Chart */}
        <div className="card-glass space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b-2 border-gradient-to-r from-emerald-300 to-red-300">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-red-500 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                Charge & Discharge
              </h3>
              <p className="text-base text-gray-700 font-medium">
                Battery charging and discharging activity
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 60 }}>
              <defs>
                <linearGradient id="chargeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                </linearGradient>
                <linearGradient id="dischargeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" strokeWidth={1.5} />
              <XAxis
                dataKey="timestamp"
                tick={{ fontSize: 12, fontWeight: 600, fill: '#475569' }}
                angle={-45}
                textAnchor="end"
                height={80}
                stroke="#475569"
                strokeWidth={2}
              />
              <YAxis
                label={{
                  value: 'Power (kW)',
                  angle: -90,
                  position: 'insideLeft',
                  style: { fontSize: 16, fontWeight: 700, fill: '#0f172a' }
                }}
                tick={{ fontSize: 14, fontWeight: 600, fill: '#475569' }}
                stroke="#475569"
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  fontSize: '14px',
                  fontWeight: 600,
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '2px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '10px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '16px', fontWeight: 700, paddingTop: '10px' }}
                iconSize={18}
              />
              <Line
                type="monotone"
                dataKey="charge"
                stroke="url(#chargeGradient)"
                strokeWidth={3}
                dot={false}
                name="Charging Power"
              />
              <Line
                type="monotone"
                dataKey="discharge"
                stroke="url(#dischargeGradient)"
                strokeWidth={3}
                dot={false}
                name="Discharging Power"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* LOAD, PV & SMP CHART - FULL WIDTH */}
      <div className="card-glass space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b-2 border-gradient-to-r from-sky-300 to-violet-300">
          <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-violet-600 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">
              Energy Load, Solar Production & Market Price
            </h3>
            <p className="text-base text-gray-700 font-medium">
              Energy demand (blue), solar generation (amber), and electricity price (purple)
            </p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" strokeWidth={1.5} />
            <XAxis
              dataKey="timestamp"
              tick={{ fontSize: 12, fontWeight: 600, fill: '#475569' }}
              angle={-45}
              textAnchor="end"
              height={80}
              stroke="#475569"
              strokeWidth={2}
            />
            <YAxis
              label={{
                value: 'Power / Price',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 16, fontWeight: 700, fill: '#0f172a' }
              }}
              tick={{ fontSize: 14, fontWeight: 600, fill: '#475569' }}
              stroke="#475569"
              strokeWidth={2}
            />
            <Tooltip
              contentStyle={{
                fontSize: '14px',
                fontWeight: 600,
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '2px solid #cbd5e1',
                borderRadius: '12px',
                padding: '10px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '16px', fontWeight: 700, paddingTop: '10px' }}
              iconSize={18}
            />
            <Line
              type="monotone"
              dataKey="load"
              stroke="#0369a1"
              strokeWidth={3}
              dot={false}
              name="Energy Load (kW)"
            />
            <Line
              type="monotone"
              dataKey="pv"
              stroke="#d97706"
              strokeWidth={3}
              dot={false}
              name="Solar PV (kW)"
            />
            <Line
              type="monotone"
              dataKey="smp"
              stroke="#7c3aed"
              strokeWidth={3}
              dot={false}
              name="Market Price (₩/kWh)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Errors & Warnings Section */}
      {result.errors && result.errors.length > 0 && (
        <div className="alert-error" role="alert">
          <h3 className="text-2xl font-bold mb-3">System Errors & Warnings</h3>
          <ul className="space-y-2">
            {result.errors.map((error, idx) => (
              <li key={idx} className="text-lg leading-relaxed pl-4 border-l-4 border-red-700">
                {error}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
