import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isConfigured } from '../lib/supabase';
import { DEPARTMENTS, ROLES } from '../constants';
import PasswordInput from '../components/PasswordInput';
import Art from '../components/Art';

const HERO = {
  student: ['Learn smarter.', 'Join courses, take quizzes and track your results.'],
  teacher: ['Teach better.', 'Create courses and quizzes, and see how your students do.'],
  admin: ['Manage with confidence.', 'Add students and teachers and keep everything running.'],
};

export default function Auth() {
  const { user, signIn, signUp } = useAuth();
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '', department: 'CSE' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setNotice(''); setBusy(true);
    try {
      if (mode === 'login') {
        await signIn(form.email, form.password, role);
      } else {
        if (form.password.length < 8) throw new Error('Password must be at least 8 characters.');
        if (form.password !== form.confirm) throw new Error('Passwords do not match.');
        const { needsConfirmation } = await signUp(form);
        if (needsConfirmation) {
          setNotice('Account created. Check your email to confirm it, then log in.');
          setMode('login');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <section className={`auth-hero r-${mode === 'login' ? role : 'student'}`}>
        <div className="brand" style={{ position: 'relative' }}><b style={{ background: '#fff', color: '#6366f1' }}>G</b> GenX LMS</div>
        <h1>{HERO[mode === 'login' ? role : 'student'][0]}</h1>
        <p>{HERO[mode === 'login' ? role : 'student'][1]}</p>
        <ul><li>📚 Courses for every department and semester</li><li>📝 Quizzes that are scored instantly</li><li>🔒 Passwords stored securely, never in plain text</li></ul>
        <Art role={mode === 'login' ? role : 'student'} />
      </section>
      <section className="auth-form">
        <div className="card">
          <h1>{mode === 'login' ? 'Welcome back 👋' : 'Create student account'}</h1>
          {!isConfigured && <p className="alert">Supabase is not configured. Copy .env.example to .env and add your keys.</p>}
          {mode === 'login' && (
            <div className="tabs">
              {Object.entries(ROLES).map(([key, label]) => (
                <button key={key} type="button" className={role === key ? 'on' : ''} onClick={() => setRole(key)}>
                  {key === 'student' ? '🎓' : key === 'teacher' ? '👩‍🏫' : '🛡️'} {label}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={submit}>
            {mode === 'register' && (
              <>
                <label>Full Name *</label>
                <input required value={form.fullName} onChange={set('fullName')} />
                <label>Department *</label>
                <select value={form.department} onChange={set('department')}>
                  {Object.entries(DEPARTMENTS).map(([code, name]) => <option key={code} value={code}>{code} — {name}</option>)}
                </select>
              </>
            )}
            <label>Email Address *</label>
            <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" />
            <label>Password *</label>
            <PasswordInput value={form.password} onChange={set('password')} minLength={mode === 'register' ? 8 : undefined}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            {mode === 'register' && (
              <>
                <label>Confirm Password *</label>
                <PasswordInput value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
              </>
            )}
            {error && <p className="alert">{error}</p>}
            {notice && <p className="notice">{notice}</p>}
            <p><button className="btn" disabled={busy || !isConfigured} style={{ width: '100%' }}>
              {busy ? 'Please wait…' : mode === 'login' ? `Log in as ${ROLES[role]}` : 'Create account'}
            </button></p>
          </form>
          <p className="muted" style={{ textAlign: 'center' }}>
            {mode === 'login' ? 'New student?' : 'Already registered?'}{' '}
            <a href="#/login" onClick={(e) => { e.preventDefault(); setError(''); setNotice(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </a>
          </p>
          {mode === 'login' && <p className="muted" style={{ fontSize: '.8rem' }}>Teacher and Admin accounts are added by an administrator.</p>}
        </div>
      </section>
    </div>
  );
}
