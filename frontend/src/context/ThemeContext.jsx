import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const THEMES = [
  {
    id: 'original',
    name: 'Original Blue',
    description: 'Deep indigo & cyber blue dark mode',
    previewGradient: 'linear-gradient(135deg, #6366f1, #0a1023)',
    color: '#6366f1',
    isDark: true,
  },
  {
    id: 'light',
    name: 'Clean Light',
    description: 'Crisp, high-contrast bright mode',
    previewGradient: 'linear-gradient(135deg, #ffffff, #e0e7ff)',
    color: '#4f46e5',
    isDark: false,
  },
  {
    id: 'dark',
    name: 'OLED Obsidian',
    description: 'Pitch black with sleek violet highlights',
    previewGradient: 'linear-gradient(135deg, #a855f7, #000000)',
    color: '#a855f7',
    isDark: true,
  },
  {
    id: 'modern',
    name: 'Modern Glass',
    description: 'Deep royal purple glassmorphism',
    previewGradient: 'linear-gradient(135deg, #9333ea, #0f0728)',
    color: '#c084fc',
    isDark: true,
  },
  {
    id: 'neon',
    name: 'Cyberpunk Neon',
    description: 'Electric cyan, magenta & neon laser glow',
    previewGradient: 'linear-gradient(135deg, #00f0ff, #f43f5e)',
    color: '#00f0ff',
    isDark: true,
  },
  {
    id: 'pastel',
    name: 'Dreamy Pastel',
    description: 'Soft lavender, mint & blush pink aesthetic',
    previewGradient: 'linear-gradient(135deg, #f472b6, #fbf7f5)',
    color: '#f472b6',
    isDark: false,
  },
];

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('mindforge_theme') || 'original';
  });

  const setTheme = (newTheme) => {
    setThemeState(newTheme);
    localStorage.setItem('mindforge_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const currentThemeObj = THEMES.find((t) => t.id === theme) || THEMES[0];

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES, currentThemeObj }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
