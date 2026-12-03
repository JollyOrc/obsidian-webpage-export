# User Stories

This is the authoritative source of truth for product behaviour.
All implementation, tests, and documentation must align with it.

Each user story lives in its own file: `US-NNN-short-title.md`, made from
[`_TEMPLATE.md`](_TEMPLATE.md). Update the index table below whenever a story
is added or its status changes.

Upstream behaviour (the plugin as forked at 1.9.2) is not described by
stories; a story is written when the fork changes or relies on it.

---

## Index

| ID | Title | Status | Tickets |
|----|-------|--------|---------|
| [US-001](US-001-tooling-fixture-and-headless-tests.md) | Quality gate, synthetic fixture vault, and tests in a headless Obsidian | Done (2026-10-30) | #1, #2, #3, #4 |
| [US-002](US-002-complete-embeds-no-freeze.md) | Notes with embeds export completely; no note freezes the export | Done (2026-10-31; amendment 1, M10 passed); amendment 2 (2026-12-03, AC-16) | #5, #6, #7, #8, #9, #10, #18 |
| [US-004](US-004-plugin-blocks-finished-before-copy.md) | A page is copied only after its plugin blocks have finished drawing | Done (2026-11-11; M12 passed) | #15, #16, #17 (source #12) |
