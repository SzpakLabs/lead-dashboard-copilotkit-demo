"use client";

import { Loader2, Sparkles } from "lucide-react";
import {
  demoAssistantIntroCopy,
  type DemoPresetSuggestion
} from "@/lib/assistant/demo-presets";

export function AssistantOpener({
  featuredPreset,
  isLoading,
  pendingMessage,
  pendingTitle,
  presetOnly,
  scopeLabel,
  subtitle,
  suggestions,
  onPresetClickAction
}: {
  featuredPreset: DemoPresetSuggestion | null;
  isLoading: boolean;
  pendingMessage: string | null;
  pendingTitle: string | null;
  presetOnly: boolean;
  scopeLabel: string;
  subtitle: string;
  suggestions: DemoPresetSuggestion[];
  onPresetClickAction: (message: string) => void;
}) {
  const groupedSuggestions = groupSuggestions(suggestions);
  const hasPending = pendingMessage !== null;
  const featuredPending = featuredPreset?.message === pendingMessage;

  return (
    <section className="ops-assistant-opener">
      <div className="ops-assistant-opener-header">
        <p className="ops-assistant-opener-scope">Working with: {scopeLabel}</p>
        <p className="ops-assistant-opener-subtitle">{subtitle}</p>
        {presetOnly ? (
          <p className="ops-assistant-opener-note">{demoAssistantIntroCopy}</p>
        ) : null}
      </div>

      {pendingTitle ? (
        <div className="ops-assistant-opener-pending">
          <div className="ops-assistant-opener-pending-msg">{pendingTitle}</div>
          <div className="ops-assistant-opener-pending-status">
            {isLoading
              ? "Assistant is preparing a response..."
              : "Waiting for the assistant response..."}
          </div>
        </div>
      ) : null}

      {featuredPreset ? (
        <div className="ops-assistant-opener-featured">
          <p className="ops-assistant-opener-group-label">Featured prompt</p>
          <button
            className="ops-assistant-opener-featured-btn"
            disabled={hasPending || isLoading}
            onClick={() => onPresetClickAction(featuredPreset.message)}
            type="button"
          >
            <Sparkles className="size-4" />
            {featuredPending ? (
              <span className="ops-assistant-opener-loading">
                <Loader2 className="size-3 animate-spin" />
                {featuredPreset.title}
              </span>
            ) : (
              featuredPreset.title
            )}
          </button>
        </div>
      ) : null}

      {groupedSuggestions.length > 0 ? (
        <div className="ops-assistant-opener-groups">
          {groupedSuggestions.map(([group, groupSuggestions]) => (
            <div key={group} className="ops-assistant-opener-group">
              <p className="ops-assistant-opener-group-label">{group}</p>
              <div className="ops-assistant-opener-chips">
                {groupSuggestions.map((suggestion) => (
                  <button
                    className="ops-assistant-opener-chip"
                    disabled={hasPending || isLoading}
                    key={suggestion.id}
                    onClick={() => onPresetClickAction(suggestion.message)}
                    type="button"
                  >
                    {pendingMessage === suggestion.message ? (
                      <span className="ops-assistant-opener-loading">
                        <Loader2 className="size-3 animate-spin" />
                        {suggestion.title}
                      </span>
                    ) : (
                      suggestion.title
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function groupSuggestions(suggestions: DemoPresetSuggestion[]) {
  const grouped = new Map<string, DemoPresetSuggestion[]>();

  for (const suggestion of suggestions) {
    const groupSuggestions = grouped.get(suggestion.group) ?? [];
    groupSuggestions.push(suggestion);
    grouped.set(suggestion.group, groupSuggestions);
  }

  return Array.from(grouped.entries());
}
