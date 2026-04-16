import { createContext, type PropsWithChildren } from 'react';
import { theme, type Theme } from '@/constants';

export const ThemeContext = createContext<Theme>(theme);

export function ThemeProvider({ children }: PropsWithChildren) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}
