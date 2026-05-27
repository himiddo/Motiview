import Navbar from './Navbar';
import ConsentBanner from './ConsentBanner';
import { useSessionContext } from '../context/SessionContext';

export default function Layout(props) {
  const { consentConfirmed, confirmConsent, sessionId } = useSessionContext();
  const showBanner = sessionId && !consentConfirmed;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />
      {showBanner && <ConsentBanner onConfirm={confirmConsent} />}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {props.children}
      </main>
      <footer className="border-t border-slate-200 dark:border-slate-700 mt-16 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
        Motiview &nbsp;·&nbsp; Digital Wellbeing Dashboard
      </footer>
    </div>
  );
}
