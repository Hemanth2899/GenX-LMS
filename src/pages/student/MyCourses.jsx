import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listMyEnrolledCourses, unenroll } from '../../services/lms';
import { Badge, Banner, Empty, Status, useAsync } from '../../components/ui';

export default function MyCourses() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(listMyEnrolledCourses, []);
  const [actionError, setActionError] = useState('');

  const leave = async (course) => {
    if (!window.confirm(`Leave "${course.title}"?`)) return;
    setActionError('');
    try { await unenroll(course.id, user.id); await reload(); } catch (e) { setActionError(e.message); }
  };

  return (
    <Status loading={loading} error={error}>
      {actionError && <p className="alert">{actionError}</p>}
      {(data || []).length === 0 ? (
        <Empty>You haven't enrolled in any course yet. <Link to="/student/catalog">Browse the Semester Catalog</Link>.</Empty>
      ) : (
        <div className="grid">
          {data.map((c) => (
            <div className="card" key={c.id}>
                  <Banner dept={c.department} />
              <Badge tone="blue">{c.code}</Badge> <Badge>{c.department} · Sem {c.semester}</Badge>
              <h3>{c.title}</h3>
              <p>{c.description || 'No description.'}</p>
              <p>Instructor: {c.teacher?.full_name || 'Faculty'}</p>
              <button className="btn danger small" onClick={() => leave(c)}>Leave course</button>
            </div>
          ))}
        </div>
      )}
    </Status>
  );
}
