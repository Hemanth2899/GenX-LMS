import { useState } from 'react';
import { deleteCourse, listAllCourses } from '../../services/lms';
import { Badge, Empty, Status, useAsync } from '../../components/ui';

export default function AdminCourses() {
  const { data, loading, error, reload } = useAsync(listAllCourses, []);
  const [actionError, setActionError] = useState('');

  const remove = async (course) => {
    if (!window.confirm(`Delete "${course.title}" with all its quizzes and enrollments?`)) return;
    setActionError('');
    try { await deleteCourse(course.id); await reload(); } catch (e) { setActionError(e.message); }
  };

  return (
    <Status loading={loading} error={error}>
      {actionError && <p className="alert">{actionError}</p>}
      {(data || []).length === 0 ? <Empty>No courses have been created yet.</Empty> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Course</th><th>Code</th><th>Teacher</th><th>Dept · Sem</th><th>Students</th><th>Status</th><th></th></tr></thead>
          <tbody>{data.map((c) => (
            <tr key={c.id}>
              <td>{c.title}</td><td>{c.code}</td><td>{c.teacher?.full_name}</td><td>{c.department} · {c.semester}</td>
              <td>{c.enrollments?.[0]?.count ?? 0}</td>
              <td><Badge tone={c.status === 'published' ? 'green' : 'amber'}>{c.status === 'published' ? 'Published' : 'Draft'}</Badge></td>
              <td><button className="btn danger small" onClick={() => remove(c)}>Delete</button></td>
            </tr>))}</tbody></table></div>
      )}
    </Status>
  );
}
