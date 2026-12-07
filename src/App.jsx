import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import MyCourses from './pages/student/MyCourses';
import Catalog from './pages/student/Catalog';
import StudentQuizzes from './pages/student/Quizzes';
import TeacherCourses from './pages/teacher/TeacherCourses';
import CreateCourse from './pages/teacher/CreateCourse';
import TeacherQuizzes from './pages/teacher/TeacherQuizzes';
import CreateQuiz from './pages/teacher/CreateQuiz';
import Users from './pages/admin/Users';
import AdminCourses from './pages/admin/AdminCourses';
import Assessments from './pages/student/Assessments';
import Files from './pages/Files';
import AIAssistant from './pages/student/AIAssistant';
import StudyPlan from './pages/student/StudyPlan';
import Progress from './pages/student/Progress';
import TeacherAssessments from './pages/teacher/TeacherAssessments';
import Analytics from './pages/teacher/Analytics';

// Only signed-in users with an allowed role can see a page; everyone else is redirected.
function Page({ roles, title, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Layout title={title}>{children}</Layout>;
}

const ALL = ['student', 'teacher', 'admin'];

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/" element={<Page roles={ALL} title="Dashboard"><Dashboard /></Page>} />

          <Route path="/student/courses" element={<Page roles={['student']} title="My Courses"><MyCourses /></Page>} />
          <Route path="/student/catalog" element={<Page roles={['student']} title="Semester Catalog"><Catalog /></Page>} />
          <Route path="/student/quizzes" element={<Page roles={['student']} title="Quizzes"><StudentQuizzes /></Page>} />

          <Route path="/student/assessments" element={<Page roles={['student']} title="Assessments"><Assessments /></Page>} />
          <Route path="/student/files" element={<Page roles={['student']} title="Course Files"><Files /></Page>} />
          <Route path="/student/ai-assistant" element={<Page roles={['student']} title="AI Assistant"><AIAssistant /></Page>} />
          <Route path="/student/study-plan" element={<Page roles={['student']} title="Study Plan"><StudyPlan /></Page>} />
          <Route path="/student/progress" element={<Page roles={['student']} title="My Progress"><Progress /></Page>} />
          <Route path="/teacher/assessments" element={<Page roles={['teacher']} title="Assessments"><TeacherAssessments /></Page>} />
          <Route path="/teacher/files" element={<Page roles={['teacher']} title="Course Files"><Files /></Page>} />
          <Route path="/teacher/analytics" element={<Page roles={['teacher']} title="Analytics"><Analytics /></Page>} />

          <Route path="/teacher/courses" element={<Page roles={['teacher']} title="My Courses"><TeacherCourses /></Page>} />
          <Route path="/teacher/create-course" element={<Page roles={['teacher']} title="Create Course"><CreateCourse /></Page>} />
          <Route path="/teacher/quizzes" element={<Page roles={['teacher']} title="Quizzes"><TeacherQuizzes /></Page>} />
          <Route path="/teacher/create-quiz" element={<Page roles={['teacher']} title="Create Quiz"><CreateQuiz /></Page>} />

          <Route path="/admin/users" element={<Page roles={['admin']} title="Users"><Users /></Page>} />
          <Route path="/admin/courses" element={<Page roles={['admin']} title="Courses"><AdminCourses /></Page>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </HashRouter>
  );
}
