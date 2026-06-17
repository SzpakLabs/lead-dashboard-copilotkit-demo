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
  return () => {
    window.removeEventListener("storage", callback);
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
    <span className="text-[11px] font-medium text-muted-foreground/70">
      {label}
    </span>
  );
}
