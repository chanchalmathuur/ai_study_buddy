import { useEffect, useState } from 'react';
import api from '../utils/api.js';

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  useEffect(() => {
    api.get('/analytics')
      .then(r => setAnalytics(r.data))
      .catch(() => setAnalytics({ history: [] }));
  }, []);

  const metrics = [
    {
      title: 'Daily Study Time',
      value: '2h 30m',
      icon: '⏱️',
      trend: '+15%',
      color: 'bg-green-500'
    },
    {
      title: 'Chapters Completed',
      value: '12',
      icon: '📖',
      trend: '+3',
      color: 'bg-blue-500'
    },
    {
      title: 'Weak Topics',
      value: '5',
      icon: '⚠️',
      trend: '-2',
      color: 'bg-orange-500'
    },
    {
      title: 'Quiz Score',
      value: '85%',
      icon: '📊',
      trend: '+5%',
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <span className="text-gray-500">2024</span>
      </div>

      {/* Overview Cards */}
      <div>
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${metric.color} rounded-lg flex items-center justify-center text-2xl`}>
                  {metric.icon}
                </div>
                <div className="flex items-center text-green-600 text-sm font-medium">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  {metric.trend}
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-800 mb-1">{metric.value}</div>
              <div className="text-sm text-gray-600">{metric.title}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Study Progress */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Study Progress</h3>
            <button className="text-gray-400 hover:text-gray-600">⋯</button>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center text-3xl">
              📈
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">68%</div>
              <div className="text-sm text-gray-600">Completion Rate</div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
            <button className="text-gray-400 hover:text-gray-600">⋯</button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-800">Completed Quiz</div>
                <div className="text-xs text-gray-500">2 hours ago</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-800">New Chapter</div>
                <div className="text-xs text-gray-500">5 hours ago</div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Chart Placeholder */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance</h3>
          <div className="h-32 flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-400 text-sm">Chart coming soon</p>
          </div>
        </div>
      </div>

      {/* Attempt History */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Attempt History</h3>
        {analytics && analytics.history && analytics.history.length > 0 ? (
          <div className="space-y-2">
            {analytics.history.map((item, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <pre className="text-sm text-gray-600">{JSON.stringify(item, null, 2)}</pre>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <p className="text-sm">No attempt history available</p>
            <p className="text-xs mt-2">Your study attempts will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}


