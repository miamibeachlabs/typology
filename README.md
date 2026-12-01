# Typology

Typology is an interactive explorer for the geometry of cognitive functions. It brings ideas from Jungian typology, Socionics, and Objective Personality into a shared visual space, making it easier to see relationships between functions, configurations, and types.

The emphasis is on how the pieces fit together. Change a selection and the diagrams, type labels, and derived descriptions update with it.

## Explore the geometry

The brain diagram places thinking, intuition, sensation, and feeling in four fixed regions. Choose a quadra around the diagram, then select a function in the primary cross to make it dominant. The other functions follow the selected canonical four-function configuration.

Each cross keeps the faculties in the same positions and colors. A hollow circle represents an introverted function and a filled circle an extraverted one. The diagonals connect complementary perceiving or judging functions; each tapered, two-color axis runs from its introverted **root** to its extraverted **branch**.

The shadow cross shows the complementary orientations of the same faculties. Circle sizes follow the app's interpretation of Socionics Model A dimensionality, including the change in relative sizes in the shadow.

Optional overlays show Socionics blocks and Objective Personality animals. Animals are displayed as function pairings, rather than as an animal priority order. Expand **Interpretation and details** for a generated profile, an explanation of the model, and tables of activities, blocks, and Model A positions.

## Compare types

Turn on **Compare another type** to place two configurations side by side, including their shadows. Choose the second quadra and dominant function independently. The app shows the Socionics relationship between them, including the roles in asymmetric relationships.

The comparison in **Interpretation and details** describes shared and differing axes, interests, functions, and Model A positions. Descriptions around the diagrams are hidden by default during comparison and can be shown when needed.

## Run locally

Typology is a standalone browser app built with [Bun](https://bun.sh/), TypeScript, and Preact.

```sh
bun install
bun run dev
```

Open the local address printed by Bun. To run the domain tests or create a static production build:

```sh
bun test
bun run build
```

The build is written to `dist/` and is configured for Cloudflare Workers Static Assets. The production app can be installed as a progressive web app and used offline after its initial download. Local development clears the app's service worker and caches so that changes are visible on refresh.

## Project structure

- `src/domain/` contains the function geometry, type interpretations, axes, and comparison logic.
- `src/ui/` contains the interactive diagrams and explanatory views.
- `styles.css` contains the visual styles; `service-worker.js` and `scripts/build.ts` handle the offline app and static build.

Typology generates its descriptions from the model in the app; it does not use an LLM or require a backend.
