// Study assistant that answers from the student's OWN data (quiz scores, deadlines, courses).
// It is rule-based: it needs no API key and nothing leaves the database.
import { listMyEnrolledCourses, listStudentAssessments, listStudentQuizzes } from './lms';

export async function loadContext() {
  const [courses, quizzes, assessments] = await Promise.all([listMyEnrolledCourses(), listStudentQuizzes(), listStudentAssessments()]);
  const attempts = quizzes.filter((q) => q.attempt).map((q) => ({
    title: q.title, course: q.course?.title, pct: Math.round((100 * q.attempt.score) / q.attempt.total) }));
  return {
    courses, attempts, assessments,
    weak: attempts.filter((a) => a.pct < 70).sort((a, b) => a.pct - b.pct),
    pendingQuizzes: quizzes.filter((q) => !q.attempt && q.status === 'published'),
    pendingAssess: assessments.filter((a) => !a.submission).sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999')),
    avg: attempts.length ? Math.round(attempts.reduce((s, a) => s + a.pct, 0) / attempts.length) : null,
  };
}

export function buildPlan(ctx, days = 5) {
  const tasks = [
    ...ctx.weak.map((w) => `Revise "${w.title}" (${w.course}) - you scored ${w.pct}%`),
    ...ctx.pendingAssess.map((a) => `Work on assessment "${a.title}"${a.due_date ? ` (due ${a.due_date})` : ''}`),
    ...ctx.pendingQuizzes.map((q) => `Prepare for quiz "${q.title}" (${q.course?.title})`),
  ];
  if (!tasks.length) tasks.push(...ctx.courses.map((c) => `Read ahead in "${c.title}"`));
  const plan = Array.from({ length: days }, (_, i) => ({
    day: new Date(Date.now() + i * 864e5).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }), tasks: [] }));
  tasks.forEach((t, i) => plan[i % days].tasks.push(t));
  plan.forEach((d) => { if (!d.tasks.length) d.tasks.push('Light revision and rest'); });
  return plan;
}

const list = (items, fn) => items.map((x, i) => `${i + 1}. ${fn(x)}`).join('\n');

export function reply(message, ctx) {
  const m = message.toLowerCase();
  const has = (...w) => w.some((x) => m.includes(x));
  if (has('plan', 'schedule', 'timetable'))
    return 'Here is a 3-day plan:\n' + buildPlan(ctx, 3).map((d) => `${d.day}: ${d.tasks.join('; ')}`).join('\n');
  if (has('weak', 'improve', 'struggl', 'low'))
    return ctx.weak.length ? `Topics to improve (below 70%):\n${list(ctx.weak, (w) => `${w.title} - ${w.pct}%`)}`
      : 'No weak topics found. All your quiz scores are 70% or higher (or you have not taken a quiz yet).';
  if (has('due', 'deadline', 'assessment', 'assignment'))
    return ctx.pendingAssess.length ? `Pending assessments:\n${list(ctx.pendingAssess, (a) => `${a.title} (${a.course?.code})${a.due_date ? ` - due ${a.due_date}` : ''}`)}`
      : 'You have no pending assessments.';
  if (has('quiz', 'exam', 'test'))
    return ctx.pendingQuizzes.length ? `Quizzes waiting for you:\n${list(ctx.pendingQuizzes, (q) => `${q.title} (${q.course?.title})`)}\nTip: review your notes first, then take it when you feel ready.`
      : 'No quizzes are waiting for you right now.';
  if (has('how am i', 'progress', 'score', 'grade', 'average', 'doing'))
    return ctx.avg === null ? 'You have not completed any quiz yet, so there is no average to show.'
      : `Your quiz average is ${ctx.avg}% across ${ctx.attempts.length} quiz(zes).${ctx.weak.length ? ` Focus on "${ctx.weak[0].title}" first.` : ' Keep it up!'}`;
  if (has('course'))
    return ctx.courses.length ? `You are enrolled in:\n${list(ctx.courses, (c) => `${c.title} (${c.code})`)}` : 'You have not enrolled in any course yet. Open the Semester Catalog to join one.';
  return 'I can help with: your weak topics, what is due, upcoming quizzes, a study plan, or how you are doing. What would you like to know?';
}
