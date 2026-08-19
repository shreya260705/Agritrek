import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // Initialize theme from localStorage or default to system
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('agri_trek_theme');
    return savedTheme || 'system';
  });

  // Track actual dark mode state for UI updates
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (currentTheme) => {
      root.classList.remove('light', 'dark');
      
      let isDarkMode = false;
      if (currentTheme === 'system') {
        isDarkMode = mediaQuery.matches;
      } else {
        isDarkMode = currentTheme === 'dark';
      }

      if (isDarkMode) {
        root.classList.add('dark');
      } else {
        root.classList.add('light'); // Explicitly add light for clarity if needed, though Tailwind mostly uses .dark
      }
      
      setIsDark(isDarkMode);
      localStorage.setItem('agri_trek_theme', currentTheme);
    };

    applyTheme(theme);

    // Listen for system theme changes if set to 'system'
    const listener = (e) => {
      if (theme === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'system';
      return 'light';
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
