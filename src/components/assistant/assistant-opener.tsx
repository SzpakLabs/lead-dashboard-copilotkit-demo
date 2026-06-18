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
    <section className="space-y-3 rounded-xl border border-border/60 bg-background/70 p-3">
      <div className="space-y-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
          Working with: {scopeLabel}
        </p>
        <p className="text-sm text-foreground">{subtitle}</p>
        {presetOnly ? (
          <p className="text-xs text-muted-foreground">
            {demoAssistantIntroCopy}
          </p>
        ) : null}
      </div>

      {pendingTitle ? (
        <div className="space-y-2 rounded-xl border border-border/60 bg-background/85 p-3">
          <div className="flex justify-end">
            <div className="max-w-[88%] rounded-2xl bg-foreground px-3 py-2 text-sm text-background">
              {pendingTitle}
            </div>
          </div>
          <div className="rounded-2xl border border-border/60 bg-muted/45 px-3 py-2 text-sm text-muted-foreground">
            {isLoading
              ? "Assistant is preparing a response..."
              : "Waiting for the assistant response..."}
          </div>
        </div>
      ) : null}

      {featuredPreset ? (
        <div className="rounded-xl border border-border/60 bg-background/80 p-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Featured prompt
          </p>
          <button
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-foreground/30 disabled:pointer-events-none disabled:opacity-50"
            disabled={hasPending || isLoading}
            onClick={() => onPresetClickAction(featuredPreset.message)}
            type="button"
          >
            <Sparkles className="size-4" />
            {featuredPending ? (
              <span className="inline-flex items-center gap-1.5">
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
        <div className="space-y-3">
          {groupedSuggestions.map(([group, groupSuggestions]) => (
            <div key={group} className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                {group}
              </p>
              <div className="flex flex-wrap gap-2">
                {groupSuggestions.map((suggestion) => (
                  <button
                    className="rounded-full border border-border/70 bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 disabled:pointer-events-none disabled:opacity-50"
                    disabled={hasPending || isLoading}
                    key={suggestion.id}
                    onClick={() => onPresetClickAction(suggestion.message)}
                    type="button"
                  >
                    {pendingMessage === suggestion.message ? (
                      <span className="inline-flex items-center gap-1.5">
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
