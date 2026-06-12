"use client";

import { Sparkles } from "lucide-react";
import {
  demoAssistantInputCopy,
  demoAssistantIntroCopy,
  type DemoPresetSuggestion
} from "@/lib/assistant/demo-presets";

export function AssistantOpener({
  featuredPreset,
  inputNote,
  presetOnly,
  scopeLabel,
  subtitle,
  suggestions,
  onPresetClick
}: {
  featuredPreset: DemoPresetSuggestion | null;
  inputNote?: string;
  presetOnly: boolean;
  scopeLabel: string;
  subtitle: string;
  suggestions: DemoPresetSuggestion[];
  onPresetClick: (message: string) => void;
}) {
  const groupedSuggestions = groupSuggestions(suggestions);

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

      {featuredPreset ? (
        <div className="rounded-xl border border-border/60 bg-background/80 p-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Featured prompt
          </p>
          <button
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background px-3 py-2 text-sm font-medium text-foreground transition hover:border-foreground/30"
            onClick={() => onPresetClick(featuredPreset.message)}
            type="button"
          >
            <Sparkles className="size-4" />
            {featuredPreset.title}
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
                    className="rounded-full border border-border/70 bg-background px-3 py-2 text-xs font-medium text-foreground transition hover:border-foreground/30"
                    key={suggestion.id}
                    onClick={() => onPresetClick(suggestion.message)}
                    type="button"
                  >
                    {suggestion.title}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {presetOnly ? (
        <p className="text-xs text-muted-foreground">
          {inputNote ?? demoAssistantInputCopy}
        </p>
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
