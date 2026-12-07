import { useState } from 'react';
import { Link } from 'react-router-dom';
import { listTeacherQuizzes, setQuizStatus } from '../../services/lms';
import { Badge, Empty, Status, useAsync } from '../../components/ui';

const TONE = { draft: 'amber', published: 'green', closed: 'gray' };
const LABEL = { draft: 'Draft', published: 'Published', closed: 'Closed' };

export default function TeacherQuizzes() {
  const { data, loading, error, reload } = useAsync(listTeacherQuizzes, []);
  const [actionError, setActionError] = useState('');

  const change = async (id, status) => {
    setActionError('');
    try { await setQuizStatus(id, status); await reload(); } catch (e) { setActionError(e.message); }
  };

  return (
    <Status loading={loading} error={error}>
      {actionError && <p className="alert">{actionError}</p>}
      {(data || []).length === 0 ? (
        <Empty>No quizzes yet. <Link to="/teacher/create-quiz">Create a quiz</Link>.</Empty>
      ) : (
        <div className="table-wrap"><table>
          <thead><tr><th>Quiz</th><th>Course</th><th>Questions</th><th>Attempts</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{data.map((q) => (
            <tr key={q.id}>
              <td>{q.title}</td><td>{q.course?.code}</td>
              <td>{q.questions?.[0]?.count ?? 0}</td><td>{q.attempts?.[0]?.count ?? 0}</td>
              <td><Badge tone={TONE[q.status]}>{LABEL[q.status]}</Badge></td>
              <td className="actions">
                {q.status !== 'published' && <button className="btn secondary small" onClick={() => change(q.id, 'published')}>{q.status === 'closed' ? 'Reopen' : 'Publish'}</button>}
                {q.status === 'published' && <button className="btn secondary small" onClick={() => change(q.id, 'closed')}>Close</button>}
              </td>
            </tr>))}</tbody></table></div>
      )}
    </Status>
  );
}
