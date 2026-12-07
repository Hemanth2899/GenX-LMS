import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { listStudentAssessments, submitAssessment } from '../../services/lms';
import { Badge, Empty, Status, useAsync } from '../../components/ui';

export default function Assessments() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(listStudentAssessments, []);
  const [openId, setOpenId] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ error: '', ok: '' });

  const send = async (a) => {
    setMsg({ error: '', ok: '' }); setBusy(true);
    try { await submitAssessment(a.id, user.id, text.trim()); setOpenId(null); setText(''); setMsg({ error: '', ok: `Submitted "${a.title}".` }); await reload(); }
    catch (e) { setMsg({ error: e.message, ok: '' }); }
    finally { setBusy(false); }
  };

  return (
    <Status loading={loading} error={error}>
      {msg.ok && <p className="notice">{msg.ok}</p>}{msg.error && <p className="alert">{msg.error}</p>}
      {(data || []).length === 0 ? <Empty>No assessments yet. Your teachers will post them for your enrolled courses.</Empty> : (
        <div className="grid">{data.map((a) => {
          const s = a.submission; const graded = s && s.marks !== null;
          return (
            <div className="card" key={a.id}>
              <Badge tone="blue">{a.course?.code}</Badge>{' '}
              <Badge tone={graded ? 'green' : s ? 'amber' : 'gray'}>{graded ? 'Graded' : s ? 'Submitted' : 'Pending'}</Badge>
              <h3>{a.title}</h3>
              <p>{a.description || 'No description.'}</p>
              <p>Due: {a.due_date || 'No deadline'} · Total marks: {a.total_marks}</p>
              {graded && <p className="notice"><b>{s.marks}/{a.total_marks}</b>{s.feedback ? ` — ${s.feedback}` : ''}</p>}
              {!graded && openId !== a.id && <button className="btn small" onClick={() => { setOpenId(a.id); setText(s?.content || ''); }}>{s ? 'Edit submission' : 'Submit work'}</button>}
              {openId === a.id && (
                <>
                  <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your answer or paste a link to your work (Drive, GitHub…)" />
                  <div className="actions" style={{ marginTop: '.6rem' }}>
                    <button className="btn small" disabled={busy || !text.trim()} onClick={() => send(a)}>{busy ? 'Sending…' : 'Submit'}</button>
                    <button className="btn secondary small" onClick={() => setOpenId(null)}>Cancel</button>
                  </div>
                </>
              )}
            </div>);
        })}</div>
      )}
    </Status>
  );
}
