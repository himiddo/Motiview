import { createContext, useContext, useState, useEffect } from 'react';

const DarkCtx = createContext({ darkMode: false, toggleDarkMode: () => {} });

export function DarkModeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('mw_dark') === 'true';
    setDarkMode(saved);
    document.documentElement.classList.toggle('dark', saved);
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('mw_dark', String(next));
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  return (
    <DarkCtx.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </DarkCtx.Provider>
  );
}

export const useDarkMode = () => useContext(DarkCtx);
