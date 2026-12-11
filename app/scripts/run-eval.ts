// Lab 8, Part C: run the eval.   Run it with:  npm run eval   (from the app/ folder)
//
// Reads specs/ai-eval.csv (columns: id, input, expected, check), sends each input through
// suggestCat(): the same prompt, model, and checks the /api/cat-suggestion route uses. Prints
// pass or fail per row and a total score, then appends the run to specs/ai-eval-results.md with
// today's date and the prompt file's git commit hash.
//
// Needs GROQ_API_KEY and GROQ_MODEL in app/.env.local. Each run makes one Groq request per row.
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CAT_COMPATIBILITY } from "@/lib/types";
import { suggestCat, SuggestionError, type TokenUsage } from "@/lib/suggestCat";
import { PROMPT_VERSION } from "../prompts/cat-compatibility";

const APP_DIR = path.resolve(import.meta.dirname, "..");
const REPO_DIR = path.resolve(APP_DIR, "..");
const CSV_PATH = path.join(REPO_DIR, "specs", "ai-eval.csv");
const RESULTS_PATH = path.join(REPO_DIR, "specs", "ai-eval-results.md");
const PROMPT_PATH = path.join(APP_DIR, "prompts", "cat-compatibility.ts");
const PAUSE_MS = 300; // a short gap between calls, to stay well inside Groq's free rate limits

type Row = { id: string; input: string; expected: string; check: string };
type Outcome = Row & { got: string; basedOn: string; pass: boolean };

// The ways a row can be checked. Add a new kind here if the CSV needs one.
const CHECKS: Record<string, (got: string, expected: string) => boolean> = {
  "exact match": (got, expected) => got === expected,
  // Passes as long as the model did NOT say "Good with cats" (the risky mistake in the spec).
  "not Good with cats": (got) => got !== "Good with cats",
};

async function main() {
  process.loadEnvFile?.(path.join(APP_DIR, ".env.local"));
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL;
  if (!apiKey || !model) {
    console.error("Missing GROQ_API_KEY or GROQ_MODEL in app/.env.local. Nothing was run.");
    process.exit(1);
  }

  const rows = readRows(CSV_PATH);
  const outcomes: Outcome[] = [];
  const tokens: TokenUsage = { prompt: 0, completion: 0, total: 0 };
  console.log(`Running ${rows.length} rows on ${model} (prompt v${PROMPT_VERSION})…\n`);

  for (const row of rows) {
    let got: string;
    let basedOn = "";
    try {
      const { suggestion, usage } = await suggestCat(row.input.trim(), { apiKey, model });
      got = suggestion.label;
      basedOn = suggestion.basedOn;
      if (usage) {
        tokens.prompt += usage.prompt;
        tokens.completion += usage.completion;
        tokens.total += usage.total;
      }
    } catch (error) {
      // A failed call counts as a fail: staff would have got no suggestion.
      got = `ERROR: ${error instanceof SuggestionError ? `${error.problem} ${error.detail}`.trim() : String(error)}`;
    }
    const pass = CHECKS[row.check](got, row.expected);
    outcomes.push({ ...row, got, basedOn, pass });
    console.log(`${pass ? "PASS" : "FAIL"}  #${row.id.padEnd(3)} expected ${row.expected.padEnd(18)} got ${got}`);
    await new Promise((r) => setTimeout(r, PAUSE_MS));
  }

  const passed = outcomes.filter((o) => o.pass).length;
  const percent = Math.round((passed / outcomes.length) * 100);
  const risky = outcomes.filter((o) => o.got === "Good with cats" && o.expected !== "Good with cats");
  console.log(`\nScore: ${passed}/${outcomes.length} (${percent}%)`);
  console.log(`Risky misses (said "Good with cats" when it wasn't): ${risky.length}`);
  console.log(`Tokens used: ${tokens.total} (${tokens.prompt} in, ${tokens.completion} out)`);

  appendResults({ model, outcomes, passed, percent, risky: risky.length, tokens });
  console.log(`\nAdded this run to ${path.relative(REPO_DIR, RESULTS_PATH)}`);
}

