# Rikki Friedman — photography site

Static HTML generated from the Claude Design project pages by `/home/claude/deploy/convert.py`; do not hand-edit pages here.
Rebuild: `python3 /home/claude/deploy/convert.py` (rewrites this folder and commits only if something changed), then `git push`.
Vercel: framework preset "Other", no build command, no install command, output directory = repository root.
Asset URLs carry `?v=<hash>` so `/assets/*` can be cached for a year; `vercel.json` sets clean URLs (`/families`).
