import {
  getAssistantPublicMetadata,
  isUpworkSafeMode
} from "@/lib/assistant/config";

const changelogItems = [
  "Phase 4 turns /settings into a single workspace hub with browser-local demo preferences, sources, help, and about sections.",
  "The app now frames source labels and assistant behavior more honestly for portfolio reviewers.",
  "Release metadata and portfolio links are visible in-product instead of living only in repo docs."
] as const;

const architectureSnapshotItems = [
  ["Frontend", "Next.js App Router + React 19"],
  ["Data layer", "PostgreSQL + Drizzle ORM"],
  ["Assistant", "CopilotKit with typed tools and preset guardrails"],
  ["UI", "Tailwind CSS with ops-* design tokens"],
  ["Settings", "Browser-local preferences with safe reset"]
] as const;

const whatThisProves = [
  "End-to-end typed domain model from ingestion to UI",
  "Human-in-the-loop review before any mutation",
  "Demo-safe assistant with server-enforced guardrails",
  "Honest about what is real, mocked, and deferred"
] as const;

type ComparisonStatus = "Real" | "Deferred";

const comparisonTableData = [
  {
    category: "Core workflow",
    rows: [
      {
        feature: "Lead intake and draft creation",
        status: "Real" as ComparisonStatus,
        notes: "Source-labeled manual intake"
      },
      {
        feature: "Lead review and field extraction",
        status: "Real" as ComparisonStatus,
        notes: "Budget, urgency, service type, source"
      },
      {
        feature: "Status management",
        status: "Real" as ComparisonStatus,
        notes: "Review states with operator control"
      },
      {
        feature: "Follow-ups and calendar",
        status: "Real" as ComparisonStatus,
        notes: "Due work, pipeline visibility"
      },
      {
        feature: "Custom fields and source labels",
        status: "Real" as ComparisonStatus,
        notes: "Editable workflow context"
      }
    ]
  },
  {
    category: "Assistant",
    rows: [
      {
        feature: "Preset prompts and route context",
        status: "Real" as ComparisonStatus,
        notes: "Server-enforced, preset-only mode"
      },
      {
        feature: "Response cards (lead, calendar, summary)",
        status: "Real" as ComparisonStatus,
        notes: "Compact read-only components"
      },
      {
        feature: "Free-form editing and mutations",
        status: "Deferred" as ComparisonStatus,
        notes: "Preview/apply only in demo"
      },
      {
        feature: "Complex multi-step workflows",
        status: "Deferred" as ComparisonStatus,
        notes: "Not in scope for portfolio"
      }
    ]
  },
  {
    category: "Integrations",
    rows: [
      {
        feature: "Manual intake labels",
        status: "Real" as ComparisonStatus,
        notes: "Workflow context, not live proof"
      },
      {
        feature: "Telegram",
        status: "Deferred" as ComparisonStatus,
        notes: "Follow-on work"
      },
      {
        feature: "Website chat widget",
        status: "Deferred" as ComparisonStatus,
        notes: "Follow-on work"
      },
      {
        feature: "Telephony and SMS",
        status: "Deferred" as ComparisonStatus,
        notes: "Follow-on work"
      }
    ]
  },
  {
    category: "Admin",
    rows: [
      {
        feature: "Browser-local settings",
        status: "Real" as ComparisonStatus,
        notes: "Workspace, sources, demo label"
      },
      {
        feature: "Production authentication",
        status: "Deferred" as ComparisonStatus,
        notes: "Not needed for demo"
      },
      {
        feature: "Billing and multi-tenant",
        status: "Deferred" as ComparisonStatus,
        notes: "Not needed for demo"
      }
    ]
  }
];

function StatusBadge({ status }: { status: ComparisonStatus }) {
  const styles =
    status === "Real"
      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${styles}`}
    >
      {status}
    </span>
  );
}

export function SettingsAboutPanel() {
  const metadata = getAssistantPublicMetadata();
  const upworkSafe = isUpworkSafeMode();
  const metadataItems = [
    ...(upworkSafe
      ? []
      : [
          ["Developer", metadata.developerName],
          ["Studio", metadata.studioName]
        ]),
    ["Live demo", metadata.liveDemoUrl],
    ["Repository", metadata.repositoryUrl],
    ["Release label", metadata.releaseLabel],
    ["Release context", metadata.releaseContext]
  ].filter((item): item is [string, string] => Boolean(item[1]));

  return (
    <div className="settings-editor-stack">
      <div className="settings-callout settings-copy-block">
        <strong>Portfolio release metadata</strong>
        <p>
          A shareable lead-operations demo built to prove product thinking,
          workflow design, and implementation quality. Not a production SaaS
          admin surface — every visible feature is demo-safe and
          portfolio-ready.
        </p>
      </div>

      <div className="settings-metadata-grid">
        <article className="settings-faq-card">
          <strong>Architecture snapshot</strong>
          <ul className="settings-detail-list">
            {architectureSnapshotItems.map(([label, value]) => (
              <li key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </li>
            ))}
          </ul>
          <strong className="mt-2">What this proves</strong>
          <ul className="settings-bullet-list">
            {whatThisProves.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="settings-faq-card">
          <strong>Overview</strong>
          <ul className="settings-detail-list">
            {metadataItems.length > 0 ? (
              metadataItems.map(([label, value]) => (
                <li key={label}>
                  <span>{label}</span>
                  {value.startsWith("https://") ? (
                    <a href={value} rel="noreferrer" target="_blank">
                      {value}
                    </a>
                  ) : (
                    <strong>{value}</strong>
                  )}
                </li>
              ))
            ) : (
              <li>
                <span>Public metadata</span>
                <strong>Not configured</strong>
              </li>
            )}
          </ul>
        </article>

        <article className="settings-faq-card">
          <strong>Changelog summary</strong>
          <ul className="settings-bullet-list">
            {changelogItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="settings-faq-card">
          <strong>
            {upworkSafe ? "Upwork review notice" : "Developer contact"}
          </strong>
          {upworkSafe ? (
            <p className="text-sm text-muted-foreground">
              This demo version is prepared for Upwork review. External contact
              links are intentionally hidden. Please keep communication and
              project discussion on Upwork until a contract is started.
            </p>
          ) : (
            <ul className="settings-bullet-list">
              <li>
                Use the public repo link above for code review and project
                context.
              </li>
              <li>
                Use the live demo URL for walkthroughs, screenshots, and
                outreach packaging.
              </li>
            </ul>
          )}
        </article>
      </div>

      <div className="border-t border-border/40 pt-4">
        <strong className="settings-comparison-heading">
          Real vs mocked / deferred
        </strong>
        <div className="settings-comparison-table-wrapper">
          <table className="settings-comparison-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>Status</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {comparisonTableData.map((group) => [
                <tr key={`cat-${group.category}`}>
                  <td className="settings-comparison-category" colSpan={3}>
                    {group.category}
                  </td>
                </tr>,
                ...group.rows.map((row) => (
                  <tr key={row.feature}>
                    <td>{row.feature}</td>
                    <td>
                      <StatusBadge status={row.status} />
                    </td>
                    <td>{row.notes}</td>
                  </tr>
                ))
              ])}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
