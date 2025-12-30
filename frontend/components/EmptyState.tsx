'use client';

export default function EmptyState() {
  return (
    <div className="card-high-contrast text-center py-20 bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {/* Illustration */}
      <div className="mb-10">
        <div className="empty-state-illustration mx-auto">
          {/* Simplified Battery Icon */}
          <div className="relative inline-block">
            <div className="empty-battery">
              <div className="battery-outline">
                <div className="battery-empty-fill" />
              </div>
              <div className="battery-plus">+</div>
            </div>
            <div className="upload-arrow">↑</div>
          </div>
        </div>
      </div>

      {/* Message */}
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight">
          Ready to Optimize Your Energy?
        </h2>

        <p className="text-2xl text-gray-700 font-semibold leading-relaxed">
          Upload your energy data to discover how battery storage can transform
          your energy efficiency and reduce costs.
        </p>

        {/* Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="benefit-card">
            <div className="text-5xl mb-4">📈</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Detailed Analysis
            </h3>
            <p className="text-lg text-gray-700 font-medium">
              Comprehensive insights into your energy patterns and storage potential
            </p>
          </div>

          <div className="benefit-card">
            <div className="text-5xl mb-4">💡</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Smart Optimization
            </h3>
            <p className="text-lg text-gray-700 font-medium">
              AI-powered recommendations for maximum efficiency and savings
            </p>
          </div>

          <div className="benefit-card">
            <div className="text-5xl mb-4">🌍</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Sustainable Future
            </h3>
            <p className="text-lg text-gray-700 font-medium">
              Reduce carbon footprint while optimizing renewable energy use
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="pt-8">
          <div className="inline-flex items-center gap-3 bg-blue-100 border-3 border-blue-600 rounded-full px-8 py-4">
            <span className="text-3xl">👆</span>
            <span className="text-xl font-bold text-blue-900">
              Start by uploading your CSV file above
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
