"use client";

import { useEffect, useState } from "react";
import {
  readWorkspacePreferences,
  workspacePreferencesStorageKey,
  workspaceDefaults
} from "@/lib/settings/workspace-preferences";

export function GlobalDemoContextLabel() {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(workspacePreferencesStorageKey);
    const prefs = readWorkspacePreferences(raw);

    if (
      prefs.workspaceName === workspaceDefaults.workspaceName &&
      prefs.demoModeLabel === workspaceDefaults.demoModeLabel
    ) {
      setLabel(null);
      return;
    }

    setLabel(`${prefs.workspaceName} · ${prefs.demoModeLabel}`);
  }, []);

  if (!label) return null;

  return (
    <span className="text-[11px] font-medium text-muted-foreground/70">
      {label}
    </span>
  );
}
