# Vocab Lab (Avi & Raya)

Practice site for Sadlier Vocabulary Workshop units. Live at https://mjredo.github.io/vocab-lab/

| Path | What it is |
|---|---|
| `index.html` | The site. Unit data lives in the `UNITS` object at the top of the script — add a unit by adding an entry (word, pos, def, syn, ant, two `___` sentences). |
| `worker/worker.js` | Cloudflare Worker that syncs each student's progress across devices (KV namespace `vocab`, bound as `VOCAB`). |

## Flow
Full test (20 Qs, one per word, mixed context/synonym/antonym/definition) → review misses → retest only misses until clean → next version. Goal: 100% on a full test on the first try.

## Deploy
```
cd worker && npx wrangler deploy     # Worker: https://vocab-sync.mrnarang.workers.dev
git push                             # site: GitHub Pages from main
```
