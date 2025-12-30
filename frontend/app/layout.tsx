import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  // Optimize for readability
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'ESS Decision Support System - Future of Energy',
  description: 'Advanced Energy Storage System Analysis - Harness the power of intelligent battery optimization for a sustainable future',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen">
          {/* Premium Navigation Bar with Energy Gradient */}
          <nav className="relative bg-white border-b-4 border-transparent shadow-xl overflow-hidden">
            {/* Subtle energy flow background */}
            <div className="absolute inset-0 bg-gradient-to-r from-sky-50 via-emerald-50 to-blue-50 opacity-40"></div>

            {/* Energy flow border effect */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 via-emerald-500 to-violet-500"></div>

            <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
              <div className="flex justify-between items-center" style={{ minHeight: '80px' }}>
                {/* Logo and Title */}
                <div className="flex items-center gap-4">
                  {/* Energy Icon Badge */}
                  <div className="hidden sm:block relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-sky-600 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                      <svg
                        className="w-7 h-7 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                    {/* Subtle glow */}
                    <div className="absolute inset-0 w-12 h-12 bg-gradient-to-br from-sky-600 to-emerald-600 rounded-xl blur-md opacity-30 -z-10"></div>
                  </div>

                  {/* Title with subtle gradient */}
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                      <span className="bg-gradient-to-r from-gray-900 via-sky-900 to-emerald-900 bg-clip-text text-transparent">
                        ESS Decision Support System
                      </span>
                    </h1>
                    <p className="hidden md:block text-sm font-semibold text-gray-600 mt-1">
                      Powering the Future of Energy Storage
                    </p>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="hidden lg:flex items-center gap-3 bg-emerald-50 border-2 border-emerald-400 rounded-full px-6 py-3 shadow-md">
                  <div className="pulse-dot bg-emerald-500"></div>
                  <span className="text-base font-bold text-emerald-900">
                    System Online
                  </span>
                </div>
              </div>
            </div>
          </nav>

          {/* Main Content Area with Spacious Design */}
          <main className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12">
            {children}
          </main>

          {/* Enhanced Footer with Energy Theme */}
          <footer className="relative bg-white border-t-4 border-transparent mt-16 overflow-hidden">
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-r from-sky-50 via-white to-emerald-50 opacity-60"></div>

            {/* Top border gradient */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 via-emerald-500 to-violet-500"></div>

            <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Brand Section */}
                <div className="text-center md:text-left">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    ESS Decision Support
                  </h3>
                  <p className="text-lg text-gray-700 font-medium leading-relaxed">
                    Advanced analytics for intelligent energy storage optimization
                  </p>
                </div>

                {/* Features Section */}
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Platform Features
                  </h3>
                  <ul className="space-y-2 text-lg text-gray-700 font-medium">
                    <li className="flex items-center justify-center gap-2">
                      <span className="text-emerald-600">✓</span>
                      <span>Real-time Analysis</span>
                    </li>
                    <li className="flex items-center justify-center gap-2">
                      <span className="text-emerald-600">✓</span>
                      <span>AI-Powered Insights</span>
                    </li>
                    <li className="flex items-center justify-center gap-2">
                      <span className="text-emerald-600">✓</span>
                      <span>Future-Ready Technology</span>
                    </li>
                  </ul>
                </div>

                {/* Mission Section */}
                <div className="text-center md:text-right">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Our Mission
                  </h3>
                  <p className="text-lg text-gray-700 font-medium leading-relaxed">
                    Empowering a sustainable energy future through intelligent storage solutions
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 text-base font-bold text-emerald-700">
                    <span className="text-2xl">🌱</span>
                    <span>Building a Cleaner Tomorrow</span>
                  </div>
                </div>
              </div>

              {/* Copyright */}
              <div className="mt-8 pt-6 border-t-2 border-gray-200 text-center">
                <p className="text-lg text-gray-600 font-medium">
                  Energy Storage System Analysis Platform - {new Date().getFullYear()}
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
