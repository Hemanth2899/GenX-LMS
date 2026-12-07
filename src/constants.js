export const ROLES = { student: 'Student', teacher: 'Teacher', admin: 'Admin' };

export const DEPARTMENTS = {
  CSE: 'Computer Science & Engineering',
  AIML: 'AI & Machine Learning',
  ECE: 'Electronics & Communication',
  EEE: 'Electrical & Electronics',
  ME: 'Mechanical Engineering',
  CIVIL: 'Civil Engineering',
};

// Icon + colour used for course banners and department labels.
export const DEPT_META = {
  CSE: { icon: '💻', gradient: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
  AIML: { icon: '🤖', gradient: 'linear-gradient(135deg,#ec4899,#f43f5e)' },
  ECE: { icon: '📡', gradient: 'linear-gradient(135deg,#06b6d4,#3b82f6)' },
  EEE: { icon: '⚡', gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)' },
  ME: { icon: '⚙️', gradient: 'linear-gradient(135deg,#64748b,#334155)' },
  CIVIL: { icon: '🏗️', gradient: 'linear-gradient(135deg,#10b981,#059669)' },
};

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// [path, label, icon]
export const NAV = {
  student: [
    ['/', 'Dashboard', '🏠'],
    ['/student/courses', 'My Courses', '📚'],
    ['/student/catalog', 'Semester Catalog', '🗂️'],
    ['/student/quizzes', 'Quizzes', '📝'],
    ['/student/assessments', 'Assessments', '📋'],
    ['/student/files', 'Course Files', '📁'],
    ['/student/ai-assistant', 'AI Assistant', '🤖'],
    ['/student/study-plan', 'Study Plan', '🗓️'],
    ['/student/progress', 'My Progress', '📈'],
  ],
  teacher: [
    ['/', 'Dashboard', '🏠'],
    ['/teacher/courses', 'My Courses', '📚'],
    ['/teacher/create-course', 'Create Course', '➕'],
    ['/teacher/quizzes', 'Quizzes', '📝'],
    ['/teacher/create-quiz', 'Create Quiz', '✍️'],
    ['/teacher/assessments', 'Assessments', '📋'],
    ['/teacher/files', 'Course Files', '📁'],
    ['/teacher/analytics', 'Analytics', '📊'],
  ],
  admin: [
    ['/', 'Dashboard', '🏠'],
    ['/admin/users', 'Users', '👥'],
    ['/admin/courses', 'Courses', '📚'],
  ],
};

export const grade = (pct) =>
  pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'F';
