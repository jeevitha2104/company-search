import { useEffect, useState } from 'react';

export function CopyButton({ text, label, about, className }) {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 2000);
    return () => clearTimeout(timer);
  }, [message]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied');
    } catch {
      setMessage('Couldn’t copy');
    }
  };
  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{message || label}</span>
      <span className="visually-hidden"> {about}</span>
    </button>
  );
}
