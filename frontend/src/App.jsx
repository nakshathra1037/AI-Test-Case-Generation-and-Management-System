import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import TestCases from './pages/TestCases';
import Generate from './pages/Generate';
import { AlertCircle } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

function App() {
  const [testCases, setTestCases] = useState([]);
  const [analytics, setAnalytics] = useState({ total: 0, high: 0, medium: 0, low: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchTestCases = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/testcases`);
      setTestCases(response.data.data);
    } catch (err) {
      console.error('Failed to fetch test cases:', err);
      const errMsg = err.response?.data?.error || err.message || 'Failed to load test cases';
      setError(errMsg);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/testcases/analytics/dashboard`);
      setAnalytics(response.data.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    }
  };

  useEffect(() => {
    fetchTestCases();
    fetchAnalytics();
  }, []);

  const handleGenerate = async ({ moduleName, functionalRequirement }) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/testcases/generate`, {
        moduleName,
        functionalRequirement
      });
      
      setSuccess('Test cases generated successfully!');
      await fetchTestCases();
      await fetchAnalytics();
      
      // Return both test cases and fallback flag
      return {
        testCases: response.data.data,
        isFallback: response.data.isFallback
      };
    } catch (err) {
      console.error('Generation error:', err);
      setError(err.response?.data?.error || 'Failed to generate test cases');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/testcases/${id}`, { status });
      await fetchTestCases();
      await fetchAnalytics();
    } catch (err) {
      console.error('Status update error:', err);
      const errMsg = err.response?.data?.error || err.message || 'Failed to update test case status';
      setError(errMsg);
      throw err;
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/testcases/${id}`);
      await fetchTestCases();
      await fetchAnalytics();
      setSuccess('Test case deleted successfully!');
    } catch (err) {
      console.error('Delete error:', err);
      const errMsg = err.response?.data?.error || err.message || 'Failed to delete test case';
      setError(errMsg);
      throw err;
    }
  };

  const handleDeleteAll = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/testcases`);
      await fetchTestCases();
      await fetchAnalytics();
      setSuccess('All test cases deleted successfully!');
    } catch (err) {
      console.error('Delete all error:', err);
      const errMsg = err.response?.data?.error || err.message || 'Failed to delete all test cases';
      setError(errMsg);
      throw err;
    }
  };

  const refreshData = async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([fetchTestCases(), fetchAnalytics()]);
      setSuccess('Data refreshed successfully!');
    } catch (err) {
      const errMsg = err.response?.data?.error || err.message || 'Failed to refresh data';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        
        {/* Global Alert Messages */}
        {error && (
          <div className="fixed top-20 right-6 z-50 max-w-sm">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center shadow-lg">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0" />
              <span className="text-red-800 text-sm">{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-3 text-red-600 hover:text-red-800"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {success && (
          <div className="fixed top-20 right-6 z-50 max-w-sm">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg shadow-lg">
              <span className="text-green-800 text-sm">{success}</span>
              <button
                onClick={() => setSuccess(null)}
                className="ml-3 text-green-600 hover:text-green-800"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Routes */}
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route 
            path="/dashboard" 
            element={<Dashboard analytics={analytics} />} 
          />
          <Route 
            path="/testcases" 
            element={
              <TestCases 
                testCases={testCases}
                onStatusUpdate={handleStatusUpdate}
                onDelete={handleDelete}
                onDeleteAll={handleDeleteAll}
                onRefresh={refreshData}
                loading={loading}
              />
            } 
          />
          <Route 
            path="/generate" 
            element={
              <Generate 
                onGenerate={handleGenerate}
                loading={loading}
              />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
