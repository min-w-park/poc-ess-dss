'use client';

import { useEffect, useState } from 'react';
import { AnalysisResult } from '@/types';

interface SuccessCelebrationProps {
  result: AnalysisResult;
}

export default function SuccessCelebration({ result }: SuccessCelebrationProps) {
  const [show, setShow] = useState(false);
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; delay: number }>>([]);

  useEffect(() => {
    // Show celebration on mount
    setShow(true);

    // Generate confetti particles
    const particles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
    }));
    setConfetti(particles);

    // Auto-hide after animation
    const timer = setTimeout(() => setShow(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
      {/* Confetti */}
      {confetti.map((particle) => (
        <div
          key={particle.id}
          className="confetti"
          style={{
            left: `${particle.left}%`,
            animationDelay: `${particle.delay}s`,
          }}
        />
      ))}

      {/* Success Card */}
      <div className="success-celebration-card transform scale-0 animate-scale-in">
        <div className="text-center space-y-6">
          {/* Success Icon */}
          <div className="success-icon-container">
            <div className="success-checkmark">
              <div className="check-icon">
                <span className="icon-line line-tip"></span>
                <span className="icon-line line-long"></span>
                <div className="icon-circle"></div>
                <div className="icon-fix"></div>
              </div>
            </div>
          </div>

          {/* Success Message */}
          <div className="space-y-4">
            <h2 className="text-5xl font-black text-gray-900">
              Analysis Complete!
            </h2>
            <p className="text-3xl font-bold text-emerald-700">
              Your Energy Future Optimized
            </p>
          </div>

          {/* Quick Highlight */}
          <div className="bg-gradient-to-r from-emerald-50 to-blue-50 border-4 border-emerald-400 rounded-2xl p-8 shadow-xl">
            <p className="text-2xl text-gray-800 font-semibold mb-4">
              Key Achievement
            </p>
            <div className="text-6xl font-black text-emerald-600 mb-2">
              {(result.kpi.round_trip_efficiency * 100).toFixed(1)}%
            </div>
            <p className="text-xl text-gray-700 font-bold">
              System Efficiency
            </p>
          </div>

          {/* Energy Icon Animation */}
          <div className="flex justify-center gap-6 text-6xl">
            <span className="animate-bounce-slow">🌱</span>
            <span className="animate-bounce-slow" style={{ animationDelay: '0.2s' }}>
              ⚡
            </span>
            <span className="animate-bounce-slow" style={{ animationDelay: '0.4s' }}>
              🔋
            </span>
          </div>

          <p className="text-xl text-gray-600 font-medium">
            Scroll down to explore your detailed results
          </p>
        </div>
      </div>
    </div>
  );
}
