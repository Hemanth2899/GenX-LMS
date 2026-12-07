// All database access lives here. Every function returns data or throws an Error with a readable message.
import { supabase } from '../lib/supabase';

const unwrap = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};
const count = async (query) => {
  const { count: n, error } = await query;
  if (error) throw new Error(error.message);
  return n || 0;
};

// ---------- courses ----------
export const listPublishedCourses = () =>
  supabase.from('courses').select('*, teacher:profiles(full_name)')
    .eq('status', 'published').order('semester').order('title').then(unwrap);

export const listMyEnrolledCourses = async () => {
  const rows = await supabase.from('enrollments')
    .select('course:courses(*, teacher:profiles(full_name))').order('created_at', { ascending: false }).then(unwrap);
  return rows.map((r) => r.course).filter(Boolean);
};

export const enroll = (courseId, studentId) =>
  supabase.from('enrollments').insert({ course_id: courseId, student_id: studentId }).then(unwrap);

export const unenroll = (courseId, studentId) =>
  supabase.from('enrollments').delete().eq('course_id', courseId).eq('student_id', studentId).then(unwrap);

export const listTeacherCourses = (teacherId) =>
  supabase.from('courses').select('*, enrollments(count)').eq('teacher_id', teacherId)
    .order('created_at', { ascending: false }).then(unwrap);

export const createCourse = (fields) =>
  supabase.from('courses').insert(fields).then(unwrap);

export const setCourseStatus = (id, status) =>
  supabase.from('courses').update({ status }).eq('id', id).then(unwrap);

export const deleteCourse = (id) => supabase.from('courses').delete().eq('id', id).then(unwrap);

export const listAllCourses = () =>
  supabase.from('courses').select('*, teacher:profiles(full_name), enrollments(count)')
    .order('created_at', { ascending: false }).then(unwrap);

// ---------- quizzes ----------
export const listStudentQuizzes = async () => {
  const [quizzes, attempts] = await Promise.all([
    supabase.from('quizzes').select('*, course:courses(title, code)').order('created_at', { ascending: false }).then(unwrap),
    supabase.from('quiz_attempts').select('*').then(unwrap),
  ]);
  const byQuiz = Object.fromEntries(attempts.map((a) => [a.quiz_id, a]));
  return quizzes.map((q) => ({ ...q, attempt: byQuiz[q.id] || null }));
};

export const getQuizQuestions = (quizId) =>
  supabase.from('quiz_questions').select('id, prompt, options, marks').eq('quiz_id', quizId).then(unwrap);

export const submitQuiz = (quizId, answers) =>
  supabase.rpc('submit_quiz', { p_quiz_id: quizId, p_answers: answers }).then(unwrap);

export const createQuiz = ({ courseId, title, duration, questions }) =>
  supabase.rpc('create_quiz', { p_course_id: courseId, p_title: title, p_duration: duration, p_questions: questions }).then(unwrap);

export const listTeacherQuizzes = () =>
  supabase.from('quizzes').select('*, course:courses(title, code), questions:quiz_questions(count), attempts:quiz_attempts(count)')
    .order('created_at', { ascending: false }).then(unwrap);

export const setQuizStatus = (id, status) =>
  supabase.from('quizzes').update({ status }).eq('id', id).then(unwrap);

// ---------- admin ----------
export const listProfiles = () =>
  supabase.from('profiles').select('*').order('created_at', { ascending: false }).then(unwrap);

export const setUserRole = (id, role) =>
  supabase.from('profiles').update({ role }).eq('id', id).select().then(unwrap);

export const adminCreateUser = (u) =>
  supabase.rpc('admin_create_user', {
    p_email: u.email, p_password: u.password, p_full_name: u.fullName, p_role: u.role, p_department: u.department || null,
  }).then(unwrap);

// ---------- dashboard numbers ----------
export async function dashboardStats(user) {
  if (user.role === 'student') {
    const [enrolled, attempts] = await Promise.all([
      count(supabase.from('enrollments').select('id', { count: 'exact', head: true })),
      supabase.from('quiz_attempts').select('score, total').then(unwrap),
    ]);
    const avg = attempts.length
      ? Math.round(attempts.reduce((s, a) => s + (100 * a.score) / a.total, 0) / attempts.length) : null;
    return [['Enrolled courses', enrolled], ['Quizzes completed', attempts.length], ['Average score', avg === null ? '—' : `${avg}%`]];
  }
  if (user.role === 'teacher') {
    const [courses, students, quizzes] = await Promise.all([
      count(supabase.from('courses').select('id', { count: 'exact', head: true }).eq('teacher_id', user.id)),
      count(supabase.from('enrollments').select('id', { count: 'exact', head: true })),
      count(supabase.from('quizzes').select('id', { count: 'exact', head: true })),
    ]);
    return [['My courses', courses], ['Student enrollments', students], ['Quizzes', quizzes]];
  }
  const [profiles, courses] = await Promise.all([listProfiles(), listAllCourses()]);
  const n = (role) => profiles.filter((p) => p.role === role).length;
  return [['Students', n('student')], ['Teachers', n('teacher')], ['Admins', n('admin')], ['Courses', courses.length]];
}

