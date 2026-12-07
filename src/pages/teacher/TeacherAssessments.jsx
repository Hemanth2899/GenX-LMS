import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { createAssessment, deleteAssessment, gradeSubmission, listTeacherAssessments, listTeacherCourses } from '../../services/lms';
import { Badge, Empty, Status, useAsync } from '../../components/ui';

function GradeRow({ sub, total, onSaved, onError }) {
  const [marks, setMarks] = useState(sub.marks ?? '');
  const [feedback, setFeedback] = useState(sub.feedback ?? '');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try { await gradeSubmission(sub.id, Number(marks), feedback); await onSaved(); } catch (e) { onError(e.message); } finally { setBusy(false); }
  };
  return (
    <tr>
      <td>{sub.student?.full_name}<br /><span className="muted">{sub.student?.email}</span></td>
      <td style={{ whiteSpace: 'pre-wrap', maxWidth: 280, wordBreak: 'break-word' }}>{sub.content}</td>
      <td style={{ minWidth: 220 }}>
        <div className="row"><input type="number" min="0" max={total} placeholder={`/ ${total}`} value={marks} onChange={(e) => setMarks(e.target.value)} style={{ maxWidth: 90 }} />
          <input placeholder="Feedback" value={feedback} onChange={(e) => setFeedback(e.target.value)} /></div>
      </td>
      <td><button className="btn small" disabled={busy || marks === ''} onClick={save}>{sub.marks !== null ? 'Update' : 'Grade'}</button></td>
    </tr>
  );
}

export default function TeacherAssessments() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(async () => ({ list: await listTeacherAssessments(), courses: await listTeacherCourses(user.id) }), [user.id]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ courseId: '', title: '', description: '', dueDate: '', totalMarks: 100 });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault(); setErr('');
    try {
      await createAssessment({ course_id: form.courseId || data.courses[0]?.id, title: form.title.trim(), description: form.description, due_date: form.dueDate || null, total_marks: Number(form.totalMarks) || 100 });
      setOpen(false); setForm({ courseId: '', title: '', description: '', dueDate: '', totalMarks: 100 }); await reload();
    } catch (x) { setErr(x.message); }
  };
  const remove = async (a) => { if (window.confirm(`Delete "${a.title}" and its submissions?`)) { try { await deleteAssessment(a.id); await reload(); } catch (x) { setErr(x.message); } } };

  return (
    <Status loading={loading} error={error}>
      {err && <p className="alert">{err}</p>}
      {(data?.courses || []).length === 0 ? <Empty>Create a course first. Assessments belong to a course.</Empty> : (
        <>
          <p><button className="btn" onClick={() => setOpen(!open)}>{open ? '✖ Close' : '➕ New assessment'}</button></p>
          {open && (
            <form className="card" onSubmit={create} style={{ maxWidth: 640, marginBottom: '1.2rem' }}>
              <div className="row">
                <div><label>Course *</label><select value={form.courseId || data.courses[0].id} onChange={set('courseId')}>{data.courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}</select></div>
                <div><label>Total Marks</label><input type="number" min="1" value={form.totalMarks} onChange={set('totalMarks')} /></div>
              </div>
              <label>Title *</label><input required value={form.title} onChange={set('title')} />
              <label>Description</label><textarea rows={3} value={form.description} onChange={set('description')} />
              <label>Due Date</label><input type="date" value={form.dueDate} onChange={set('dueDate')} />
              <p><button className="btn">Create assessment</button></p>
            </form>
          )}
          {data.list.length === 0 ? <Empty>No assessments yet.</Empty> : data.list.map((a) => (
            <div className="card" key={a.id} style={{ marginBottom: '1rem' }}>
              <div className="actions" style={{ justifyContent: 'space-between' }}>
                <div><Badge tone="blue">{a.course?.code}</Badge> <b>{a.title}</b> <span className="muted">· {a.total_marks} marks · due {a.due_date || '—'}</span></div>
                <button className="btn danger small" onClick={() => remove(a)}>Delete</button>
              </div>
              {a.submissions.length === 0 ? <p>No submissions yet.</p> : (
                <div className="table-wrap" style={{ marginTop: '.8rem' }}><table>
                  <thead><tr><th>Student</th><th>Submission</th><th>Marks / Feedback</th><th></th></tr></thead>
                  <tbody>{a.submissions.map((s) => <GradeRow key={s.id} sub={s} total={a.total_marks} onSaved={reload} onError={setErr} />)}</tbody>
                </table></div>
              )}
            </div>
          ))}
        </>
      )}
    </Status>
  );
}
