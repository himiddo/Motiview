import { useRef, useEffect } from 'react';

export function useUsability(sessionId) {
  const sid = useRef(sessionId);
  useEffect(() => { sid.current = sessionId; }, [sessionId]);

  function trackEvent(name) {
    if (!sid.current) return;
    fetch('/api/usability', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: sid.current,
        task_name: name,
        completed: true,
        interaction_count: 1,
      }),
    }).catch(() => {});
  }

  function startTask(name) {
    const began = Date.now();
    return (ok = true) => {
      const elapsed = Math.round((Date.now() - began) / 1000);
      if (!sid.current) return;
      fetch('/api/usability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sid.current,
          task_name: name,
          completion_time_seconds: elapsed,
          completed: ok,
        }),
      }).catch(() => {});
    };
  }

  return { trackEvent, startTask };
}
