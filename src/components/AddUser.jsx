import { useState } from 'react';
import { DEPARTMENTS, ROLES } from '../constants';
import { adminCreateUser } from '../services/lms';
import Icon from './Icon';
import PasswordInput from './PasswordInput';

const randomPassword = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};

// Form used by Admins (any role) and Teachers (students only) to create accounts.
export default function AddUser({ roles, onCreated }) {
  const empty = { fullName: '', email: '', department: 'CSE', role: roles[0], password: '' };
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setNotice(''); setBusy(true);
    try {
      await adminCreateUser(form);
      setNotice(`${ROLES[form.role]} account created for ${form.fullName} (${form.email.trim().toLowerCase()}). Share the password with them securely.`);
      setForm({ ...empty, role: form.role });
      onCreated?.();
    } catch (err) {
      setError(err.message.includes('admin_create_user') ? 'Run supabase/setup.sql in the Supabase SQL Editor first.' : err.message);
    } finally { setBusy(false); }
  };

  return (
    <form className="card add-user" onSubmit={submit}>
      <h2><Icon name="userplus" /> Add {roles.length === 1 ? ROLES[roles[0]] : 'User'}</h2>
      <div className="row">
        <div><label>Full Name *</label>
          <div className="input-icon"><Icon name="user" /><input required value={form.fullName} onChange={set('fullName')} /></div></div>
        <div><label>Email Address *</label>
          <div className="input-icon"><Icon name="mail" /><input required type="email" value={form.email} onChange={set('email')} /></div></div>
      </div>
      <div className="row">
        <div><label>Department</label>
          <select value={form.department} onChange={set('department')}>
            {Object.entries(DEPARTMENTS).map(([code, name]) => <option key={code} value={code}>{code} — {name}</option>)}
          </select></div>
        {roles.length > 1 && (
          <div><label>Role *</label>
            <select value={form.role} onChange={set('role')}>{roles.map((r) => <option key={r} value={r}>{ROLES[r]}</option>)}</select></div>
        )}
      </div>
      <label>Password * (min 8 characters)</label>
      <div className="row" style={{ alignItems: 'center' }}>
        <PasswordInput value={form.password} onChange={set('password')} minLength={8} autoComplete="new-password" />
        <div style={{ flex: '0 0 auto' }}>
          <button type="button" className="btn secondary" onClick={() => setForm({ ...form, password: randomPassword() })}>
            <Icon name="key" size={16} /> Generate
          </button>
        </div>
      </div>
      {error && <p className="alert">{error}</p>}
      {notice && <p className="notice">{notice}</p>}
      <p><button className="btn" disabled={busy}>{busy ? 'Creating…' : `Create ${ROLES[form.role]} account`}</button></p>
    </form>
  );
}
