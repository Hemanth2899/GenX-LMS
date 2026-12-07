import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { createQuiz, listTeacherCourses } from '../../services/lms';
import { Empty, Status, useAsync } from '../../components/ui';

const blankQuestion = () => ({ prompt: '', options: ['', '', '', ''], correct: 0, marks: 1 });

export default function CreateQuiz() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: courses, loading, error: loadError } = useAsync(() => listTeacherCourses(user.id), [user.id]);
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(30);
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const patch = (i, changes) => setQuestions((qs) => qs.map((q, k) => (k === i ? { ...q, ...changes } : q)));
  const setOption = (i, j, value) => patch(i, { options: questions[i].options.map((o, k) => (k === j ? value : o)) });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // Blank option boxes are dropped; the correct index is shifted to match.
      const clean = questions.map((q, i) => {
        const opts = q.options.map((o) => o.trim());
        if (!q.prompt.trim()) throw new Error(`Question ${i + 1} needs text.`);
        if (opts.filter(Boolean).length < 2) throw new Error(`Question ${i + 1} needs at least 2 options.`);
        if (!opts[q.correct]) throw new Error(`Question ${i + 1}: the correct answer points to an empty option.`);
        return { prompt: q.prompt.trim(), options: opts.filter(Boolean), correct: opts.slice(0, q.correct).filter(Boolean).length, marks: Math.max(1, Number(q.marks) || 1) };
      });
      setBusy(true);
      await createQuiz({ courseId: courseId || courses?.[0]?.id, title, duration: Number(duration) || 30, questions: clean });
      navigate('/teacher/quizzes');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <Status loading={loading} error={loadError}>
      {(courses || []).length === 0 ? (
        <Empty>Create a course first — every quiz belongs to a course.</Empty>
      ) : (
        <form onSubmit={submit}>
          <div className="card" style={{ marginBottom: '1rem' }}>
            <div className="row">
              <div><label>Course *</label>
                <select value={courseId || courses[0].id} onChange={(e) => setCourseId(e.target.value)}>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
                </select></div>
              <div><label>Duration (minutes)</label><input type="number" min="1" value={duration} onChange={(e) => setDuration(e.target.value)} /></div>
            </div>
            <label>Quiz Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          {questions.map((q, i) => (
            <div className="question" key={i}>
              <label>Question Text *</label>
              <input value={q.prompt} onChange={(e) => patch(i, { prompt: e.target.value })} />
              {q.options.map((opt, j) => (
                <label key={j} className={`option ${q.correct === j ? 'on' : ''}`}>
                  <input type="radio" name={`correct-${i}`} checked={q.correct === j} onChange={() => patch(i, { correct: j })} title="Correct answer" />
                  <input value={opt} placeholder={`Option ${j + 1}`} onChange={(e) => setOption(i, j, e.target.value)} />
                </label>
              ))}
              <div className="row" style={{ alignItems: 'end' }}>
                <div style={{ maxWidth: 140 }}><label>Marks</label><input type="number" min="1" value={q.marks} onChange={(e) => patch(i, { marks: e.target.value })} /></div>
                {questions.length > 1 && <div><button type="button" className="btn danger small" onClick={() => setQuestions(questions.filter((_, k) => k !== i))}>Remove question</button></div>}
              </div>
            </div>
          ))}
          <p className="muted" style={{ fontSize: '.85rem' }}>Select the round button next to the correct option.</p>
          {error && <p className="alert">{error}</p>}
          <div className="actions">
            <button type="button" className="btn secondary" onClick={() => setQuestions([...questions, blankQuestion()])}>+ Add question</button>
            <button className="btn" disabled={busy}>{busy ? 'Publishing…' : 'Publish quiz'}</button>
          </div>
        </form>
      )}
    </Status>
  );
}
