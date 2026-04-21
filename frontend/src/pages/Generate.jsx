import React, { useState } from 'react';
import { Send, Loader2, AlertTriangle, Shield, Download, Zap, Target, Brain } from 'lucide-react';

const Generate = ({ onGenerate, loading }) => {
  const [moduleName, setModuleName] = useState('');
  const [requirement, setRequirement] = useState('');
  const [riskInfo, setRiskInfo] = useState(null);
  const [generatedTestCases, setGeneratedTestCases] = useState(null);

  // Comprehensive risk analysis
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
    
    setGeneratedTestCases(null);
    const result = await onGenerate({ moduleName, functionalRequirement: requirement });
    setGeneratedTestCases(result);
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'High': return 'text-red-600 bg-red-50 border-red-200';
      case 'Medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'High': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'Medium': return <Shield className="w-5 h-5 text-orange-600" />;
      default: return <Shield className="w-5 h-5 text-green-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Zap className="w-8 h-8 mr-3 text-indigo-600" />
            Generate Test Cases
          </h1>
          <p className="text-gray-600 mt-2">Create AI-powered test cases with risk analysis and keyword detection</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Input Form */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                <Target className="w-5 h-5 mr-2 text-indigo-600" />
                Test Case Requirements
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Module Name</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    placeholder="e.g., User Authentication, Payment Processing"
                    value={moduleName}
                    onChange={(e) => setModuleName(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Functional Requirement</label>
                  <textarea 
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all min-h-[150px]"
                    placeholder="Describe the functional requirements in detail. Include security considerations, user workflows, edge cases, and business rules..."
                    value={requirement}
                    onChange={(e) => handleRequirementChange(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <div className="mt-2 text-sm text-gray-500">
                    {requirement.length}/2000 characters
                  </div>
                </div>
                <div className="flex justify-end">
                  <button 
                    type="submit" 
                    disabled={loading || !moduleName.trim() || !requirement.trim()}
                    className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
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

            {/* Generated Results */}
            {generatedTestCases && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                    <Brain className="w-5 h-5 mr-2 text-green-600" />
                    Generated Test Cases
                  </h3>
                  <span className="text-sm text-gray-500">
                    {generatedTestCases.length} test cases generated
                  </span>
                </div>
                <div className="space-y-3">
                  {generatedTestCases.map((testCase, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-gray-800">Scenario {index + 1}</h4>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          testCase.riskLevel === 'High' ? 'bg-red-100 text-red-800' :
                          testCase.riskLevel === 'Medium' ? 'bg-orange-100 text-orange-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {testCase.riskLevel} Risk
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{testCase.scenario}</p>
                      <div className="text-sm">
                        <span className="font-medium text-gray-700">Expected: </span>
                        <span className="text-gray-600">{testCase.expectedResult}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Risk Analysis Sidebar */}
          <div className="space-y-6">
            {riskInfo && riskInfo.foundKeywords.length > 0 && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center mb-4">
                  {getRiskIcon(riskInfo.riskLevel)}
                  <span className="font-medium text-gray-800 ml-2">Risk Analysis</span>
                </div>
                <div className="mb-4">
                  <span className={`inline-flex px-3 py-2 text-sm font-semibold rounded-full border ${getRiskColor(riskInfo.riskLevel)}`}>
                    {riskInfo.riskLevel} Risk (Score: {riskInfo.score})
                  </span>
                </div>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Detected Keywords:</h4>
                    <div className="flex flex-wrap gap-2">
                      {riskInfo.foundKeywords.map((item, index) => (
                        <span 
                          key={index}
                          className={`inline-flex px-2 py-1 text-xs rounded font-medium ${
                            item.level === 'High' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          {item.keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    <p className="font-medium mb-1">Risk Assessment:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• High-risk keywords: 3 points each</li>
                      <li>• Medium-risk keywords: 1 point each</li>
                      <li>• Score ≥5: High Risk</li>
                      <li>• Score ≥2: Medium Risk</li>
                      <li>• Score &lt;2: Low Risk</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Risk Guidelines */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-3">Risk Guidelines</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start">
                  <div className="w-3 h-3 bg-red-500 rounded-full mt-1 mr-3 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-700">High Risk</p>
                    <p className="text-gray-600">Security, authentication, payments, critical data operations</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-3 h-3 bg-orange-500 rounded-full mt-1 mr-3 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-700">Medium Risk</p>
                    <p className="text-gray-600">User data, notifications, file operations, search functionality</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-3 h-3 bg-green-500 rounded-full mt-1 mr-3 flex-shrink-0"></div>
                  <div>
                    <p className="font-medium text-gray-700">Low Risk</p>
                    <p className="text-gray-600">Basic CRUD operations, UI interactions, read-only features</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <a 
                  href="/testcases" 
                  className="flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  View All Test Cases
                </a>
                <a 
                  href="/dashboard" 
                  className="flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  View Dashboard
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Generate;
