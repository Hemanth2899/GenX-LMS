import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { DEPARTMENTS, SEMESTERS } from '../../constants';
import { enroll, listMyEnrolledCourses, listPublishedCourses } from '../../services/lms';
import { Badge, Banner, Empty, Status, useAsync } from '../../components/ui';

export default function Catalog() {
  const { user } = useAuth();
  const [dept, setDept] = useState(user.department || 'CSE');
  const [sem, setSem] = useState(1);
  const [query, setQuery] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { data, loading, error, reload } = useAsync(async () => {
    const [courses, mine] = await Promise.all([listPublishedCourses(), listMyEnrolledCourses()]);
    return { courses, enrolledIds: new Set(mine.map((c) => c.id)) };
  }, []);

  const join = async (course) => {
    setActionError(''); setBusyId(course.id);
    try { await enroll(course.id, user.id); await reload(); }
    catch (e) { setActionError(e.message); }
    finally { setBusyId(null); }
  };

  const visible = (data?.courses || []).filter((c) =>
    c.department === dept && c.semester === sem &&
    `${c.title} ${c.code}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <div className="row" style={{ marginBottom: '1rem' }}>
        <select value={dept} onChange={(e) => setDept(e.target.value)}>
          {Object.entries(DEPARTMENTS).map(([code, name]) => <option key={code} value={code}>{code} — {name}</option>)}
        </select>
        <input placeholder="Search courses…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="tabs">
        {SEMESTERS.map((s) => <button key={s} className={sem === s ? 'on' : ''} onClick={() => setSem(s)}>Sem {s}</button>)}
      </div>
      {actionError && <p className="alert">{actionError}</p>}
      <Status loading={loading} error={error}>
        {visible.length === 0 ? (
          <Empty>No published courses for {dept}, semester {sem} yet. Teachers publish courses from their dashboard.</Empty>
        ) : (
          <div className="grid">
            {visible.map((c) => {
              const joined = data.enrolledIds.has(c.id);
              return (
                <div className="card" key={c.id}>
                  <Banner dept={c.department} />
                  <Badge tone="blue">{c.code}</Badge>
                  <h3>{c.title}</h3>
                  <p>{c.description || 'No description.'}</p>
                  <p>Instructor: {c.teacher?.full_name || 'Faculty'}</p>
                  <button className={`btn ${joined ? 'secondary' : ''}`} disabled={joined || busyId === c.id} onClick={() => join(c)}>
                    {joined ? '✓ Enrolled' : busyId === c.id ? 'Enrolling…' : 'Enroll'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Status>
    </>
  );
}
