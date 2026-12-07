import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../constants';
import { listProfiles, setUserRole } from '../../services/lms';
import AddUser from '../../components/AddUser';
import { Badge, Status, useAsync } from '../../components/ui';

export default function Users() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(listProfiles, []);
  const [filter, setFilter] = useState('all');
  const [actionError, setActionError] = useState('');
  const [open, setOpen] = useState(false);

  const changeRole = async (person, role) => {
    if (!window.confirm(`Change ${person.full_name} to ${ROLES[role]}?`)) return;
    setActionError('');
    try {
      const updated = await setUserRole(person.id, role);
      if (!updated.length) throw new Error('Role was not changed (permission denied).');
      await reload();
    } catch (e) { setActionError(e.message); }
  };

  const rows = (data || []).filter((p) => filter === 'all' || p.role === filter);
  return (
    <>
      <p><button className="btn" onClick={() => setOpen(!open)}>{open ? '✖ Close' : '➕ Add student or teacher'}</button></p>
      {open && <div style={{ marginBottom: '1.2rem', maxWidth: 680 }}><AddUser roles={['teacher', 'student']} onCreated={reload} /></div>}
      {actionError && <p className="alert">{actionError}</p>}
      <div className="tabs">
        {['all', 'student', 'teacher', 'admin'].map((r) => (
          <button key={r} className={filter === r ? 'on' : ''} onClick={() => setFilter(r)}>{r === 'all' ? 'All' : ROLES[r]}</button>
        ))}
      </div>
      <Status loading={loading} error={error}>
        <div className="table-wrap"><table>
          <thead><tr><th>Full Name</th><th>Email Address</th><th>Department</th><th>Password</th><th>Joined</th><th>Role</th></tr></thead>
          <tbody>{rows.map((p) => (
            <tr key={p.id}>
              <td>{p.full_name}</td><td>{p.email}</td><td>{p.department ? <Badge tone="blue">{p.department}</Badge> : '—'}</td>
              <td title="Passwords are saved as a secure hash and can never be viewed">🔒 ••••••••</td>
              <td>{new Date(p.created_at).toLocaleDateString()}</td>
              <td>
                <select value={p.role} disabled={p.id === user.id} title={p.id === user.id ? 'You cannot change your own role' : ''}
                  onChange={(e) => changeRole(p, e.target.value)}>
                  {Object.entries(ROLES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </td>
            </tr>))}</tbody></table></div>
      </Status>
    </>
  );
}
