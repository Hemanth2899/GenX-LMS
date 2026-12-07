import { useState } from 'react';
import { buildPlan, loadContext } from '../../services/assistant';
import { Empty, Status, useAsync } from '../../components/ui';

export default function StudyPlan() {
  const { data: ctx, loading, error } = useAsync(loadContext, []);
  const [days, setDays] = useState(5);
  const plan = ctx ? buildPlan(ctx, days) : [];
  return (
    <Status loading={loading} error={error}>
      <div className="tabs">{[3, 5, 7].map((d) => <button key={d} className={days === d ? 'on' : ''} onClick={() => setDays(d)}>{d} days</button>)}</div>
      {ctx && ctx.courses.length === 0 ? <Empty>Enroll in a course first. Your plan is built from your quizzes and deadlines.</Empty> : (
        <div className="grid">{plan.map((d, i) => (
          <div className="card" key={d.day}>
            <b>{i === 0 ? '📍 Today' : '🗓️'} {d.day}</b>
            <ul style={{ paddingLeft: '1.1rem', margin: '.6rem 0 0' }}>{d.tasks.map((t, k) => <li key={k} style={{ margin: '.4rem 0' }}>{t}</li>)}</ul>
          </div>))}</div>
      )}
      <p className="muted" style={{ marginTop: '1rem' }}>Plans put weak quiz topics first, then pending assessments, then upcoming quizzes.</p>
    </Status>
  );
}
