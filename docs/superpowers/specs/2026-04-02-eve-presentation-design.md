# Design: Distributed Event Sourcing Presentation

## Context

The `eve` engine (~/dev/eve) is a distributed event sourcing engine in Rust implementing vector clock-based causal ordering, deterministic total ordering, and eventual convergence without a coordinator. This presentation introduces these concepts to Elixir developers familiar with Commanded, proposing an alternative paradigm where event sourcing works in a distributed, local-first context.

**Target audience:** General distributed systems talk; Elixir developers familiar with Commanded/event sourcing basics.
**Duration:** 20-25 minutes (~20-25 slides).
**Venue tone:** Conference talk — intuitive, visual, not an academic paper.

## Framework: Slidev

Markdown-first, Vue-powered presentation framework. Chosen for:
- `v-click` step-by-step fragment reveals (critical for progressive diagram construction)
- Shiki syntax highlighting with Magic Move (animated code morphing for Elixir examples)
- Built-in KaTeX with click-through math highlighting
- UnoCSS (Tailwind-compatible) for colorful theming
- `slidev-cli` in nixpkgs for trivial Nix integration
- Static SPA export via `slidev build`

## Visual Design

- **Base:** Dark background (#0f0f23 deep navy) with gradient accents
- **Palette:** Teal (#06b6d4), Orange (#f97316), Pink (#ec4899), Purple (#a855f7)
- **Typography:** Bold sans-serif headings (Inter/Outfit), monospace code (Fira Code/JetBrains Mono)
- **Node colors:** Node A = teal, Node B = orange, Node C = pink (consistent across all diagrams)
- **Style:** Vibrant gradients, bold colors, modern feel

## Narrative Arc

### 1. Opening Hook (2 slides)
"What happens when two nodes write to the same aggregate at the same time?"
- Show the conflict scenario visually
- Commanded assumes single writer + sequential streams — what if we don't have that?

### 2. The Commanded Baseline (3 slides)
- Quick recap: Aggregates, Commands, Events, Projections
- Familiar Elixir pseudocode showing the standard pattern
- "This works great... with one server."

### 3. Going Distributed: The Problem Space (3 slides)
- Multiple nodes, no coordinator, concurrent writes
- Simple DAG: two nodes creating events concurrently (step-by-step reveal)
- "How do we know what happened before what?"

### 4. Vector Clocks (3 slides)
- Intuitive visual: two nodes with clocks, events created, clocks incrementing/merging
- Partial ordering: some events are concurrent, and that's OK
- Math: $VC_1 \leq VC_2 \iff \forall k: VC_1[k] \leq VC_2[k]$

### 5. Deterministic Total Ordering (2 slides)
- "We need a total order everyone agrees on"
- The 3-level tiebreaker: (vc_sum, origin_node, sequence)
- Same DAG with numbered overlay showing deterministic linear order
- Math: $\text{order}(e) = (\sum VC(e),\ \text{origin}(e),\ \text{seq}(e))$

### 6. The Modified Commanded Model (3 slides)
- Eve-flavored Commanded pseudocode: aggregate with handle/2 and apply/2
- Events carry vector clocks (show envelope structure)
- Write-gated execution: only execute if caught up to common frontier

### 7. Projections Without CRDTs (3 slides)
- Key insight: total ordering means projections don't need to be CRDTs
- They just need to be deterministic: same events + same order = same state
- Math: $\forall n_i, n_j: \text{events}(n_i) = \text{events}(n_j) \implies \text{state}(n_i) = \text{state}(n_j)$
- Comparison: what CRDTs require vs what eve projections require

### 8. Sync & Convergence (3 slides)
- Causal frontiers: contiguous tracking per origin
- Peer state exchange → EventBatch → frontier advance → projection rebuild
- Animated two-node sync flow
- Properties: idempotent merge, eventual consistency, common frontier

### 9. Wrap-Up (2 slides)
- Properties summary: local-first, offline-capable, no coordinator, formally verified (Lean 4 + TLA+)
- "Commanded, but for the distributed world"
- Call to action / links

## Key Diagrams (Custom Vue/SVG Components)

All diagrams use `v-click` on SVG `<g>` groups for progressive reveals:

1. **DagDiagram.vue** — Events as colored circles by origin, arrows for "happened-before". Built step by step.
2. **VectorClockViz.vue** — Two-column table of clock states evolving per event.
3. **TotalOrder.vue** — DAG with numbered overlay showing deterministic linear order.
4. **SyncFlow.vue** — Two nodes side-by-side, State/EventBatch arrows, frontiers advancing.
5. **AggregateFlow.vue** — Events → sort → replay → projection pipeline.

## Code Examples (Pseudocode-ish Elixir)

1. Standard Commanded aggregate (baseline)
2. Eve-flavored aggregate with `use Eve.Aggregate`
3. Event envelope with vector clock
4. Deterministic projection (not a CRDT)
5. Write-gated command execution

## Project Structure

```
distributed_event_sourcing_presentation/
├── flake.nix              # Nix dev environment
├── flake.lock
├── .envrc                 # use flake
├── .gitignore
├── package.json           # slidev + theme + plugins
├── slides.md              # Main Slidev presentation
├── components/            # Custom Vue/SVG diagram components
│   ├── DagDiagram.vue
│   ├── VectorClockViz.vue
│   ├── SyncFlow.vue
│   ├── TotalOrder.vue
│   └── AggregateFlow.vue
├── styles/
│   └── theme.css          # Custom colorful theme
└── public/                # Static assets
```

## Dev Environment

**flake.nix:** nodejs + npm (Slidev managed via package.json)
**.envrc:** `use flake`
**Dev:** `npx slidev` (hot reload)
**Build:** `npx slidev build` (static SPA)
**Export:** `npx slidev export` (PDF)

## Verification

1. `npx slidev` starts and renders all slides correctly
2. All `v-click` reveals progress in correct order
3. Code blocks render with Elixir syntax highlighting
4. KaTeX formulas render correctly
5. Custom SVG components display and animate properly
6. `npx slidev build` produces deployable static site
7. PDF export via `npx slidev export` looks correct
