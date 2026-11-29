import type { CatalogItem, HarnessCatalog } from "./harness-catalog.js";

/**
 * Quality gate for catalog/. Every agent, skill, command and rule that FORGE installs into a
 * user's harness passes these checks in CI, and any error fails the build. The house style is
 * enforced too: every skill ends with a `## Verify` section that says how to prove the work, every
 * agent has an `## Output` section, and every agent, skill and command is tagged. Warnings are
 * reserved for future advisory checks.
 */

export type LintSeverity = "error" | "warning";
export interface LintFinding { severity: LintSeverity; item: string; rule: string; message: string }
export interface LintReport { errors: LintFinding[]; warnings: LintFinding[]; counts: Record<CatalogItem["kind"], number> }

/** Stacks `detectProjectLanguages` can detect. A skill scoped to anything else would never install. */
export const DETECTABLE_LANGUAGES = new Set(["csharp", "dart", "golang", "java", "kotlin", "next", "nuxt", "php", "python", "react", "ruby", "rust", "swift", "typescript", "vue"]);

/** Tool names Claude Code understands in an agent's `tools:` allow-list. */
export const KNOWN_AGENT_TOOLS = new Set(["Read", "Grep", "Glob", "Bash", "Edit", "Write", "MultiEdit", "NotebookEdit", "WebFetch", "WebSearch", "Task", "TodoWrite"]);

const DESCRIPTION_MIN = 20;
const DESCRIPTION_MAX = 240;
const BODY_MIN: Record<CatalogItem["kind"], number> = { agent: 300, skill: 300, command: 60, rule: 120 };

function label(item: CatalogItem): string {
  return `${item.kind}:${item.language ? `${item.language}/` : ""}${item.id}`;
}

export function lintCatalog(catalog: HarnessCatalog): LintReport {
  const errors: LintFinding[] = [];
  const warnings: LintFinding[] = [];
  const counts: LintReport["counts"] = { agent: 0, skill: 0, command: 0, rule: 0 };
  const add = (severity: LintSeverity, item: CatalogItem, rule: string, message: string) => (severity === "error" ? errors : warnings).push({ severity, item: label(item), rule, message });
  const descriptions = new Map<string, string>();

  for (const item of catalog.items) {
    counts[item.kind]++;
    const description = item.description.trim();
    if (item.kind !== "rule") {
      if (description.length < DESCRIPTION_MIN) add("error", item, "description-short", `Description has ${description.length} characters; agents pick items by description, so give at least ${DESCRIPTION_MIN}.`);
      if (description.length > DESCRIPTION_MAX) add("error", item, "description-long", `Description has ${description.length} characters; keep it under ${DESCRIPTION_MAX} so it stays cheap in every session's context.`);
      const key = `${item.kind}:${description.toLowerCase()}`;
      const previous = descriptions.get(key);
      if (previous) add("error", item, "description-duplicate", `Same description as ${previous}; an agent cannot tell them apart.`);
      else descriptions.set(key, label(item));
    }
    if (item.body.trim().length < BODY_MIN[item.kind]) add("error", item, "body-thin", `Instructions are ${item.body.trim().length} characters; ${item.kind}s need at least ${BODY_MIN[item.kind]} to be useful.`);
    for (const language of item.languages ?? []) {
      if (!DETECTABLE_LANGUAGES.has(language)) add("error", item, "language-undetectable", `languages: ${language} is not detectable, so this item would only install with --profile full. Use one of: ${[...DETECTABLE_LANGUAGES].join(", ")}.`);
    }
    if (item.kind === "agent") {
      if (!item.tools?.length) add("error", item, "agent-tools", "Agents must declare a tools allow-list.");
      for (const tool of item.tools ?? []) if (!KNOWN_AGENT_TOOLS.has(tool)) add("error", item, "agent-tool-unknown", `Unknown tool "${tool}".`);
      if (!/^##\s+Output\b/m.test(item.body)) add("error", item, "agent-output", "Agents should end with an `## Output` section that says what they report.");
    }
    if (item.kind === "skill") {
      if (!/^#\s+\S/m.test(item.body)) add("error", item, "skill-title", "Skills need a `# Title` heading.");
      if (!/^##\s+Verify\b/m.test(item.body)) add("error", item, "skill-verify", "Skills should have a `## Verify` section with the checks that prove the work.");
    }
    if (item.kind === "command" && item.argumentHint && !item.body.includes("$ARGUMENTS")) add("error", item, "command-arguments", "Command declares argument-hint but never uses $ARGUMENTS.");
    if (!item.tags.length && item.kind !== "rule") add("error", item, "tags", "Add tags so `forge consult` can find this item.");
  }
  return { errors, warnings, counts };
}

export function formatLintReport(report: LintReport): string {
  const { agent, skill, command, rule } = report.counts;
  const lines = [`Catalog: ${agent} agents, ${skill} skills, ${command} commands, ${rule} rules. ${report.errors.length} errors, ${report.warnings.length} warnings.`];
  for (const finding of [...report.errors, ...report.warnings]) lines.push(`  ${finding.severity === "error" ? "ERROR" : "warn "} ${finding.item} [${finding.rule}] ${finding.message}`);
  return lines.join("\n");
}
