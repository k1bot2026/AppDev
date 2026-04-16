import { useContext } from 'react';
import { ThemeContext } from '@/components/shared/ThemeProvider';

export const useTheme = () => useContext(ThemeContext);
