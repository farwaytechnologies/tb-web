import { useEffect, useRef, useState } from 'react';
import { request } from '../request';

const API = import.meta.env.VITE_API_URL;

export default function useLoginReadiness() {
  const [status, setStatus] = useState('checking');
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);
  const readyAt = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 60000);
    let active = true;
    async function check() {
      try {
        // The API root can respond before MongoDB has connected.
        const response = await request(`${API}/api/about/stats`, {
          signal: controller.signal, cache: 'no-store', credentials: 'omit',
        }, { inlineStatus: true, retryDelays: [2000, 5000, 10000, 15000, 12000] });
        if (!response.ok || !Number.isFinite((await response.json())?.totalCourses))
          throw new Error('Service unavailable');
        if (active) {
          readyAt.current = Date.now();
          setStatus('ready');
        }
      } catch {
        if (active) setStatus('failed');
      } finally {
        clearTimeout(deadline);
      }
    }
    check();
    return () => {
      active = false;
      clearTimeout(deadline);
      controller.abort();
    };
  }, [attempt]);

  function retry() {
    setStatus('checking');
    setAttempt(n => n + 1);
  }

  function begin() {
    if (submitting.current || status !== 'ready') return false;
    // Recheck a long-idle tab on demand, without a background keep-alive.
    if (Date.now() - readyAt.current >= 10 * 60 * 1000) {
      retry();
      return false;
    }
    submitting.current = true;
    setLoading(true);
    return true;
  }

  function finish() {
    submitting.current = false;
    setLoading(false);
  }

  const notice = status === 'ready' ? null : (
    <div role="status" className="login-readiness" style={{ textAlign: 'center', fontSize: '0.9rem', lineHeight: 1.5 }}>
      {status === 'checking' ? 'Connecting to TechBorg Learn… You can fill in your details while the server starts.' : (
        <>
          Couldn’t connect. Your details haven’t been sent.{' '}
          <button type="button" onClick={retry} style={{ color: 'inherit', background: 'none', border: 0, textDecoration: 'underline', cursor: 'pointer' }}>
            Retry connection
          </button>
        </>
      )}
    </div>
  );
  return { notice, begin, finish, loading, disabled: loading || status !== 'ready' };
}
