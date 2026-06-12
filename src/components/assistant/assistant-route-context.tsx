"use client";

import { useAgentContext } from "@copilotkit/react-core/v2";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { DemoAssistantSurface } from "@/lib/assistant/demo-presets";

export type AssistantContextValue =
  | string
  | number
  | boolean
  | null
  | AssistantContextValue[]
  | { [key: string]: AssistantContextValue };

export type AssistantPageContext = {
  [key: string]: AssistantContextValue;
};

type AssistantRouteContextProps = {
  activeSection: string;
  pageContext?: AssistantPageContext;
};

export type AssistantVisibleScope = {
  surface: DemoAssistantSurface;
  label: string;
  leadId: string | null;
  leadLabel: string | null;
};

export function AssistantRouteContext({
  activeSection,
  pageContext = {}
}: AssistantRouteContextProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [hash, setHash] = useState("");
  const visibleScope = useMemo(
    () => getAssistantVisibleScope(activeSection, pageContext),
    [activeSection, pageContext]
  );

  useEffect(() => {
    function syncHash() {
      setHash(window.location.hash.replace("#", ""));
    }

    syncHash();
    window.addEventListener("hashchange", syncHash);

    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const value = useMemo(
    () => ({
      activeSection,
      visibleScope,
      route: {
        pathname,
        hash: hash || null,
        searchParams: toSearchParamRecord(searchParams)
      },
      page: pageContext
    }),
    [activeSection, hash, pageContext, pathname, searchParams, visibleScope]
  );

  useAgentContext({
    description:
      "Current LeadOps route, visible page state, filters, selected records, and active route hash.",
    value
  });

  return null;
}

export function getAssistantVisibleScope(
  activeSection: string,
  pageContext: AssistantPageContext = {}
): AssistantVisibleScope {
  const page = asString(pageContext.page);

  if (page === "lead-detail") {
    const lead = asRecord(pageContext.lead);
    const leadId =
      asString(pageContext.selectedLeadId) ?? asString(lead?.id) ?? null;
    const leadLabel =
      asString(lead?.contactName) ?? asString(lead?.title) ?? null;

    return {
      surface: "lead-detail",
      label: leadLabel ? `Lead detail / ${leadLabel}` : "Lead detail",
      leadId,
      leadLabel
    };
  }

  if (page === "calendar" || activeSection === "calendar") {
    return {
      surface: "calendar",
      label: "Calendar",
      leadId: null,
      leadLabel: null
    };
  }

  if (page === "settings" || activeSection === "settings") {
    return {
      surface: "settings",
      label: "Settings",
      leadId: null,
      leadLabel: null
    };
  }

  return {
    surface: "console",
    label: "Console",
    leadId: null,
    leadLabel: null
  };
}

function toSearchParamRecord(searchParams: URLSearchParams) {
  const params: Record<string, string | string[]> = {};

  searchParams.forEach((value, key) => {
    const current = params[key];

    if (!current) {
      params[key] = value;
      return;
    }

    params[key] = Array.isArray(current)
      ? [...current, value]
      : [current, value];
  });

  return params;
}

function asRecord(value: AssistantContextValue | undefined) {
  if (!value || Array.isArray(value) || typeof value !== "object") {
    return null;
  }

  return value as Record<string, AssistantContextValue>;
}

function asString(value: AssistantContextValue | undefined) {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}
