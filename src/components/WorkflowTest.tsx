import { useState } from 'react';
import api from '@/lib/api';
import { Play, CheckCircle, AlertCircle } from 'lucide-react';

export default function WorkflowTest() {
  const [taskId, setTaskId] = useState('');
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const testWorkflowEndpoints = async () => {
    if (!taskId.trim()) {
      alert('Vui lòng nhập Task ID');
      return;
    }

    setIsLoading(true);
    const results: any[] = [];

    // Test Accept endpoint
    try {
      const acceptRes = await api.post(`/Tasks/${taskId}/accept`);
      results.push({
        endpoint: 'POST /Tasks/{id}/accept',
        status: 'success',
        data: acceptRes.data,
      });
    } catch (error: any) {
      results.push({
        endpoint: 'POST /Tasks/{id}/accept',
        status: 'error',
        error: error.response?.data || error.message,
        statusCode: error.response?.status,
      });
    }

    // Wait a bit before next test
    await new Promise(resolve => setTimeout(resolve, 500));

    // Test Confirm endpoint
    try {
      const confirmRes = await api.post(`/Tasks/${taskId}/confirm`);
      results.push({
        endpoint: 'POST /Tasks/{id}/confirm',
        status: 'success',
        data: confirmRes.data,
      });
    } catch (error: any) {
      results.push({
        endpoint: 'POST /Tasks/{id}/confirm',
        status: 'error',
        error: error.response?.data || error.message,
        statusCode: error.response?.status,
      });
    }

    setTestResults(results);
    setIsLoading(false);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>
        🧪 Test Workflow Endpoints
      </h3>
      
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <input
          type="text"
          className="input"
          placeholder="Nhập Task ID để test..."
          value={taskId}
          onChange={(e) => setTaskId(e.target.value)}
          style={{ flex: 1 }}
        />
        <button
          onClick={testWorkflowEndpoints}
          disabled={isLoading}
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <Play size={16} />
          {isLoading ? 'Đang test...' : 'Test Endpoints'}
        </button>
        {testResults.length > 0 && (
          <button onClick={clearResults} className="btn">
            Clear
          </button>
        )}
      </div>

      {testResults.length > 0 && (
        <div>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
            Kết quả test:
          </h4>
          {testResults.map((result, index) => (
            <div
              key={index}
              style={{
                padding: 12,
                border: '1px solid #e5e7eb',
                borderRadius: 6,
                marginBottom: 8,
                background: result.status === 'success' ? '#f0fdf4' : '#fef2f2',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                {result.status === 'success' ? (
                  <CheckCircle size={16} color="#10b981" />
                ) : (
                  <AlertCircle size={16} color="#dc2626" />
                )}
                <code style={{ fontSize: 12, fontWeight: 600 }}>
                  {result.endpoint}
                </code>
                {result.statusCode && (
                  <span style={{
                    padding: '2px 6px',
                    background: result.status === 'success' ? '#10b981' : '#dc2626',
                    color: 'white',
                    borderRadius: 4,
                    fontSize: 10,
                  }}>
                    {result.statusCode}
                  </span>
                )}
              </div>
              
              {result.status === 'success' ? (
                <div style={{ fontSize: 12, color: '#166534' }}>
                  ✅ Thành công! Response: {JSON.stringify(result.data)}
                </div>
              ) : (
                <div style={{ fontSize: 12, color: '#dc2626' }}>
                  ❌ Lỗi: {JSON.stringify(result.error)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}