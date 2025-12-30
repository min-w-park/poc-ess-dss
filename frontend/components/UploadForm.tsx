'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ESSSpec } from '@/types';

interface UploadFormProps {
  onSubmit: (file: File, essSpec: ESSSpec) => void;
  isLoading: boolean;
}

export default function UploadForm({ onSubmit, isLoading }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<ESSSpec>({
    defaultValues: {
      capacity: 10000,
      chargeEfficiency: 0.95,
      dischargeEfficiency: 0.95,
      socMin: 10,
      socMax: 90,
      socInitial: 50,
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const onFormSubmit = (data: ESSSpec) => {
    if (!file) {
      alert('Please select a CSV file first');
      return;
    }
    onSubmit(file, data);
  };

  return (
    <div className="card-glass relative">
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-sky-400/10 to-emerald-400/10 rounded-full blur-3xl -z-10"></div>

      {/* Section Header with Icon */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
          <svg
            className="w-8 h-8 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-900">
          Configure Your Energy System
        </h2>
      </div>

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-10">
        {/* File Upload Section - Glassmorphic Card */}
        <div className="space-y-4 p-6 rounded-2xl bg-gradient-to-br from-white/60 to-white/40 border-2 border-white/50 backdrop-blur-sm shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-sky-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-xl font-bold">1</span>
            </div>
            <label
              htmlFor="file-upload"
              className="text-2xl font-bold text-gray-900"
            >
              Upload Energy Load Data (CSV)
            </label>
          </div>

          <input
            id="file-upload"
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            data-testid="csv-upload-input"
            className="block w-full text-xl text-gray-900 font-medium
              file:mr-6 file:py-4 file:px-8
              file:rounded-xl file:border-3
              file:text-xl file:font-bold
              file:bg-gradient-to-r file:from-sky-500 file:to-emerald-500
              file:text-white file:border-transparent
              hover:file:from-sky-600 hover:file:to-emerald-600
              file:cursor-pointer file:transition-all file:duration-300
              file:shadow-lg hover:file:shadow-xl
              border-3 border-gray-300 rounded-xl p-4 bg-white/80
              hover:border-sky-400 transition-all duration-200"
            aria-describedby="file-description"
          />

          {file && (
            <div className="mt-4 p-4 bg-gradient-to-r from-emerald-50 to-sky-50 border-3 border-emerald-400 rounded-xl shadow-md">
              <div className="flex items-center gap-3">
                <svg
                  className="w-6 h-6 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p id="file-description" className="text-xl text-emerald-800 font-semibold">
                  Selected: {file.name}
                </p>
              </div>
            </div>
          )}

          {!file && (
            <p
              id="file-description"
              className="mt-4 text-lg text-gray-600 font-medium bg-sky-50/50 p-4 rounded-lg border-2 border-sky-200"
            >
              No file selected. Choose a CSV file containing your energy load data to begin analysis.
            </p>
          )}
        </div>

        {/* ESS Configuration Section - Glassmorphic Card */}
        <div className="space-y-6 p-6 rounded-2xl bg-gradient-to-br from-white/60 to-white/40 border-2 border-white/50 backdrop-blur-sm shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-xl font-bold">2</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              System Parameters
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Capacity Input */}
            <div className="space-y-3">
              <label htmlFor="capacity" className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <svg className="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Battery Capacity (Wh)
              </label>
              <input
                id="capacity"
                type="number"
                {...register('capacity', { required: true, min: 0 })}
                className="input-large w-full"
                aria-invalid={errors.capacity ? 'true' : 'false'}
                aria-describedby={errors.capacity ? 'capacity-error' : undefined}
              />
              {errors.capacity && (
                <p id="capacity-error" className="error-text" role="alert">
                  Please enter a valid capacity (must be greater than 0)
                </p>
              )}
            </div>

            {/* Initial SoC Input */}
            <div className="space-y-3">
              <label htmlFor="socInitial" className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Initial State of Charge (%)
              </label>
              <input
                id="socInitial"
                type="number"
                step="0.1"
                {...register('socInitial', { required: true, min: 0, max: 100 })}
                className="input-large w-full"
                aria-invalid={errors.socInitial ? 'true' : 'false'}
                aria-describedby={errors.socInitial ? 'socInitial-error' : undefined}
              />
              {errors.socInitial && (
                <p id="socInitial-error" className="error-text" role="alert">
                  Please enter a value between 0 and 100
                </p>
              )}
            </div>

            {/* Charge Efficiency Input */}
            <div className="space-y-3">
              <label htmlFor="chargeEfficiency" className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                </svg>
                Charge Efficiency (0 to 1)
              </label>
              <input
                id="chargeEfficiency"
                type="number"
                step="0.01"
                {...register('chargeEfficiency', { required: true, min: 0, max: 1 })}
                className="input-large w-full"
                aria-invalid={errors.chargeEfficiency ? 'true' : 'false'}
                aria-describedby={errors.chargeEfficiency ? 'chargeEfficiency-error' : 'chargeEfficiency-help'}
              />
              <p id="chargeEfficiency-help" className="text-lg text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                Example: 0.95 means 95% efficiency
              </p>
              {errors.chargeEfficiency && (
                <p id="chargeEfficiency-error" className="error-text" role="alert">
                  Please enter a value between 0 and 1
                </p>
              )}
            </div>

            {/* Discharge Efficiency Input */}
            <div className="space-y-3">
              <label htmlFor="dischargeEfficiency" className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                </svg>
                Discharge Efficiency (0 to 1)
              </label>
              <input
                id="dischargeEfficiency"
                type="number"
                step="0.01"
                {...register('dischargeEfficiency', { required: true, min: 0, max: 1 })}
                className="input-large w-full"
                aria-invalid={errors.dischargeEfficiency ? 'true' : 'false'}
                aria-describedby={errors.dischargeEfficiency ? 'dischargeEfficiency-error' : 'dischargeEfficiency-help'}
              />
              <p id="dischargeEfficiency-help" className="text-lg text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                Example: 0.95 means 95% efficiency
              </p>
              {errors.dischargeEfficiency && (
                <p id="dischargeEfficiency-error" className="error-text" role="alert">
                  Please enter a value between 0 and 1
                </p>
              )}
            </div>

            {/* Min SoC Input */}
            <div className="space-y-3">
              <label htmlFor="socMin" className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                </svg>
                Minimum State of Charge (%)
              </label>
              <input
                id="socMin"
                type="number"
                step="0.1"
                {...register('socMin', { required: true, min: 0, max: 100 })}
                className="input-large w-full"
                aria-invalid={errors.socMin ? 'true' : 'false'}
                aria-describedby={errors.socMin ? 'socMin-error' : undefined}
              />
              {errors.socMin && (
                <p id="socMin-error" className="error-text" role="alert">
                  Please enter a value between 0 and 100
                </p>
              )}
            </div>

            {/* Max SoC Input */}
            <div className="space-y-3">
              <label htmlFor="socMax" className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                Maximum State of Charge (%)
              </label>
              <input
                id="socMax"
                type="number"
                step="0.1"
                {...register('socMax', { required: true, min: 0, max: 100 })}
                className="input-large w-full"
                aria-invalid={errors.socMax ? 'true' : 'false'}
                aria-describedby={errors.socMax ? 'socMax-error' : undefined}
              />
              {errors.socMax && (
                <p id="socMax-error" className="error-text" role="alert">
                  Please enter a value between 0 and 100
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button - Futuristic Gradient */}
        <button
          type="submit"
          disabled={isLoading}
          data-testid="run-analysis-button"
          className="relative w-full text-2xl py-6 px-8 font-bold text-white bg-gradient-to-r from-sky-600 via-emerald-600 to-sky-600 bg-size-200 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 border-none overflow-hidden group"
          style={{ backgroundSize: '200% auto' }}
          aria-busy={isLoading}
        >
          {/* Animated shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

          {isLoading ? (
            <span className="flex items-center justify-center gap-4 relative z-10">
              <span className="loading-spinner inline-block"></span>
              Analyzing Energy Data...
            </span>
          ) : (
            <span className="relative z-10 flex items-center justify-center gap-3">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Run Advanced Analysis
            </span>
          )}
        </button>
      </form>
    </div>
  );
}
