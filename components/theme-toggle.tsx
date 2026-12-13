"use client";

import { Moon, Sun, Sunrise, Sunset, SunMoon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSolarTheme } from "@/components/theme-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const modes = [
  ["auto", SunMoon],
  ["light", Sun],
  ["dark", Moon],
] as const;

export function ThemeToggle() {
  const solar = useSolarTheme();
  const t = useTranslations("Theme");
  if (!solar?.state) return <span className="size-7" />;

  const { state, select } = solar;
  const Icon = state.mode === "auto" ? SunMoon : state.mode === "light" ? Moon : Sun;
  const time = (at?: number) => at == null ? "—" : new Date(at).toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const title = t("label", { mode: t(state.mode) });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={title}
            title={title}
          />
        }
      >
        <Icon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuRadioGroup
          value={state.mode}
          onValueChange={value => {
            if (value === "auto" || value === "light" || value === "dark") select(value);
          }}
        >
          {modes.map(([mode, Glyph]) => (
            <DropdownMenuRadioItem key={mode} value={mode} closeOnClick className="py-2">
              <Glyph />{t(mode)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <div className="space-y-1.5 px-2 py-1.5 text-xs text-muted-foreground">
          <p className="break-all">{state.zone}</p>
          {state.fallback ? <p>{t("fallback")}</p> : (
            <>
              <p>{t("estimate")}</p>
              {state.rise == null && state.set == null ? (
                <p>{t(state.daylight ? "polarDay" : "polarNight")}</p>
              ) : (
                <div className="flex justify-between tabular-nums text-foreground">
                  <span className="inline-flex items-center gap-1"><Sunrise className="size-3.5" />{t("sunrise")} {time(state.rise)}</span>
                  <span className="inline-flex items-center gap-1"><Sunset className="size-3.5" />{t("sunset")} {time(state.set)}</span>
                </div>
              )}
            </>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
