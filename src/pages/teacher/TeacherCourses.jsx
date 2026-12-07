import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { deleteCourse, listTeacherCourses, setCourseStatus } from '../../services/lms';
import { Badge, Empty, Status, useAsync } from '../../components/ui';

export default function TeacherCourses() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => listTeacherCourses(user.id), [user.id]);
  const [actionError, setActionError] = useState('');

  const act = async (fn) => {
    setActionError('');
    try { await fn(); await reload(); } catch (e) { setActionError(e.message); }
  };

  return (
    <Status loading={loading} error={error}>
      {actionError && <p className="alert">{actionError}</p>}
      {(data || []).length === 0 ? (
        <Empty>No courses yet. <Link to="/teacher/create-course">Create your first course</Link>.</Empty>
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th>Course</th><th>Code</th><th>Dept · Sem</th><th>Students</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{data.map((c) => (
            <tr key={c.id}>
              <td>{c.title}</td><td>{c.code}</td><td>{c.department} · {c.semester}</td>
              <td>{c.enrollments?.[0]?.count ?? 0}</td>
              <td><Badge tone={c.status === 'published' ? 'green' : 'amber'}>{c.status === 'published' ? 'Published' : 'Draft'}</Badge></td>
              <td className="actions">
                <button className="btn secondary small" onClick={() => act(() => setCourseStatus(c.id, c.status === 'published' ? 'draft' : 'published'))}>
                  {c.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button className="btn danger small" onClick={() => window.confirm(`Delete "${c.title}" and all its quizzes?`) && act(() => deleteCourse(c.id))}>Delete</button>
              </td>
            </tr>))}</tbody></table></div>
      )}
    </Status>
  );
}
