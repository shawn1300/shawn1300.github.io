"use client";

import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { watchSolarTheme, type SolarTheme, type ThemeMode } from "@/lib/solar-theme";

const SolarContext = createContext<{
  state: SolarTheme | null;
  select: (mode: ThemeMode) => void;
} | null>(null);

export const useSolarTheme = () => useContext(SolarContext);

function SolarController({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useTheme();
  const [state, setState] = useState<SolarTheme | null>(null);
  const controller = useRef<ReturnType<typeof watchSolarTheme> | null>(null);

  useLayoutEffect(() => {
    const watcher = watchSolarTheme(setState);
    controller.current = watcher;
    return () => watcher.stop();
  }, []);

  useLayoutEffect(() => {
    if (state && theme !== state.theme) setTheme(state.theme);
  }, [state, theme, setTheme]);

  return (
    <SolarContext.Provider value={{ state, select: mode => controller.current?.select(mode) }}>
      {children}
    </SolarContext.Provider>
  );
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="shawn.theme.resolved">
      <SolarController>{children}</SolarController>
    </NextThemesProvider>
  );
}
