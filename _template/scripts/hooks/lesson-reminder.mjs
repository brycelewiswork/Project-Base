#!/usr/bin/env node
// UserPromptSubmit hook: on every message, remind the agent that a correction
// is a lesson to record, so capturing it never depends on remembering.
// Output contract: JSON with hookSpecificOutput.additionalContext.
const reminder = [
  "Lessons rule: if this message corrects how something was built, or states how",
  "things should work, record it as a one-line lesson before continuing, and say",
  "where it went. Shared-system lessons go in Project-Base's _template/CLAUDE.base.md",
  "(edit that file in the Project-Base repo, never a sketch's copy); sketch-only",
  "lessons go in this sketch's CLAUDE.md under Lessons. If it's unclear which, ask.",
].join(" ")

process.stdout.write(
  JSON.stringify({ hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: reminder } }),
)
