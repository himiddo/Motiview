import { useState, useEffect } from 'react';

export function useSession() {
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [consentConfirmed, setConsentConfirmed] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('mw_session_id');
    const storedConsent = localStorage.getItem('mw_consent') === 'true';

    if (stored) {
      setSessionId(stored);
      setConsentConfirmed(storedConsent);
      setLoading(false);
      fetch('/api/session', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: stored }),
      }).catch(() => {});
    } else {
      fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_source: 'web' }),
      })
        .then(r => r.json())
        .then(data => {
          localStorage.setItem('mw_session_id', data.session_id);
          setSessionId(data.session_id);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, []);

  function confirmConsent() {
    if (!sessionId) return;
    localStorage.setItem('mw_consent', 'true');
    setConsentConfirmed(true);
    fetch('/api/session', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    }).catch(() => {});
  }

  return { sessionId, loading, consentConfirmed, confirmConsent };
}
