// components/ActivityLogs.jsx
import React, { useState, useEffect } from 'react';

const ActivityLogs = () => {
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get auth token (adjust based on your auth system)
  const getAuthToken = () => {
    return localStorage.getItem('authToken') || sessionStorage.getItem('token');
  };

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const token = getAuthToken();
      
      const response = await fetch('http://localhost:5000/api/activitylogs?page=1&pageSize=10', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      setActivities(data.items || []);
      setError(null);
    } catch (err) {
      setError('Không thể tải activity logs: ' + err.message);
      console.error('Error fetching activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = getAuthToken();
      
      const response = await fetch('http://localhost:5000/api/activitylogs/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const createTestLog = async () => {
    try {
      const token = getAuthToken();
      
      const response = await fetch('http://localhost:5000/api/activitylogs/test-log', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: 'Test log từ frontend'
        })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      // Refresh activities after creating test log
      await fetchActivities();
      alert('Đã tạo test log thành công!');
    } catch (err) {
      alert('Lỗi tạo test log: ' + err.message);
      console.error('Error creating test log:', err);
    }
  };

  useEffect(() => {
    fetchActivities();
    fetchStats();
    
    // Auto refresh every 30 seconds
    const interval = setInterval(fetchActivities, 30000);
    return () => clearInterval(interval);
  }, []);

  const getActivityIcon = (activityType) => {
    const icons = {
      'task_created': '✅',
      'task_updated': '📝',
      'task_deleted': '🗑️',
      'project_created': '📁',
      'project_updated': '📝',
      'comment_added': '💬'
    };
    return icons[activityType] || '📋';
  };

  if (loading) return <div className="loading">Đang tải activity logs...</div>;

  return (
    <div className="activity-logs">
      <div className="activity-header">
        <h2>📋 Activity Logs</h2>
        <div className="activity-actions">
          <button onClick={fetchActivities} className="refresh-btn">
            🔄 Refresh
          </button>
          <button onClick={createTestLog} className="test-btn">
            ➕ Test Log
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {stats && (
        <div className="stats-summary">
          <div className="stat-item">
            <span className="stat-label">Tổng:</span>
            <span className="stat-value">{stats.totalLogs}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Hôm nay:</span>
            <span className="stat-value">{stats.logsToday}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Tuần này:</span>
            <span className="stat-value">{stats.logsThisWeek}</span>
          </div>
        </div>
      )}

      <div className="activity-list">
        {activities.length === 0 ? (
          <div className="no-activities">
            Chưa có hoạt động nào. Hãy tạo task mới để xem activity logs!
          </div>
        ) : (
          activities.map(activity => (
            <div key={activity.activityLogId} className="activity-item">
              <div className="activity-icon">
                {getActivityIcon(activity.activityType)}
              </div>
              <div className="activity-content">
                <div className="activity-description">
                  <strong>{activity.userName}</strong> - {activity.description}
                </div>
                <div className="activity-meta">
                  <span className="activity-time">{activity.relativeTime}</span>
                  {activity.entityType && (
                    <span className="entity-type">{activity.entityType}</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityLogs;