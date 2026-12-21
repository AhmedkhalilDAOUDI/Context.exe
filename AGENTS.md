# Working on Context.exe

Plain JavaScript modules, no build step, no dependencies. Node 22 or newer.

- `src/engine.js` holds the rules and the clock. `src/game.js` holds the screens. `server.mjs` serves files and optional live dialogue.
- `npm test` runs the tests, `npm run check` checks syntax. Run both after every change.
- To try the game, use `PORT=4391 npm start`. Port 4173 holds the author's own save.

## Rules

- Read the code you are changing first. Make the smallest change that works and keep the existing style.
- Do not add dependencies or features nobody asked for.
- More than one agent may be editing this folder. Run `git status` first, touch only the files your task names, and leave changes you did not make alone.
- Do not commit, push, delete files or switch branches unless the task says so.
- Old saves must keep loading. The save key is `context-save-1`.
- Never read or print `.env` files, keys or tokens.
- Never mention an AI tool or add co-author lines in commits, code, docs or game text. Commits belong to Khalil Daoudi.
- Report what you tested and what you did not.
