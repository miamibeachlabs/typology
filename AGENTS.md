# Typology

Typology is a geometry-first explorer of cognitive functions and their relationships. Keep the model generative: derive configurations, comparisons, and descriptions from shared concepts rather than maintaining separate prose for each combination.

Use Bun, TypeScript, and Preact. Do not introduce Node.js, npm, npx, Vite, Tailwind, Shadcn, Vinext, or OpenAI Sites plumbing. Deploy static output through Cloudflare Workers Static Assets with `run_worker_first: false`.

## Offline contract

The first online visit downloads the complete application. Later launches read the installed app from cache immediately and work offline. Check for updates on launch, return to the foreground, and reconnection without consulting HTTP caches. The build fingerprints the app, and a new service worker activates only after its complete shell has downloaded. It takes control and reloads the app into the new cache; the worker script is served with `Cache-Control: no-cache`.

Keep app data in browser storage unless another form of persistence is explicitly requested. Preserve existing data through explicit schema migrations. Never make startup or core functionality depend on network access.

Local development unregisters service workers and removes the app's caches so the preview reflects current files. The `typology-` cache prefix must match in `service-worker.js` and `src/main.tsx`; Cache Storage is shared by applications on the same origin.

## Architecture and presentation

Design from the domain outward. Keep reusable data structures and domain models pure, concise, and independent of Preact, browser storage, service workers, and Cloudflare. Keep effects at the edges. Optimize for the human reader.

Use the semantic Miami Beach palette in `styles.css` for the application UI. Cognitive faculty colors are part of Typology's visual vocabulary and should remain consistent across its diagrams and labels.
