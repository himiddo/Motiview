import '../styles/globals.css';
import { SessionContext } from '../context/SessionContext';
import { DarkModeProvider } from '../context/DarkModeContext';
import { useSession } from '../hooks/useSession';

export default function App({ Component, pageProps }) {
  const session = useSession();

  return (
    <DarkModeProvider>
      <SessionContext.Provider value={session}>
        <Component {...pageProps} />
      </SessionContext.Provider>
    </DarkModeProvider>
  );
}
