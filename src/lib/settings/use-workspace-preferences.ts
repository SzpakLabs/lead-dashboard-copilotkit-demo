"use client";

import { useSyncExternalStore, useEffect } from "react";
import {
  readWorkspacePreferences,
  serializeWorkspacePreferencesCookie,
  workspaceDefaults,
  workspacePreferencesCookieName,
  workspacePreferencesStorageKey,
  type WorkspacePreferences
} from "@/lib/settings/workspace-preferences";

const defaultSnapshot = JSON.stringify(workspaceDefaults);

function subscribe(callback: () => void) {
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

function getSnapshot() {
  return (
    window.localStorage.getItem(workspacePreferencesStorageKey) ??
    defaultSnapshot
  );
}

function getServerSnapshot() {
  return defaultSnapshot;
}

export function useWorkspacePreferences(): WorkspacePreferences {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  return readWorkspacePreferences(snapshot);
}

const businessTypeAccents: Record<
  WorkspacePreferences["businessType"],
  string
> = {
  "software-services": "174 72% 56%",
  "laptop-repair": "210 70% 56%",
  "beauty-studio": "330 65% 60%",
  "general-service": "240 60% 58%"
};

export function WorkspaceEffects() {
  const prefs = useWorkspacePreferences();

  useEffect(() => {
    document.title = `${prefs.workspaceName} — Lead Dashboard`;
  }, [prefs.workspaceName]);

  useEffect(() => {
    const accent = businessTypeAccents[prefs.businessType];
    document.documentElement.style.setProperty("--ops-accent", accent);
  }, [prefs.businessType]);

  useEffect(() => {
    document.cookie = `${workspacePreferencesCookieName}=${serializeWorkspacePreferencesCookie(
      prefs
    )}; Max-Age=31536000; Path=/; SameSite=Lax`;
  }, [prefs]);

  return null;
}
