'use client';

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="rounded-full bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 shadow-sm h-12 w-12"
    >
      <Moon className="size-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-slate-400" />
      <Sun className="absolute size-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-slate-300" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
