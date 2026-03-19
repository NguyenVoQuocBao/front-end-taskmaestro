import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '@/lib/api';
import { Task, TaskComment, User } from '@/types';
import { ArrowLeft, MessageSquare, ThumbsUp } from 'lucide-react';
import TaskWorkflow from '@/components/TaskWorkflow';
import WorkflowTest from '@/components/WorkflowTest';

interface CommentWithLikes extends TaskComment {
  likeCount?: number;
  likesCount?: number; // Backend có thể dùng tên này
  isLiked?: boolean;
  user?: User;
}

export default function TaskDetail() {
  const { id } = useParams();
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<CommentWithLikes[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (id) loadTask(id);
  }, [id]);

  const loadTask = async (taskId: string) => {
    try {
      const taskRes = await api.get(`/Tasks/${taskId}`);
      setTask(taskRes.data);
      
      // Try to load comments - try multiple endpoints
      try {
        // Option 1: /api/Tasks/{taskId}/comments (RESTful style)
        const commentsRes = await api.get(`/Tasks/${taskId}/comments`);
        console.log('Comments response:', commentsRes.data); // Debug
        if (commentsRes.data && commentsRes.data.length > 0) {
          console.log('First comment ID:', commentsRes.data[0].commentId); // Debug
          console.log('First comment ID length:', commentsRes.data[0].commentId?.length); // Debug
        }
        setComments(commentsRes.data || []);
      } catch (error1: any) {
        if (error1.response?.status === 404) {
          try {
            // Option 2: /api/TaskComments/task/{taskId}
            const commentsRes = await api.get(`/TaskComments/task/${taskId}`);
            setComments(commentsRes.data || []);
          } catch (error2: any) {
            console.log('Comments endpoint not available yet');
            setComments([]);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load task', error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !id) return;
    
    try {
      // Try format 1: { content: "..." }
      await api.post(`/Tasks/${id}/comments`, { 
        content: newComment 
      });
      setNewComment('');
      loadTask(id);
    } catch (error1: any) {
      if (error1.response?.status === 400) {
        // Try format 2: { taskId, content }
        try {
          await api.post(`/Tasks/${id}/comments`, { 
            taskId: id,
            content: newComment 
          });
          setNewComment('');
          loadTask(id);
          return;
        } catch (error2: any) {
          console.error('Failed with both formats', error2);
        }
      }
      
      console.error('Failed to add comment', error1);
      const errorMsg = error1.response?.status === 404 
        ? 'Backend chưa có endpoint comments'
        : error1.response?.status === 400
        ? 'Backend không chấp nhận format này. Cần kiểm tra CreateCommentRequest model.'
        : 'Thêm comment thất bại';
      alert(errorMsg);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    console.log('Liking comment with ID:', commentId); // Debug
    console.log('Full commentId length:', commentId.length); // Should be 36
    
    try {
      // Try option 1: /api/TaskComments/{commentId}/like
      await api.post(`/TaskComments/${commentId}/like`);
      loadTask(id!);
    } catch (error1: any) {
      if (error1.response?.status === 404) {
        // Try option 2: /api/Comments/{commentId}/like
        try {
          await api.post(`/Comments/${commentId}/like`);
          loadTask(id!);
          return;
        } catch (error2: any) {
          console.error('Failed to like comment with both endpoints', error2);
        }
      }
      
      console.error('Failed to like comment', error1);
      const status = error1.response?.status;
      if (status === 404) {
        alert('Backend chưa có endpoint like comment');
      } else if (status === 500) {
        alert('Lỗi server khi like comment. Backend cần check logs.');
      }
    }
  };

  if (!task) return <div>Đang tải...</div>;

  return (
    <div>
      <Link to="/tasks" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20, color: '#2563eb', textDecoration: 'none' }}>
        <ArrowLeft size={20} />
        Quay lại
      </Link>

      <div className="card" style={{ marginBottom: 30 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
          <h1 style={{ fontSize: 28 }}>{task.title}</h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
            <span className={`badge badge-${task.status.toLowerCase()}`}>{task.status}</span>
          </div>
        </div>
        {task.description && <p style={{ color: '#6b7280', marginBottom: 16 }}>{task.description}</p>}
        
        {/* Assigned Users */}
        {task.assignedUsers && task.assignedUsers.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8, color: '#374151' }}>
              Người thực hiện:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {task.assignedUsers.map((user) => (
                <div
                  key={user.userId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 12px',
                    background: '#f3f4f6',
                    borderRadius: 16,
                    fontSize: 13,
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: '#2563eb',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {user.displayName.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontWeight: 500 }}>{user.displayName}</span>
                  <span style={{ color: '#6b7280', fontSize: 11 }}>({user.role})</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div style={{ display: 'flex', gap: 20, fontSize: 14, color: '#6b7280' }}>
          {task.dueDate && <span>Hạn: {new Date(task.dueDate).toLocaleDateString('vi-VN')}</span>}
          {task.estimatedHours && <span>Ước tính: {task.estimatedHours}h</span>}
        </div>
      </div>

      {/* Task Workflow */}
      <TaskWorkflow task={task} onUpdate={() => loadTask(id!)} />

      {/* Workflow Test Component - Temporary for debugging */}
      <WorkflowTest />

      <div className="card">
        <h2 style={{ fontSize: 20, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageSquare size={20} />
          Bình luận ({comments.length})
        </h2>
        
        <form onSubmit={handleAddComment} style={{ marginBottom: 20 }}>
          <textarea
            className="input"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Thêm bình luận..."
            rows={3}
            style={{ marginBottom: 10 }}
          />
          <button type="submit" className="btn btn-primary">Gửi</button>
        </form>

        {comments.map((comment) => (
          <div key={comment.commentId} style={{ 
            padding: '16px 0', 
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            gap: 12
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontWeight: 500, fontSize: 14 }}>
                  {comment.user?.displayName || 'User'}
                </span>
                <span style={{ fontSize: 12, color: '#9ca3af' }}>
                  {new Date(comment.createdAt).toLocaleString('vi-VN')}
                </span>
              </div>
              <div style={{ fontSize: 14, marginBottom: 8, lineHeight: 1.6 }}>
                {comment.content}
              </div>
              <button
                onClick={() => handleLikeComment(comment.commentId)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  border: comment.isLiked ? '1px solid #2563eb' : '1px solid #e5e7eb',
                  background: comment.isLiked ? '#eff6ff' : 'white',
                  borderRadius: 16,
                  fontSize: 12,
                  cursor: 'pointer',
                  color: comment.isLiked ? '#2563eb' : '#6b7280',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = comment.isLiked ? '#eff6ff' : 'white';
                }}
              >
                <ThumbsUp size={14} fill={comment.isLiked ? '#2563eb' : 'none'} />
                <span>{comment.likesCount || comment.likeCount || 0}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
