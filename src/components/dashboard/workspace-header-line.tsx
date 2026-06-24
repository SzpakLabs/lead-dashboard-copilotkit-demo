"use client";

import { useWorkspacePreferences } from "@/lib/settings/use-workspace-preferences";
import { workspaceDefaults } from "@/lib/settings/workspace-preferences";

export function WorkspaceHeaderLine() {
  const prefs = useWorkspacePreferences();

  const isDefault =
    prefs.workspaceName === workspaceDefaults.workspaceName &&
    prefs.demoModeLabel === workspaceDefaults.demoModeLabel;

  if (isDefault) return null;

  return (
    <p className="ops-workspace-header-line">
      {prefs.workspaceName}
      <span className="ops-workspace-header-sep">&middot;</span>
      {prefs.demoModeLabel}
    </p>
  );
}
