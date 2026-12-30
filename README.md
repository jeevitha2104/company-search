# Company Search

Find any of 600 made-up companies by name, old name or company number, even when the spelling is wrong.

## Run it

You need Node 22 or newer.

```sh
npm install
npm run dev      # local site and API
npm test         # search, filter and CSV tests
npm run build    # runs the tests, then builds the React page into dist/
npm start        # serves the built page and the API from one Node server
```

After cloning, run `git config core.hooksPath .githooks` once. Git will then remind you to add a picture to [progress/](progress/README.md) when you commit a design change.

## How it fits together

React draws the page. A Node API holds the list, searches it and sends back one page of results at a time.

```
React page  →  GET /api/search  →  server/service.js  →  src/lib (search, filters)  →  companies.csv
            →  GET /api/export  →  the same path, returned as CSV
            →  POST /api/check  →  src/lib/checkList.js, for many companies at once
```

| Part | Job |
| --- | --- |
| `public/data/companies.csv` | The only copy of the data. The API reads it. |
| `api/` | The API routes. Vercel runs each as a Node function. |
| `server/service.js` | Checks request values, then runs the search, filters and sort |
| `server/http.js` | Methods, errors and caching for the routes |
| `server/index.js` | One Node server for the whole site, for hosts other than Vercel |
| `src/lib/companies.js` | Reads and checks the list, writes CSV |
| `src/lib/checkList.js` | Checks a pasted list and says how sure each match is |
| `src/lib/text.js` | Normalises text, folds sound-alike spellings, counts typing mistakes |
| `src/lib/search.js` | Finds and scores companies, and explains what it did |
| `src/lib/filters.js` | Filters, option counts and sorting |
| `src/lib/urlState.js` | Keeps the search in the address bar, so it can be shared |
| `src/useRecentSearches.js` | Keeps recent searches on the visitor's own device |
| `src/useCompanySearch.js` | Calls the API and cancels searches that are out of date |
| `src/App.jsx` | Switches between the welcome page and results |
| `src/components/` | What people see |
| `src/styles.css` | Theme colours (first block), layout and motion |

Nothing in `src/lib/` uses React or HTTP, so the tests run it directly. A database could later replace the CSV by changing `server/service.js` alone.

## How search decides

1. **Number or name?** Input that is mostly digits is treated as a company number. Spaces, a `CIN:` prefix and fragments such as the last 6 digits all work.
2. **Each word is matched separately, in any order.** An exact word or the start of one wins. Only if there is none does it look for close spellings: no mistakes allowed under 4 letters, then 1, 2 or 3 as words get longer.
3. **Sound-alikes count as close:** ph/f, w/v, ee/i, and doubled letters.
4. **Words may be split or joined:** `blue peak` finds Bluepeak.
5. **Private, Limited and India only affect the order.** `Pvt` and `Ltd` are understood. Every other word must match.
6. **State, status and year can be typed too:** `active chemicals in karnataka`. Everyday words such as "in" and "companies" are ignored.

## Choices worth knowing

- **Guesses are always labelled.** A corrected spelling says so. A company number that is only close says "No exact match", because the wrong company is worse than no company.
- **Shared names are flagged.** The list has 424 different names for 600 companies, and some namesakes are in the same state. Each result therefore shows number, state, date, capital and status.
- **Companies can be compared.** Pick up to three to see them side by side, with the differences highlighted.
- **No match means no match.** Searching for "Tata Steels" does not return every steel company. It explains which word was unknown and offers one that works.

- **A list check never guesses.** It says "Matched" only when exactly one company fits. Anything else is handed back for a person to decide.
- **Motion stays quiet.** It only shows what changed, and it is off for people who ask their device for less.

## Put it online

On Vercel, import the repository; `vercel.json` has the settings. On a Node host such as Render, build with `npm install && npm run build` and start with `npm start`. GitHub Pages will not work, because it cannot run Node.
