'use client';

import { useEffect, useState } from 'react';

export default function HeroSection() {
  const [energyFlow, setEnergyFlow] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setEnergyFlow((prev) => (prev + 1) % 100);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hero-gradient rounded-2xl overflow-hidden mb-12 shadow-2xl">
      <div className="relative px-8 py-16 sm:px-12 sm:py-20">
        {/* Animated Energy Flow Background */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div
            className="energy-wave"
            style={{ transform: `translateX(${energyFlow - 100}%)` }}
          />
          <div
            className="energy-wave"
            style={{
              transform: `translateX(${energyFlow - 100}%)`,
              animationDelay: '0.5s',
            }}
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
          {/* Primary Message */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 bg-white/90 backdrop-blur-sm px-8 py-4 rounded-full border-3 border-emerald-500 shadow-lg">
              <div className="pulse-dot bg-emerald-500"></div>
              <span className="text-xl sm:text-2xl font-bold text-emerald-900 tracking-wide">
                CLEAN ENERGY. SMART STORAGE. SUSTAINABLE FUTURE.
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight tracking-tight drop-shadow-2xl">
              Energy Storage is the
              <span className="block mt-3 text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-cyan-200 to-blue-200 animate-gradient">
                Future of Energy
              </span>
            </h1>

            <p className="text-2xl sm:text-3xl text-white/95 font-semibold leading-relaxed max-w-4xl mx-auto drop-shadow-lg">
              Harness advanced battery technology to optimize renewable energy,
              reduce costs, and power a sustainable tomorrow.
            </p>
          </div>

          {/* Visual Energy Flow Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
            {/* Solar Energy */}
            <div className="energy-card bg-gradient-to-br from-amber-50 to-orange-50 border-amber-400">
              <div className="energy-icon text-6xl mb-4">☀️</div>
              <h3 className="text-2xl font-bold text-amber-900 mb-2">
                Capture Solar
              </h3>
              <p className="text-lg text-amber-800 font-semibold">
                Store excess renewable energy for when you need it most
              </p>
              <div className="energy-flow-bar bg-amber-200 mt-4">
                <div
                  className="energy-flow-fill bg-gradient-to-r from-amber-400 to-orange-500"
                  style={{ width: `${(energyFlow % 30) * 3.33}%` }}
                />
              </div>
            </div>

            {/* Energy Storage */}
            <div className="energy-card bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-400">
              <div className="energy-icon text-6xl mb-4">🔋</div>
              <h3 className="text-2xl font-bold text-blue-900 mb-2">
                Store Smart
              </h3>
              <p className="text-lg text-blue-800 font-semibold">
                Intelligent battery systems optimize every watt-hour
              </p>
              <div className="energy-flow-bar bg-blue-200 mt-4">
                <div
                  className="energy-flow-fill bg-gradient-to-r from-blue-400 to-cyan-500"
                  style={{
                    width: `${Math.min(
                      ((energyFlow % 30) + 30) * 1.66,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* Grid Optimization */}
            <div className="energy-card bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-400">
              <div className="energy-icon text-6xl mb-4">⚡</div>
              <h3 className="text-2xl font-bold text-emerald-900 mb-2">
                Power Efficiently
              </h3>
              <p className="text-lg text-emerald-800 font-semibold">
                Peak shaving and load balancing for maximum savings
              </p>
              <div className="energy-flow-bar bg-emerald-200 mt-4">
                <div
                  className="energy-flow-fill bg-gradient-to-r from-emerald-400 to-green-500"
                  style={{
                    width: `${Math.min(
                      ((energyFlow % 30) + 60) * 1.11,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="pt-8 border-t-2 border-white/30">
            <p className="text-xl text-white/90 font-semibold mb-6">
              Trusted Technology for a Cleaner Planet
            </p>
            <div className="flex flex-wrap justify-center gap-8 text-lg text-white/80 font-medium">
              <div className="flex items-center gap-3">
                <span className="text-3xl">✓</span>
                <span>Advanced Analytics</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl">✓</span>
                <span>Real-time Optimization</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl">✓</span>
                <span>Future-Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
