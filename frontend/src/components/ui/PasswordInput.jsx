/**
 * PasswordInput.jsx - Password field with a show / hide toggle.
 */
import { useState } from 'react';
import { TbEye, TbEyeOff } from 'react-icons/tb';
import { inputClass } from './FormField.jsx';

export default function PasswordInput({ className = '', ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? 'text' : 'password'} className={`${inputClass} pr-10 ${className}`} />
      <button
        type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-sm text-subtle hover:text-fg"
      >
        {show ? <TbEyeOff size={17} /> : <TbEye size={17} />}
      </button>
    </div>
  );
}
