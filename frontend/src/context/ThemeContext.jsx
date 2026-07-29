import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // theme can be 'light', 'dark', or 'sepia'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('kahaani_theme') || 'light';
  });

  const [fontSize, setFontSize] = useState(() => {
    return localStorage.getItem('kahaani_fontsize') || 'medium'; // 'small', 'medium', 'large'
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark', 'sepia');

    if (theme === 'dark') {
      root.classList.add('dark');
      document.body.style.backgroundColor = '#1E1815';
      document.body.style.color = '#F3EBE1';
    } else if (theme === 'sepia') {
      root.classList.add('sepia');
      document.body.style.backgroundColor = '#F4ECD8';
      document.body.style.color = '#433422';
    } else {
      root.classList.add('light');
      document.body.style.backgroundColor = '#FAF6F0';
      document.body.style.color = '#2C221E';
    }

    localStorage.setItem('kahaani_theme', theme);
  }, [theme]);

  const changeTheme = (newTheme) => {
    setTheme(newTheme);
  };

  const changeFontSize = (size) => {
    setFontSize(size);
    localStorage.setItem('kahaani_fontsize', size);
  };

  return (
    <ThemeContext.Provider value={{ theme, changeTheme, fontSize, changeFontSize }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
