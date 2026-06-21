import { useEffect, useState } from 'react';

export function ToastHost() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    const handler = (event: Event) => {
      setMessage((event as CustomEvent).detail.message);
      window.setTimeout(() => setMessage(''), 3500);
    };
    window.addEventListener('ims:toast', handler);
    return () => window.removeEventListener('ims:toast', handler);
  }, []);
  if (!message) return null;
  return <div className="fixed right-4 top-4 z-50 rounded-md border border-border bg-white px-4 py-3 text-sm shadow-lg dark:bg-zinc-900">{message}</div>;
}
