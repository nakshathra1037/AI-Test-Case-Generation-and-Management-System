import React, { useState } from 'react';
import { Send, Loader2, AlertTriangle, Shield } from 'lucide-react';

const InputForm = ({ onGenerate }) => {
  const [moduleName, setModuleName] = useState('');
  const [requirement, setRequirement] = useState('');
  const [loading, setLoading] = useState(false);
  const [riskInfo, setRiskInfo] = useState(null);

  // Simple client-side risk analysis to show keywords
  const analyzeRisk = (text) => {
    const highRiskKeywords = ['payment', 'security', 'authentication', 'database', 'delete', 'update', 'transfer', 'password', 'transaction', 'crash', 'fail'];
    const mediumRiskKeywords = ['profile', 'email', 'notification', 'download', 'upload', 'search', 'filter', 'session'];
    
    let score = 0;
    const textLower = text.toLowerCase();
    const foundKeywords = [];

    highRiskKeywords.forEach(keyword => {
      if (textLower.includes(keyword)) {
        score += 3;
        foundKeywords.push({ keyword, level: 'High' });
      }
    });

    mediumRiskKeywords.forEach(keyword => {
      if (textLower.includes(keyword)) {
        score += 1;
        foundKeywords.push({ keyword, level: 'Medium' });
      }
    });

    let riskLevel = 'Low';
    if (score >= 5) riskLevel = 'High';
    else if (score >= 2) riskLevel = 'Medium';

    return { riskLevel, score, foundKeywords };
  };

  const handleRequirementChange = (value) => {
    setRequirement(value);
    if (value.length > 10) {
      const analysis = analyzeRisk(value);
      setRiskInfo(analysis);
    } else {
      setRiskInfo(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!moduleName.trim() || !requirement.trim()) return;
    
    setLoading(true);
    await onGenerate({ moduleName, functionalRequirement: requirement });
    setLoading(false);
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'High': return 'text-red-600 bg-red-50 border-red-200';
      case 'Medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 transition-all hover:shadow-md">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Generate New Test Cases</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Module Name</label>
          <input 
            type="text" 
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            placeholder="e.g., User Authentication"
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            required
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Functional Requirement</label>
          <textarea 
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all min-h-[120px]"
            placeholder="Describe the functional requirements here..."
            value={requirement}
            onChange={(e) => handleRequirementChange(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        {riskInfo && riskInfo.foundKeywords.length > 0 && (
          <div className="p-4 border rounded-lg">
            <div className="flex items-center mb-2">
              <Shield className={`w-5 h-5 mr-2 ${
                riskInfo.riskLevel === 'High' ? 'text-red-600' : 
                riskInfo.riskLevel === 'Medium' ? 'text-orange-600' : 'text-green-600'
              }`} />
              <span className="font-medium text-gray-800">Risk Analysis</span>
            </div>
            <div className="mb-2">
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getRiskColor(riskInfo.riskLevel)}`}>
                {riskInfo.riskLevel} Risk (Score: {riskInfo.score})
              </span>
            </div>
            <div className="text-sm text-gray-600">
              <p className="font-medium mb-1">Detected Keywords:</p>
              <div className="flex flex-wrap gap-1">
                {riskInfo.foundKeywords.map((item, index) => (
                  <span 
                    key={index}
                    className={`inline-flex px-2 py-1 text-xs rounded ${
                      item.level === 'High' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                    }`}
                  >
                    {item.keyword} ({item.level})
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="inline-flex items-center px-6 py-2.5 bg-indigo-600 text-white font-medium text-sm leading-tight rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
            ) : (
              <><Send className="w-4 h-4 mr-2" /> Generate Test Cases</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InputForm;
