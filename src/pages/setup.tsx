import React, { useState } from 'react';

const SetupPage = () => {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/seed', {
        method: 'POST'
      });
      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error: any) {
      setResult('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Setup Database</h1>
        
        <button
          onClick={handleSeed}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Creating Users...' : 'Create Demo Users'}
        </button>

        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded border">
            <h2 className="font-semibold mb-2">Result:</h2>
            <pre className="text-sm overflow-auto">{result}</pre>
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded border border-blue-200">
          <h3 className="font-semibold text-blue-800 mb-2">Demo Accounts:</h3>
          <p className="text-sm text-blue-700">Engineer: engineer / engineer123</p>
          <p className="text-sm text-blue-700">Manager: manager / manager123</p>
        </div>

        <div className="mt-4">
          <a href="/login" className="text-blue-600 hover:underline">
            → Go to Login Page
          </a>
        </div>
      </div>
    </div>
  );
};

export default SetupPage;
