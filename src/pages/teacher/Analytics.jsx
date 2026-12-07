import { teacherAnalytics } from '../../services/lms';
import { BarChart, Status, useAsync } from '../../components/ui';

export default function Analytics() {
  const { data, loading, error } = useAsync(teacherAnalytics, []);
  return (
    <Status loading={loading} error={error}>
      <div className="stats">
        <div className="card stat"><div className="ico">📝</div><div><b>{data?.attempts ?? 0}</b><span>Quiz attempts</span></div></div>
        <div className="card stat"><div className="ico">⏳</div><div><b>{(data?.assess || []).reduce((s, a) => s + a.waiting, 0)}</b><span>Submissions to grade</span></div></div>
      </div>
      <h2>Average quiz score</h2><BarChart items={data?.quizzes || []} />
      <h2 style={{ marginTop: '1.4rem' }}>Average assessment mark</h2><BarChart items={(data?.assess || []).filter((a) => a.value !== null)} />
    </Status>
  );
}
