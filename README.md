# Vocab Lab (Avi & Raya)

Practice site for Sadlier Vocabulary Workshop units. Live at https://mjredo.github.io/vocab-lab/

| Path | What it is |
|---|---|
| `index.html` | The site. Built by `build.js` from `src/page.html` + `units/unit7.json` (baked-in offline fallback). Don't edit by hand. |
| `src/page.html` | Page source. |
| `units/*.json` | Readable copy of each unit. Live units are read from KV (`/c/units`); write one with the admin key (`.admin-key`, local only) via `PUT /d/units/u<N>` or the site's `#admin` page. |
| `worker/worker.js` | Cloudflare Worker that syncs each student's progress across devices (KV namespace `vocab`, bound as `VOCAB`). |

## Flow
Full test in the real unit-test format — Part I Vocabulary in Context (original reading passage, 5 Qs), Part II Definitions (match 4), Part III Synonyms (7), Part IV Antonyms (4); every word once → review misses → retest only misses until clean → next version. Goal: 100% on a full test on the first try.

Unit JSON: `{unit,name,words:[{w,pos,def,syn[],ant[],phr,ctx[]}],passages:[{title,paras:["...**word**..."]}]}`

## Deploy
```
node build.js                        # rebuild index.html
cd worker && npx wrangler deploy     # Worker: https://vocab-sync.mrnarang.workers.dev
git push                             # site: GitHub Pages from main
```