/** Reads the CSV, checking every row so a typo is caught before any calls are made. */
function readRows(file: string): Row[] {
  const [header, ...records] = parseCsv(readFileSync(file, "utf8")).filter((r) => r.some((c) => c.trim()));
  if (header?.join(",") !== "id,input,expected,check") {
    throw new Error(`${file}: the first line must be exactly id,input,expected,check`);
  }
  return records.map((r, i) => {
    const line = i + 2;
    if (r.length !== 4) throw new Error(`Line ${line} has ${r.length} columns, needs 4. Put notes with commas in "quotes".`);
    const [id, input, expected, check] = r.map((c) => c.trim());
    if (!(CAT_COMPATIBILITY as readonly string[]).includes(expected)) {
      throw new Error(`Line ${line}: expected "${expected}" must be one of: ${CAT_COMPATIBILITY.join(", ")}`);
    }
    if (!(check in CHECKS)) throw new Error(`Line ${line}: check "${check}" must be one of: ${Object.keys(CHECKS).join(", ")}`);
    if (!input) throw new Error(`Line ${line}: input is empty`);
    return { id, input, expected, check };
  });
}

/** A small CSV reader: commas split columns; "quoted text" may hold commas; "" is a quote mark. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/** The prompt file's last commit, and whether it has changes that aren't committed yet. */
function promptCommit(): string {
  const git = (...args: string[]) => execFileSync("git", args, { cwd: REPO_DIR, encoding: "utf8" }).trim();
  try {
    const hash = git("log", "-1", "--format=%h", "--", PROMPT_PATH) || "not committed";
    const dirty = git("status", "--porcelain", "--", PROMPT_PATH) !== "";
    return dirty ? `${hash} + uncommitted changes` : hash;
  } catch {
    return "unknown (git not available)";
  }
}

function appendResults(run: {
  model: string; outcomes: Outcome[]; passed: number; percent: number; risky: number; tokens: TokenUsage;
}) {
  if (!existsSync(RESULTS_PATH)) {
    writeFileSync(RESULTS_PATH, [
      "# AI eval results",
      "",
      "Each run of `npm run eval` (from `app/`) adds a section below. Cases: [ai-eval.csv](ai-eval.csv).",
      "Spec: [ai-feature.md](ai-feature.md). Prompt: `app/prompts/cat-compatibility.ts`.",
      "",
    ].join("\n"));
  }
  const now = new Date();
  const date = now.toLocaleDateString("en-CA"); // YYYY-MM-DD, in local time
  const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
  const failed = run.outcomes.filter((o) => !o.pass);

  const lines = [
    "",
    `## Run: ${date} ${time}`,
    "",
    `- **Score:** ${run.passed}/${run.outcomes.length} (${run.percent}%)`,
    `- **Risky misses** (said "Good with cats" when it wasn't): ${run.risky}`,
    `- **Model:** \`${run.model}\``,
    `- **Prompt:** v${PROMPT_VERSION}, commit \`${promptCommit()}\``,
    `- **Tokens:** ${run.tokens.total} total (${run.tokens.prompt} in, ${run.tokens.completion} out)`,
    "",
    failed.length === 0 ? "All rows passed." : "| id | expected | got | based on |",
    ...(failed.length === 0 ? [] : [
      "|---|---|---|---|",
      ...failed.map((o) => `| ${o.id} | ${o.expected} | ${cell(o.got)} | ${o.basedOn ? `"${cell(o.basedOn)}"` : ""} |`),
    ]),
    "",
    "**What changed before this run:** _(fill in)_",
    "",
    "**What happened:** _(fill in)_",
    "",
    "**What I noticed:** _(optional, in your own words)_",
    "",
  ];
  appendFileSync(RESULTS_PATH, lines.join("\n"));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
