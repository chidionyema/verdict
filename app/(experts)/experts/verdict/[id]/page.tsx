'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Clock, DollarSign, Send, ArrowLeft } from 'lucide-react';
import { ResponseTemplates } from '@/components/judge/ResponseTemplates';
import { toast } from '@/components/ui/toast';
import { TIER_CONFIGURATIONS, getTierConfig } from '@/lib/pricing/dynamic-pricing';

// Helper to get expert earning for a request tier
function getExpertEarningForTier(tier?: string): string {
  const tierKey = tier === 'pro' ? 'expert' : (tier || 'community');
  try {
    const config = getTierConfig(tierKey);
    return (config.judge_payout_cents / 100).toFixed(2);
  } catch {
    // Fallback to community tier
    return (TIER_CONFIGURATIONS.community.judge_payout_cents / 100).toFixed(2);
  }
}

export default function VerdictSubmissionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const availableRequests = useStore((state) => state.availableRequests);
  const claimRequest = useStore((state) => state.claimRequest);

  const [rating, setRating] = useState(7);
  const [verdictSummary, setVerdictSummary] = useState('');
  const [reasons, setReasons] = useState('');
  const [tone, setTone] = useState<'honest' | 'constructive' | 'encouraging'>(
    'constructive'
  );
  const [timeRemaining, setTimeRemaining] = useState(90);
  const [submitting, setSubmitting] = useState(false);
  const [showExample, setShowExample] = useState(true);

  const request = availableRequests.find((r) => r.id === id);

  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setTimeout(() => setTimeRemaining((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeRemaining]);

  const totalLength = verdictSummary.length + reasons.length;

  // Get earning based on request tier
  const getEarningAmount = () => {
    const tier = (request as any)?.request_tier;
    return getExpertEarningForTier(tier);
  };

  const handleSubmit = async () => {
    if (verdictSummary.trim().length < 10) {
      toast.error('Please start with one clear sentence for your verdict (at least 10 characters)');
      return;
    }
    if (reasons.length < 40) {
      toast.error('Please provide at least 40 characters explaining your reasoning');
      return;
    }

    setSubmitting(true);

    try {
      // Combine summary and reasons for storage
      const combinedFeedback = `${verdictSummary.trim()}\n\nReasons:\n${reasons.trim()}`;

      // Submit verdict to API
      const response = await fetch('/api/judge/respond', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          request_id: id,
          rating: rating,
          feedback: combinedFeedback,
          tone: tone,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || 'Failed to submit verdict');
        setSubmitting(false);
        return;
      }

      // Check and award any earned credits
      try {
        await fetch('/api/credits/check-earning', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        // Trigger credit balance refresh
        window.dispatchEvent(new CustomEvent('credits-updated'));
      } catch (creditError) {
        console.error('Failed to check/award credits:', creditError);
      }

      // Success - remove from available requests and redirect
      claimRequest(id);
      router.push('/experts/dashboard?success=true');
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Failed to submit verdict. Please try again.');
      setSubmitting(false);
    }
  };

  if (!request) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Request not found or already claimed</p>
          <button
            onClick={() => router.push('/experts/dashboard')}
            className="text-indigo-600 hover:underline cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.push('/experts/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back
          </button>
          <div className="flex items-center space-x-6">
            <div className="flex items-center">
              <Clock
                className={`h-5 w-5 mr-2 ${
                  timeRemaining < 30 ? 'text-red-500' : 'text-gray-400'
                }`}
              />
              <span
                className={`font-mono ${
                  timeRemaining < 30 ? 'text-red-500' : 'text-gray-700'
                }`}
              >
                {Math.floor(timeRemaining / 60)}:
                {(timeRemaining % 60).toString().padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center">
              <DollarSign className="h-5 w-5 mr-1 text-green-500" />
              <span className="font-semibold text-green-600">
                ${getEarningAmount()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Media Display */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="font-semibold mb-4">Submission to Review</h3>
            {request.mediaType === 'image' ? (
              <img
                src={request.mediaUrl}
                alt="Submission"
                className="w-full rounded-lg"
              />
            ) : (
              <div className="p-4 bg-gray-50 rounded-lg min-h-[200px]">
                <p className="text-gray-700">{request.mediaUrl}</p>
              </div>
            )}
            <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">
                <strong>Category:</strong> {request.category}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Context:</strong> {request.context}
              </p>
            </div>
          </div>

          {/* Verdict Form */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="font-semibold mb-6">Your Verdict</h3>

            {/* Rating */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating: {rating}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={rating}
                onChange={(e) => setRating(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Poor</span>
                <span>Excellent</span>
              </div>
            </div>

            {/* Tone Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Feedback Tone
              </label>
              <div className="flex space-x-2">
                {(['honest', 'constructive', 'encouraging'] as const).map(
                  (t) => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                        tone === t
                          ? t === 'honest'
                            ? 'bg-blue-100 text-blue-700 border-2 border-blue-500'
                            : t === 'constructive'
                            ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-500'
                            : 'bg-green-100 text-green-700 border-2 border-green-500'
                          : 'bg-gray-100 text-gray-600 border-2 border-transparent'
                      }`}
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Example (shown once) */}
            {showExample && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm font-semibold text-blue-800">
                    💡 Example of good advice:
                  </p>
                  <button
                    onClick={() => setShowExample(false)}
                    className="text-blue-600 hover:text-blue-800 text-xs"
                  >
                    Dismiss
                  </button>
                </div>
                <div className="text-sm text-blue-700 space-y-2">
                  <div>
                    <strong>Advice:</strong> "I would take the startup job. Early in your career, the learning and growth opportunities matter more than salary security."
                  </div>
                  <div>
                    <strong>Reasoning:</strong> "I made a similar choice 5 years ago and the experience accelerated my career significantly. The equity could also pay off long-term."
                  </div>
                </div>
              </div>
            )}

            {/* Response Templates */}
            <ResponseTemplates
              category={request.category}
              onInsert={(text) => setVerdictSummary((prev) => (prev ? `${prev} ${text}` : text))}
              className="mb-6"
            />

            {/* Verdict summary + reasons */}
            <div className="mb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your verdict in one clear sentence
                </label>
                <input
                  value={verdictSummary}
                  onChange={(e) => setVerdictSummary(e.target.value)}
                  placeholder="e.g. 'I would go with outfit A for this interview because it looks more polished and confident.'"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Why: give 2–3 specific reasons (min 40 characters)
                </label>
                <textarea
                  value={reasons}
                  onChange={(e) => setReasons(e.target.value)}
                  placeholder="Explain your reasoning with 2–3 concrete points the seeker can act on..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  rows={5}
                />
                <p
                  className={`text-sm mt-1 ${
                    reasons.length < 40 ? 'text-red-500' : reasons.length > 150 ? 'text-green-600' : 'text-blue-600'
                  }`}
                >
                  {reasons.length}/500 characters {reasons.length < 40 ? '(min 40)' : reasons.length > 150 ? '✓ Great detail' : '✓ Good start'}
                </p>
              </div>
            </div>

            {/* Earnings Preview */}
            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-green-800">
                <strong>You'll earn:</strong> ${getEarningAmount()}
              </p>
              <p className="text-xs text-green-600 mt-1">
                Based on request tier. Available for payout after 7 days.
              </p>
              <p className="text-xs text-gray-600 mt-2">
                💡 Quality feedback leads to better ratings and access to higher-paying requests!
              </p>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={verdictSummary.trim().length < 10 || reasons.length < 40 || submitting}
              className={`w-full py-3 rounded-lg font-semibold transition flex items-center justify-center cursor-pointer ${
                verdictSummary.trim().length < 10 || reasons.length < 40 || submitting
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {submitting ? (
                'Submitting...'
              ) : (
                <>
                  <Send className="h-5 w-5 mr-2" />
                  Submit Verdict
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
