"use client";

import { useSyncExternalStore } from "react";
import {
  readWorkspacePreferences,
  workspacePreferencesStorageKey,
  workspaceDefaults
} from "@/lib/settings/workspace-preferences";

function getDemoContextSnapshot(): string | null {
  const raw = localStorage.getItem(workspacePreferencesStorageKey);
  const prefs = readWorkspacePreferences(raw);

  if (
    prefs.workspaceName === workspaceDefaults.workspaceName &&
    prefs.demoModeLabel === workspaceDefaults.demoModeLabel
  ) {
    return null;
  }

  return `${prefs.workspaceName} · ${prefs.demoModeLabel}`;
}

function getDemoContextServerSnapshot(): string | null {
  return null;
}

function subscribeToDemoContext(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("leadops-workspace-preferences-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(
      "leadops-workspace-preferences-change",
      callback
    );
  };
}

export function GlobalDemoContextLabel() {
  const label = useSyncExternalStore(
    subscribeToDemoContext,
    getDemoContextSnapshot,
    getDemoContextServerSnapshot
  );

  if (!label) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
      {label}
    </span>
  );
}
