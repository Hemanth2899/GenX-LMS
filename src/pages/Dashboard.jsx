import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardStats } from '../services/lms';
import { Status, useAsync } from '../components/ui';
import Art from '../components/Art';

const ICONS = { 'Enrolled courses': '📚', 'Quizzes completed': '✅', 'Average score': '🎯', 'My courses': '📚', 'Student enrollments': '🎓',
  Quizzes: '📝', Students: '🎓', Teachers: '👩‍🏫', Admins: '🛡️', Courses: '📚' };
const QUICK = {
  student: [['/student/catalog', '🗂️ Browse courses'], ['/student/quizzes', '📝 Take a quiz']],
  teacher: [['/teacher/create-course', '➕ Create course'], ['/teacher/create-quiz', '✍️ Create quiz']],
  admin: [['/admin/users', '👥 Add or manage users'], ['/admin/courses', '📚 View courses']],
};

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useAsync(() => dashboardStats(user), [user.id]);
  return (
    <>
      <div className="hero">
        <div><h2>Welcome back, {user.full_name.split(' ')[0]}! 👋</h2>
        <p>Here is what is happening in GenX LMS today.</p></div>
        <div className="hero-art"><Art role={user.role} /></div>
      </div>
      <Status loading={loading} error={error}>
        <div className="stats">
          {(data || []).map(([label, value]) => (
            <div className="card stat" key={label}><div className="ico">{ICONS[label] || '⭐'}</div><div><b>{value}</b><span>{label}</span></div></div>
          ))}
        </div>
      </Status>
      <h2>Quick actions</h2>
      <div className="quick">{QUICK[user.role].map(([to, label]) => <Link key={to} to={to} className="btn">{label}</Link>)}</div>
    </>
  );
}
