'use client';

import { useState } from 'react';
import UploadForm from '@/components/UploadForm';
import ResultsDisplay from '@/components/ResultsDisplay';
import HeroSection from '@/components/HeroSection';
import LoadingAnimation from '@/components/LoadingAnimation';
import SuccessCelebration from '@/components/SuccessCelebration';
import EmptyState from '@/components/EmptyState';
import { uploadCSV, runAnalysis } from '@/lib/api';
import { ESSSpec, AnalysisResult } from '@/types';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const handleSubmit = async (file: File, essSpec: ESSSpec) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setShowCelebration(false);
    setHasStarted(true);

    try {
      // Step 1: Upload CSV
      const uploadResponse = await uploadCSV(file);
      console.log('File uploaded:', uploadResponse);

      // Step 2: Run analysis
      const analysisRequest = {
        file_path: uploadResponse.file_path,
        ess_spec: essSpec,
      };

      const analysisResult = await runAnalysis(analysisRequest);
      console.log('Analysis complete:', analysisResult);

      setResult(analysisResult);
      setShowCelebration(true);

      // Hide celebration after delay
      setTimeout(() => setShowCelebration(false), 3000);
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError(err.response?.data?.error || err.message || 'An error occurred during analysis');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero Section - "ESS is the Future of Energy" Visual Narrative */}
      <HeroSection />

      {/* Upload Form Component */}
      <UploadForm onSubmit={handleSubmit} isLoading={isLoading} />

      {/* Error Display - High Visibility */}
      {error && (
        <div
          className="alert-error"
          role="alert"
          aria-live="assertive"
        >
          <h3 className="text-2xl font-bold mb-3">Analysis Error</h3>
          <p className="text-xl leading-relaxed">{error}</p>
          <p className="text-lg mt-4 font-medium">
            Please check your data file and try again, or contact support if the issue persists.
          </p>
        </div>
      )}

      {/* Loading State - Energy Flow Animation */}
      {isLoading && <LoadingAnimation />}

      {/* Success Celebration - Momentary Delight */}
      {showCelebration && result && <SuccessCelebration result={result} />}

      {/* Results Display Component */}
      {result && !showCelebration && <ResultsDisplay result={result} />}

      {/* Empty State - Inspiring Call to Action */}
      {!isLoading && !result && !error && !hasStarted && <EmptyState />}
    </div>
  );
}
