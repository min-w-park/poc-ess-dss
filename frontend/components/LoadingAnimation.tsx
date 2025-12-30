'use client';

import { useEffect, useState } from 'react';

export default function LoadingAnimation() {
  const [stage, setStage] = useState(0);
  const stages = [
    { label: 'Reading Energy Data', icon: '📊', color: 'text-blue-600' },
    { label: 'Analyzing Patterns', icon: '🔍', color: 'text-purple-600' },
    { label: 'Optimizing Storage', icon: '🔋', color: 'text-green-600' },
    { label: 'Calculating Savings', icon: '💰', color: 'text-amber-600' },
    { label: 'Finalizing Results', icon: '✨', color: 'text-emerald-600' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStage((prev) => (prev + 1) % stages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="card-high-contrast text-center py-16 bg-gradient-to-br from-blue-50 via-white to-emerald-50 border-4 border-blue-300 shadow-2xl">
      {/* Main Animation */}
      <div className="mb-10 relative">
        {/* Energy Flow Animation */}
        <div className="relative inline-block">
          <div className="battery-charging-animation mb-6">
            <div className="battery-shell">
              <div className="battery-level" />
              <div className="battery-tip" />
            </div>
          </div>

          {/* Pulsing Energy Particles */}
          <div className="energy-particles">
            <div className="particle particle-1" />
            <div className="particle particle-2" />
            <div className="particle particle-3" />
            <div className="particle particle-4" />
          </div>
        </div>
      </div>

      {/* Status Message */}
      <div className="space-y-6">
        <div className="flex items-center justify-center gap-4 mb-4">
          <span className={`text-7xl ${stages[stage].color} animate-bounce-slow`}>
            {stages[stage].icon}
          </span>
        </div>

        <h3 className="text-3xl font-bold text-gray-900">
          Analyzing Your Energy Data
        </h3>

        <p className="text-2xl font-semibold text-blue-700">
          {stages[stage].label}...
        </p>

        <div className="max-w-2xl mx-auto">
          <p className="text-xl text-gray-700 leading-relaxed mb-6">
            Our advanced algorithms are processing your energy data to identify
            optimal storage patterns and cost-saving opportunities.
          </p>

          {/* Progress Indicator */}
          <div className="w-full bg-gray-200 rounded-full h-5 overflow-hidden border-3 border-gray-300 shadow-inner">
            <div className="progress-bar-animated h-full bg-gradient-to-r from-blue-500 via-emerald-500 to-green-500" />
          </div>

          <p className="text-lg text-gray-600 mt-6 font-medium">
            This may take a moment. Thank you for your patience.
          </p>
        </div>

        {/* Stage Indicators */}
        <div className="flex justify-center gap-4 mt-8">
          {stages.map((s, idx) => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full transition-all duration-500 ${
                idx === stage
                  ? 'bg-blue-600 w-12'
                  : idx < stage
                  ? 'bg-emerald-500'
                  : 'bg-gray-300'
              }`}
              aria-label={`Stage ${idx + 1}: ${s.label}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
