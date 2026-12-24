---
name: graphify
description: Look up this repo's code map before reading files. Use to find where something is defined, who calls it, what a file contains, or how a feature spans files.
---

# Code map (Graphify)

The map lives in `graphify-out/` (local, not committed). Ask it first, then read only the lines it points to.

`G=.claude/tools/graphify/Scripts/graphify.exe` (read-only lookups, no network, no LLM):

- `$G def NAME`: where NAME is defined
- `$G callers NAME` / `$G callees NAME`: call sites (`--depth 2` for one more hop)
- `$G importers FILE`: who imports a file
- `$G outline FILE`: symbols with line numbers
- `$G query "question" --budget 1000`: broad questions only; costs far more than the lookups above

Callers may under-report: before deleting or renaming something, confirm with Grep.

Rebuild after larger code changes: `pnpm graph` (`scripts/build-graph.mjs`, uses the `graphify` on PATH). Do not run `$G update`: it is a different
version and drops the extra layer that script adds.

If the tool is missing (it is not committed):
`uv venv --python 3.12 .claude/tools/graphify && uv pip install --python .claude/tools/graphify/Scripts/python.exe graphifyy==0.9.132`
