"use client";

import { useWorkspacePreferences } from "@/lib/settings/use-workspace-preferences";

const businessTypeLabels = {
  "software-services": "Software services",
  "laptop-repair": "Laptop repair",
  "beauty-studio": "Beauty studio",
  "general-service": "General service"
} as const;

export function WorkspaceHeaderLine() {
  const prefs = useWorkspacePreferences();
  const details = [
    prefs.workspaceName,
    businessTypeLabels[prefs.businessType],
    `Week starts ${capitalize(prefs.calendarWeekStartsOn)}`,
    prefs.timezone,
    prefs.currency,
    prefs.demoModeLabel
  ];

  return (
    <p className="ops-workspace-header-line">
      {details.map((detail, index) => (
        <span key={`${detail}-${index}`}>
          {index > 0 ? (
            <span className="ops-workspace-header-sep">&middot;</span>
          ) : null}
          {detail}
        </span>
      ))}
    </p>
  );
}

function capitalize(value: string) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}
