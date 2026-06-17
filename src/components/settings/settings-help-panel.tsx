import Link from "next/link";
import { Lightbulb } from "lucide-react";

const faqCards = [
  {
    answer: [
      "Open the console and paste a lead note or chat snippet",
      "Review the extracted draft with budget, urgency, and source",
      "Confirm the next step and see follow-ups on the calendar",
      "Explore the lead view to see how data flows end-to-end"
    ],
    title: "What is the fastest demo story?"
  },
  {
    answer: [
      "Core workflow — intake, review, status, follow-ups, calendar views",
      "Database-backed lead data and source labels",
      "Assistant — optional, preset-guarded, human-in-the-loop",
      "External integrations (Telegram, telephony, billing) — deferred"
    ],
    title: "What is real today?"
  },
  {
    answer: [
      "Every inbound request becomes reviewable work before trusted data",
      "The operator controls status changes and follow-up decisions",
      "Assistant suggestions go through preview/apply, not auto-execute"
    ],
    title: "Why does human review matter here?"
  },
  {
    answer: [
      "Avoids losing context across chats, notes, and memory",
      "Clearer prioritization by source, urgency, budget, and next step",
      "Pipeline visibility without spreadsheet sprawl"
    ],
    title: "Why would a business care?"
  }
] as const;

export function SettingsHelpPanel({
  assistantEnabled
}: {
  assistantEnabled: boolean;
}) {
  return (
    <div className="settings-editor-stack">
      <div className="settings-callout settings-copy-block">
        <strong>Lead operations for small service teams</strong>
        <p>
          Turn scattered inbound requests into structured, reviewable lead
          work. This demo shows faster review, clearer follow-up ownership,
          and better pipeline visibility — all under human control.
        </p>
        <p>
          A manual, source-labeled intake creates a draft lead. The operator
          reviews extracted details, confirms the next step, and manages
          follow-ups from the console, lead view, and calendar.
        </p>
      </div>

      <div className="border-t border-border/40 pt-4">
        <div className="settings-demo-strip">
          <p className="settings-demo-strip-heading">
            <Lightbulb className="size-4" />
            <strong>How to demo this</strong>
          </p>
          <ol className="settings-demo-strip-list">
            <li>
              Open the <Link href="/">Console</Link> and paste a lead note or
              chat snippet to create a draft
            </li>
            <li>
              Review the extracted fields — budget, urgency, source, and
              service type
            </li>
            <li>
              Check follow-ups on the <Link href="/calendar">Calendar</Link>{" "}
              to see workload distribution
            </li>
            <li>
              Visit <Link href="/settings">Settings</Link> to explore
              workspace context and preferences
            </li>
            <li>
              Optionally try the assistant presets for reports and
              forecast summaries
            </li>
          </ol>
        </div>
      </div>

      <div className="border-t border-border/40 pt-4 settings-faq-grid">
        {faqCards.map((card) => (
          <article className="settings-faq-card" key={card.title}>
            <strong>{card.title}</strong>
            <ul className="settings-bullet-list">
              {card.answer.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
        <article className="settings-faq-card">
          <strong>Where does the assistant fit?</strong>
          {assistantEnabled ? (
            <ul className="settings-bullet-list">
              <li>
                Optional layer for reports, forecasts, and preview-first
                actions
              </li>
              <li>Entry points available on Console, Calendar, and Settings</li>
              <li>Preset-only mode enforced server-side in public demo</li>
            </ul>
          ) : (
            <ul className="settings-bullet-list">
              <li>Core demo does not depend on the assistant</li>
              <li>Presented as optional and currently disabled</li>
            </ul>
          )}
        </article>
        <article className="settings-faq-card">
          <strong>What is deferred?</strong>
          <ul className="settings-bullet-list">
            <li>Real Telegram integration</li>
            <li>Website chat widget</li>
            <li>Telephony and SMS</li>
            <li>Production authentication</li>
            <li>Billing and multi-tenant admin</li>
          </ul>
        </article>
      </div>
    </div>
  );
}
