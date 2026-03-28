'use client';

import Link from 'next/link';
import {
  Clock,
  DollarSign,
  ArrowRight,
  Filter,
  Search,
  Zap,
} from 'lucide-react';

// TODO: Migrate from /judge queue functionality

export default function ExpertQueuePage() {
  // Placeholder data
  const requests = [
    {
      id: '1',
      title: 'Should I accept this job offer with equity?',
      category: 'Career',
      payout: 15,
      postedAt: '2 hours ago',
      responseCount: 2,
      maxResponses: 5,
    },
    {
      id: '2',
      title: 'Is this relationship worth saving?',
      category: 'Relationships',
      payout: 15,
      postedAt: '4 hours ago',
      responseCount: 1,
      maxResponses: 3,
    },
    {
      id: '3',
      title: 'Should I invest in my friend\'s startup?',
      category: 'Finance',
      payout: 15,
      postedAt: '6 hours ago',
      responseCount: 3,
      maxResponses: 5,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Request Queue</h1>
          <p className="text-gray-600">Choose requests that match your expertise</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">
            <Filter className="h-4 w-4" />
            Filter
          </button>
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search requests..."
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Queue Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{requests.length}</div>
          <div className="text-sm text-gray-500">Available requests</div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-2xl font-bold text-green-600">$15</div>
          <div className="text-sm text-gray-500">Per verdict</div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">~20min</div>
          <div className="text-sm text-gray-500">Avg. time</div>
        </div>
      </div>

      {/* Request List */}
      <div className="space-y-4">
        {requests.map((request) => (
          <div
            key={request.id}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:border-indigo-300 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded">
                    {request.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    {request.postedAt}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{request.title}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>{request.responseCount}/{request.maxResponses} responses</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-3">
                <div className="flex items-center gap-1 text-green-600 font-bold">
                  <DollarSign className="h-4 w-4" />
                  {request.payout}
                </div>
                <Link
                  href={`/experts/verdict/${request.id}`}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700"
                >
                  Write Verdict
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Development Notice */}
      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start gap-3">
          <Zap className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <h3 className="font-medium text-yellow-800">Migration in Progress</h3>
            <p className="text-sm text-yellow-700">
              This is a placeholder queue. The actual request queue will be migrated from /judge functionality.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
