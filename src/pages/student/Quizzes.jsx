import { useState } from 'react';
import { getQuizQuestions, listStudentQuizzes, submitQuiz } from '../../services/lms';
import { grade } from '../../constants';
import { Badge, Empty, Status, useAsync } from '../../components/ui';

export default function Quizzes() {
  const { data, loading, error, reload } = useAsync(listStudentQuizzes, []);
  const [tab, setTab] = useState('available');
  const [taking, setTaking] = useState(null); // { quiz, questions, answers }
  const [result, setResult] = useState(null);
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const quizzes = data || [];
  const available = quizzes.filter((q) => !q.attempt);
  const completed = quizzes.filter((q) => q.attempt);

  const start = async (quiz) => {
    setActionError('');
    try { setTaking({ quiz, questions: await getQuizQuestions(quiz.id), answers: {} }); }
    catch (e) { setActionError(e.message); }
  };

  const finish = async () => {
    setActionError(''); setSubmitting(true);
    try {
      const res = await submitQuiz(taking.quiz.id, taking.answers);
      setResult({ title: taking.quiz.title, ...res });
      setTaking(null);
      await reload();
    } catch (e) { setActionError(e.message); }
    finally { setSubmitting(false); }
  };

  if (taking) {
    const { quiz, questions, answers } = taking;
    return (
      <>
        <h2>{quiz.title} <Badge>{quiz.duration_minutes} min</Badge></h2>
        {actionError && <p className="alert">{actionError}</p>}
        {questions.map((q, i) => (
          <div className="question" key={q.id}>
            <strong>{i + 1}. {q.prompt}</strong> <Badge>{q.marks} mark{q.marks > 1 ? 's' : ''}</Badge>
            {q.options.map((opt, j) => (
              <label key={j} className={`option ${answers[q.id] === j ? 'on' : ''}`}>
                <input type="radio" name={q.id} checked={answers[q.id] === j}
                  onChange={() => setTaking({ ...taking, answers: { ...answers, [q.id]: j } })} />
                {opt}
              </label>
            ))}
          </div>
        ))}
        <div className="actions">
          <button className="btn secondary" onClick={() => setTaking(null)}>Cancel</button>
          <button className="btn" disabled={submitting || questions.some((q) => answers[q.id] === undefined)} onClick={finish}>
            {submitting ? 'Submitting…' : 'Submit quiz'}
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      {result && (
        <p className="notice">
          {result.title}: you scored {result.score}/{result.total} ({result.percentage}%) — grade {grade(result.percentage)}.
        </p>
      )}
      {actionError && <p className="alert">{actionError}</p>}
      <div className="tabs">
        <button className={tab === 'available' ? 'on' : ''} onClick={() => setTab('available')}>Available ({available.length})</button>
        <button className={tab === 'completed' ? 'on' : ''} onClick={() => setTab('completed')}>Completed ({completed.length})</button>
      </div>
      <Status loading={loading} error={error}>
        {tab === 'available' && (available.length === 0
          ? <Empty>No quizzes to take. Quizzes from your enrolled courses appear here.</Empty>
          : <div className="grid">{available.map((q) => (
              <div className="card" key={q.id}>
                <Badge tone="blue">{q.course?.code}</Badge> <Badge tone={q.status === 'closed' ? 'amber' : 'green'}>{q.status === 'closed' ? 'Closed' : 'Published'}</Badge>
                <h3>{q.title}</h3>
                <p>{q.course?.title} · {q.duration_minutes} min</p>
                <button className="btn" disabled={q.status !== 'published'} onClick={() => start(q)}>Start quiz</button>
              </div>))}</div>)}
        {tab === 'completed' && (completed.length === 0
          ? <Empty>You haven't completed any quiz yet.</Empty>
          : <div className="table-wrap"><table>
              <thead><tr><th>Quiz</th><th>Course</th><th>Score</th><th>Percentage</th><th>Grade</th></tr></thead>
              <tbody>{completed.map((q) => {
                const pct = Math.round((100 * q.attempt.score) / q.attempt.total);
                return <tr key={q.id}><td>{q.title}</td><td>{q.course?.title}</td><td>{q.attempt.score}/{q.attempt.total}</td><td>{pct}%</td><td><Badge tone="green">{grade(pct)}</Badge></td></tr>;
              })}</tbody></table></div>)}
      </Status>
    </>
  );
}
