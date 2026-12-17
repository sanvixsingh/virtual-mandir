# Notes for Claude Code

Full stack course project: a walkable 3D Ram Mandir with a MERN-style backend.

- Monorepo with npm workspaces: `client/` (React 18 + Vite + Three.js 0.170) and `server/` (Express 5 + Mongoose 8, ES modules).
- Run everything with `npm run dev` from the root. API on :4000, client on :5173 with a `/api` proxy.
- The 3D scene lives in `client/src/temple/scene.js` as vanilla Three.js. `mountTemple(root)` builds it inside the HUD markup from `hud.html` and returns `{ setUserDiyas, goTo, toast, dispose }`. React only talks to the scene through those hooks.
- World units are metres. East is +x, north is -z. The plinth top is at y = 5 (`P`). Diya courtyard slots come from `server/src/slots.js`.
- Auth is JWT in `Authorization: Bearer`. `requireAuth` and `requireAdmin` are in `server/src/middleware/auth.js`. Throw `httpError(status, msg)` in routes; the error handler in `app.js` turns it into JSON.
- Keep the scene fast on phones: merge static geometry into the material buckets, use InstancedMesh for repeated items, keep real lights few.
- Style: plain CSS in `client/src/app.css`; saffron `#e8641b`, gold `#f2c14e`, maroon backgrounds, fonts Yatra One and Mukta.
