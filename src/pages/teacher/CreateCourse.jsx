import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DEPARTMENTS, SEMESTERS } from '../../constants';
import { createCourse } from '../../services/lms';

export default function CreateCourse() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', code: '', description: '', department: user.department || 'CSE', semester: 1, status: 'published' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await createCourse({ ...form, title: form.title.trim(), code: form.code.trim().toUpperCase(), semester: Number(form.semester), teacher_id: user.id });
      navigate('/teacher/courses');
    } catch (err) {
      setError(/duplicate key/i.test(err.message) ? 'That Course Code is already used. Choose another.' : err.message);
    } finally { setBusy(false); }
  };

  return (
    <form className="card" onSubmit={submit} style={{ maxWidth: 640 }}>
      <label>Course Title *</label>
      <input required value={form.title} onChange={set('title')} />
      <div className="row">
        <div><label>Course Code *</label><input required value={form.code} onChange={set('code')} placeholder="e.g. CSE301" /></div>
        <div><label>Semester *</label>
          <select value={form.semester} onChange={set('semester')}>{SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}</select></div>
      </div>
      <div className="row">
        <div><label>Department *</label>
          <select value={form.department} onChange={set('department')}>
            {Object.entries(DEPARTMENTS).map(([code, name]) => <option key={code} value={code}>{code} — {name}</option>)}
          </select></div>
        <div><label>Status</label>
          <select value={form.status} onChange={set('status')}><option value="published">Published</option><option value="draft">Draft</option></select></div>
      </div>
      <label>Description</label>
      <textarea rows={4} value={form.description} onChange={set('description')} />
      {error && <p className="alert">{error}</p>}
      <p><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Create course'}</button></p>
    </form>
  );
}