// ---------- assessments ----------
export async function listStudentAssessments() {
  const [list, subs] = await Promise.all([
    supabase.from('assessments').select('*, course:courses(title, code)').order('due_date', { nullsFirst: false }).then(unwrap),
    supabase.from('submissions').select('*').then(unwrap),
  ]);
  const byId = Object.fromEntries(subs.map((s) => [s.assessment_id, s]));
  return list.map((a) => ({ ...a, submission: byId[a.id] || null }));
}

export const submitAssessment = async (assessmentId, studentId, content) => {
  const { error } = await supabase.from('submissions').upsert(
    { assessment_id: assessmentId, student_id: studentId, content, submitted_at: new Date().toISOString() },
    { onConflict: 'assessment_id,student_id' });
  if (error) throw new Error(/row-level security/i.test(error.message) ? 'This submission has already been graded and cannot be changed.' : error.message);
};

export const listTeacherAssessments = () =>
  supabase.from('assessments')
    .select('*, course:courses(title, code), submissions(id, content, submitted_at, marks, feedback, student:profiles(full_name, email))')
    .order('created_at', { ascending: false }).then(unwrap);

export const createAssessment = (fields) => supabase.from('assessments').insert(fields).then(unwrap);
export const deleteAssessment = (id) => supabase.from('assessments').delete().eq('id', id).then(unwrap);
export const gradeSubmission = (id, marks, feedback) =>
  supabase.rpc('grade_submission', { p_submission_id: id, p_marks: marks, p_feedback: feedback }).then(unwrap);

// ---------- course files ----------
export const listCourseFiles = () =>
  supabase.from('course_files').select('*, course:courses(title, code)').order('created_at', { ascending: false }).then(unwrap);

export async function uploadCourseFile(courseId, file, userId) {
  const safe = file.name.replace(/[^\w.\-]+/g, '_');
  const path = `${courseId}/${Date.now()}-${safe}`;
  const { error } = await supabase.storage.from('course-files').upload(path, file);
  if (error) throw new Error(error.message);
  const { error: dbError } = await supabase.from('course_files')
    .insert({ course_id: courseId, name: file.name, path, size_bytes: file.size, uploaded_by: userId });
  if (dbError) { await supabase.storage.from('course-files').remove([path]); throw new Error(dbError.message); }
}

export async function deleteCourseFile(row) {
  await supabase.storage.from('course-files').remove([row.path]);
  await supabase.from('course_files').delete().eq('id', row.id).then(unwrap);
}

export async function openCourseFile(path) {
  const { data, error } = await supabase.storage.from('course-files').createSignedUrl(path, 120);
  if (error) throw new Error(error.message);
  window.open(data.signedUrl, '_blank', 'noopener');
}

// ---------- teacher analytics ----------
export async function teacherAnalytics() {
  const [attempts, assessments] = await Promise.all([
    supabase.from('quiz_attempts').select('score, total, quiz:quizzes(title, course:courses(code))').then(unwrap),
    listTeacherAssessments(),
  ]);
  const avg = (arr) => (arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length) : null);
  const quizMap = {};
  attempts.forEach((a) => { const k = `${a.quiz?.course?.code} · ${a.quiz?.title}`; (quizMap[k] ||= []).push((100 * a.score) / a.total); });
  const quizzes = Object.entries(quizMap).map(([label, v]) => ({ label, value: avg(v), count: v.length }));
  const assess = assessments.map((a) => {
    const graded = a.submissions.filter((s) => s.marks !== null);
    return { label: `${a.course?.code} · ${a.title}`, value: avg(graded.map((s) => (100 * s.marks) / a.total_marks)),
      graded: graded.length, waiting: a.submissions.length - graded.length };
  }).filter((a) => a.value !== null || a.waiting > 0);
  return { quizzes, assess, attempts: attempts.length };
}
