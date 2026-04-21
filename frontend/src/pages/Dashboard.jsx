import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ShieldAlert, ShieldCheck, Shield, BarChart3 } from 'lucide-react';

const Dashboard = ({ analytics }) => {
  const { total = 0, high = 0, medium = 0, low = 0 } = analytics || {};

  const pieData = [
    { name: 'High Risk', value: high, color: '#ef4444' }, // red-500
    { name: 'Medium Risk', value: medium, color: '#f97316' }, // orange-500
    { name: 'Low Risk', value: low, color: '#22c55e' } // green-500
  ].filter(item => item.value > 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <BarChart3 className="w-8 h-8 mr-3 text-indigo-600" />
            Dashboard Analytics
          </h1>
          <p className="text-gray-600 mt-2">Visual overview of test case distribution and risk analysis</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center items-center">
            <span className="text-gray-500 text-sm font-medium">Total Test Cases</span>
            <span className="text-4xl font-bold text-gray-800 mt-2">{total}</span>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-red-100 flex items-center space-x-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-full">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-gray-500 text-sm font-medium">High Risk</span>
              <span className="block text-2xl font-bold text-red-600">{high}</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 flex items-center space-x-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-full">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-gray-500 text-sm font-medium">Medium Risk</span>
              <span className="block text-2xl font-bold text-orange-600">{medium}</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100 flex items-center space-x-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-full">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-gray-500 text-sm font-medium">Low Risk</span>
              <span className="block text-2xl font-bold text-green-600">{low}</span>
            </div>
          </div>
        </div>

        {/* Risk Distribution Chart */}
        {total > 0 && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-6 text-center">Risk Distribution</h3>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={140}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Empty State */}
        {total === 0 && (
          <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Data Available</h3>
            <p className="text-gray-600 mb-6">Generate some test cases to see dashboard analytics</p>
            <a 
              href="/generate" 
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Generate Test Cases
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
