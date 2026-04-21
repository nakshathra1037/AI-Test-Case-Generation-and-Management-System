import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ShieldAlert, ShieldCheck, Shield } from 'lucide-react';

const Dashboard = ({ analytics }) => {
  const { total = 0, high = 0, medium = 0, low = 0 } = analytics || {};

  const pieData = [
    { name: 'High Risk', value: high, color: '#ef4444' }, // red-500
    { name: 'Medium Risk', value: medium, color: '#f97316' }, // orange-500
    { name: 'Low Risk', value: low, color: '#22c55e' } // green-500
  ].filter(item => item.value > 0);

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Dashboard Visualizations</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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

      {total > 0 && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-80">
          <h3 className="text-sm font-medium text-gray-500 mb-4 text-center">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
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
    </div>
  );
};

export default Dashboard;
