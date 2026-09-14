---
triggers: [what does this term mean, domain noun, glossary]
depends_on: [PROJECT_OVERVIEW.md]
---

# Domain glossary

Short definitions for the nouns this codebase uses. One bullet per term. Add a term here in the
same change that introduces it to the UI or to a persisted shape — a product word that exists only
in a component is a documentation gap.

## Application terms

<a id="app-shell"></a>

- **App shell** — the persistent frame around the current view: header and content region.
  Implemented by `src/lib/components/app-shell/app-shell.svelte`.

<a id="store"></a>

- **Store** — a module under `src/scripts/stores/` that owns a piece of shared reactive state as a
  `$state` object plus the named mutators that change it. Not a Svelte 4 writable store.
  Relation: a **service** may call a store's mutators; a store never calls a service that calls it
  back.

<a id="service"></a>

- **Service** — a module under `src/scripts/services/` that orchestrates a multi-step flow
  (I/O, sequencing, coordinating two stores). Services hold no state of their own.

<a id="helper"></a>

- **Helper** — a pure function under `src/scripts/helpers/`, deterministic and unit-tested, with an
  explicit return type and no side effects.

<a id="design-token"></a>

- **Design token** — a named value in `tailwind.config.js` `theme.extend` (`accent`, `h-control`,
  `state-green`). Using a raw hex or pixel value where a token exists is token drift.

## Product terms

The product vocabulary goes here as features land: each user-visible noun, its meaning, and its
relation to the terms above.
