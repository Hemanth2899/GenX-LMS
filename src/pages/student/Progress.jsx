import { grade } from '../../constants';
import { listStudentAssessments, listStudentQuizzes } from '../../services/lms';
import { BarChart, Status, useAsync } from '../../components/ui';

export default function Progress() {
  const { data, loading, error } = useAsync(async () => ({ quizzes: await listStudentQuizzes(), assessments: await listStudentAssessments() }), []);
  const done = (data?.quizzes || []).filter((q) => q.attempt).map((q) => ({ label: q.title, course: q.course?.title, value: Math.round((100 * q.attempt.score) / q.attempt.total) }));
  const graded = (data?.assessments || []).filter((a) => a.submission && a.submission.marks !== null)
    .map((a) => ({ label: a.title, value: Math.round((100 * a.submission.marks) / a.total_marks) }));
  const byCourse = {};
  done.forEach((d) => { (byCourse[d.course] ||= []).push(d.value); });
  const courseAvg = Object.entries(byCourse).map(([label, v]) => ({ label, value: Math.round(v.reduce((s, x) => s + x, 0) / v.length) }));
  const avg = done.length ? Math.round(done.reduce((s, d) => s + d.value, 0) / done.length) : null;
  return (
    <Status loading={loading} error={error}>
      <div className="stats">
        <div className="card stat"><div className="ico">🎯</div><div><b>{avg === null ? '—' : `${avg}%`}</b><span>Quiz average {avg !== null && `(${grade(avg)})`}</span></div></div>
        <div className="card stat"><div className="ico">✅</div><div><b>{done.length}</b><span>Quizzes completed</span></div></div>
        <div className="card stat"><div className="ico">📋</div><div><b>{graded.length}</b><span>Assessments graded</span></div></div>
      </div>
      <h2>Quiz scores</h2><BarChart items={done} />
      <h2 style={{ marginTop: '1.4rem' }}>Average by course</h2><BarChart items={courseAvg} />
      <h2 style={{ marginTop: '1.4rem' }}>Assessment marks</h2><BarChart items={graded} />
    </Status>
  );
}
