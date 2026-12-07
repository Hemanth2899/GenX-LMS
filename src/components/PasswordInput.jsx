import { useState } from 'react';
import Icon from './Icon';

// Password field with a Show / Hide button.
export default function PasswordInput({ value, onChange, autoComplete, minLength, required = true, placeholder }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="input-icon pw">
      <Icon name="lock" />
      <input type={visible ? 'text' : 'password'} value={value} onChange={onChange} required={required}
        minLength={minLength} autoComplete={autoComplete} placeholder={placeholder} />
      <button type="button" className="eye" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>
        <Icon name={visible ? 'eyeoff' : 'eye'} />
      </button>
    </div>
  );
}
