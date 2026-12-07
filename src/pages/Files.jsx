import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { deleteCourseFile, listCourseFiles, listTeacherCourses, openCourseFile, uploadCourseFile } from '../services/lms';
import { Badge, Empty, Status, useAsync } from '../components/ui';

const size = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

// Teachers upload / delete course materials; students download them for their enrolled courses.
export default function Files() {
  const { user } = useAuth();
  const teacher = user.role === 'teacher';
  const { data, loading, error, reload } = useAsync(async () => ({
    files: await listCourseFiles(), courses: teacher ? await listTeacherCourses(user.id) : [] }), [user.id]);
  const [courseId, setCourseId] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const upload = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setErr('File is larger than 10 MB.'); return; }
    setErr(''); setBusy(true);
    try { await uploadCourseFile(courseId || data.courses[0].id, file, user.id); await reload(); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const act = async (fn) => { setErr(''); try { await fn(); } catch (x) { setErr(x.message); } };

  return (
    <Status loading={loading} error={error}>
      {err && <p className="alert">{err}</p>}
      {teacher && (data.courses.length === 0 ? <Empty>Create a course first, then upload its materials here.</Empty> : (
        <div className="card" style={{ marginBottom: '1.2rem', maxWidth: 640 }}>
          <div className="row">
            <div><label>Upload to course</label><select value={courseId || data.courses[0].id} onChange={(e) => setCourseId(e.target.value)}>{data.courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}</select></div>
            <div><label>File (max 10 MB)</label><input type="file" disabled={busy} onChange={upload} /></div>
          </div>
          {busy && <p className="muted">Uploading…</p>}
        </div>))}
      {(data?.files || []).length === 0 ? <Empty>{teacher ? 'No files uploaded yet.' : 'No course files yet. Teachers upload notes and slides here.'}</Empty> : (
        <div className="table-wrap"><table>
          <thead><tr><th>File</th><th>Course</th><th>Size</th><th>Uploaded</th><th></th></tr></thead>
          <tbody>{data.files.map((f) => (
            <tr key={f.id}>
              <td>📄 {f.name}</td><td><Badge tone="blue">{f.course?.code}</Badge></td><td>{size(f.size_bytes || 0)}</td>
              <td>{new Date(f.created_at).toLocaleDateString()}</td>
              <td className="actions">
                <button className="btn secondary small" onClick={() => act(() => openCourseFile(f.path))}>Download</button>
                {teacher && <button className="btn danger small" onClick={() => window.confirm(`Delete ${f.name}?`) && act(async () => { await deleteCourseFile(f); await reload(); })}>Delete</button>}
              </td>
            </tr>))}</tbody></table></div>
      )}
    </Status>
  );
}
