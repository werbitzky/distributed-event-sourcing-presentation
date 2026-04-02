---
theme: seriph
title: "Beyond Commanded: Distributed Event Sourcing with Vector Clocks"
info: |
  A paradigm shift from single-node event sourcing to distributed,
  local-first event sourcing with vector clocks and deterministic convergence.
highlighter: shiki
drawings:
  persist: false
transition: slide-left
mdc: true
css: unocss
fonts:
  sans: Inter
  mono: Fira Code
---

<style>
@import './styles/theme.css';
</style>

# Beyond Commanded

## Distributed Event Sourcing with Vector Clocks

<div class="abs-br m-6 text-sm opacity-50">
  A new paradigm for local-first, eventually consistent event sourcing
</div>

---
layout: center
---

# What happens when two nodes write to the same aggregate... at the same time?

<v-click>

<div class="mt-8 text-center">

```
   Node A                     Node B
     │                          │
     ├── Withdraw $50 ──►       │
     │                ◄── Withdraw $30 ──┤
     │                          │
     ▼          ???             ▼
```

</div>

</v-click>

<v-click>

<div class="mt-4 text-xl text-center opacity-80">
Commanded assumes a <strong>single writer</strong> with sequential event streams.
<br/>What if we don't have that?
</div>

</v-click>

---

# The Commanded Model

The pattern we know and love

<v-clicks>

- **Aggregate** — domain entity, enforces business rules
- **Command** — intent to change state
- **Event** — fact that happened, immutable record
- **Projection** — read model built from events

</v-clicks>

<v-click>

```elixir
defmodule BankAccount do
  defstruct [:balance]

  # Command handler — validate & decide
  def execute(%BankAccount{balance: b}, %Withdraw{amount: a}) when b >= a do
    {:ok, [%MoneyWithdrawn{amount: a}]}
  end

  # Event handler — apply state change
  def apply(%BankAccount{} = state, %MoneyWithdrawn{amount: a}) do
    %{state | balance: state.balance - a}
  end
end
```

</v-click>

---

# Commanded Architecture

Single node, sequential processing

```
┌──────────────────────────────────────────────────┐
│                    Commanded                       │
│                                                    │
│   Command ──► Aggregate ──► Events ──► EventStore │
│                   ▲                       │        │
│                   │                       ▼        │
│              (replay events)         Projections   │
│                                                    │
│             ⚡ One process per aggregate            │
│             ⚡ Sequential event numbers             │
│             ⚡ Single source of truth               │
└──────────────────────────────────────────────────┘
```

<v-click>

<div class="mt-4 text-xl text-center">
This works great... <strong>with one server.</strong>
</div>

</v-click>

---
layout: section
---

# Going Distributed

What changes when there's no single server?

---

# The Distributed Problem

<div class="grid grid-cols-2 gap-8">
<div>

### What we lose

<v-clicks>

- No single process per aggregate
- No sequential event numbers
- No coordinator to serialize writes
- No "one true" event ordering

</v-clicks>

</div>
<div>

### What we want

<v-clicks>

- **Local-first** — works offline
- **No coordinator** — no single point of failure
- **Concurrent writes** — multiple nodes can write
- **Eventual convergence** — all nodes agree on state

</v-clicks>

</div>
</div>

---

# Events Form a DAG

<DagDiagram />

---
layout: section
---

# Vector Clocks

How do we know what happened before what?

---

# Vector Clocks — Intuition

Each node maintains a counter *per known node*

<VectorClockViz />

---

# Vector Clocks — Partial Order

<div class="grid grid-cols-2 gap-8">
<div>

### Definition

$$VC_1 \leq VC_2 \iff \forall k: VC_1[k] \leq VC_2[k]$$

<v-click>

### Three relationships

| Relationship | Meaning |
|---|---|
| $VC_1 < VC_2$ | $e_1$ **happened before** $e_2$ |
| $VC_1 > VC_2$ | $e_1$ **happened after** $e_2$ |
| $VC_1 \parallel VC_2$ | **concurrent** — no causal relation |

</v-click>

</div>
<div>

<v-click>

### Properties

<v-clicks>

- **Reflexive**: $VC \leq VC$
- **Antisymmetric**: $VC_1 \leq VC_2 \land VC_2 \leq VC_1 \implies VC_1 = VC_2$
- **Transitive**: $VC_1 \leq VC_2 \land VC_2 \leq VC_3 \implies VC_1 \leq VC_3$
- **Merge** is commutative: $\text{merge}(a, b) = \text{merge}(b, a)$
- **Merge** is idempotent: $\text{merge}(a, a) = a$

</v-clicks>

</v-click>

</div>
</div>

---
layout: section
---

# Deterministic Total Ordering

Everybody agrees, every time

---

# From Partial to Total Order

We need a **deterministic total order** that *every node computes identically*

<v-click>

### The tiebreaker rule

$$\text{order}(e) = \Big(\sum_{k} VC(e)[k],\;\; \text{origin}(e),\;\; \text{seq}(e)\Big)$$

</v-click>

<v-click>

| Priority | Criterion | Intuition |
|---|---|---|
| 1st | $\sum VC$ (ascending) | Fewer causal dependencies → earlier |
| 2nd | Origin node UUID | Deterministic tiebreaker across nodes |
| 3rd | Sequence number | Per-origin ordering |

</v-click>

<v-click>

### Mathematical guarantees

- **Totality**: every pair of events has a defined order
- **Antisymmetry**: $a \leq b \land b \leq a \implies a = b$
- **Transitivity**: $a \leq b \land b \leq c \implies a \leq c$
- *Formally verified in Lean 4 + TLA+*

</v-click>

---

# DAG → Deterministic Linear Order

<TotalOrder />

---
layout: section
---

# The Eve-Flavored Commanded

Same components, new guarantees

---

# Aggregates — Same Pattern, New Envelope

```elixir
defmodule BankAccount do
  use Eve.Aggregate

  defstruct [:balance]

  def execute(%BankAccount{balance: b}, %Withdraw{amount: a}) when b >= a do
    {:ok, [%MoneyWithdrawn{amount: a}]}
  end

  def apply(%BankAccount{} = state, %MoneyWithdrawn{amount: a}) do
    %{state | balance: state.balance - a}
  end
end
```

<v-click>

The `handle/2` and `apply/2` stay the same — the magic is in **what wraps the event**.

</v-click>

---

# The Event Envelope

Events carry their **causal context**

<v-click>

```elixir
%Eve.Event{
  id: "evt-abc123",
  sequence: 3,                            # per-origin counter
  origin_node: "node-A",                  # which node created this
  vector_clock: %{"node-A" => 3, "node-B" => 1},  # causal state
  aggregate_id: "account-42",
  payload: %MoneyWithdrawn{amount: 50},
  created_at: ~U[2026-04-02 10:30:00Z],
  content_hash: <<0xAB, 0xCD, ...>>,      # BLAKE3 integrity
  signature: "ed25519:..."                 # cryptographic proof
}
```

</v-click>

<v-click>

<div class="mt-4 text-lg">

The **vector clock** tells every node *exactly* what this event knew about when it was created.

</div>

</v-click>

---

# Write-Gated Execution

A node can only write if it's caught up

```elixir
# Only executes if caught up to common frontier
case Eve.execute(node, %Withdraw{amount: 50}, aggregate_id: account_id) do
  {:ok, events} ->
    # Events created with current vector clock
    # Broadcast to peers via sync protocol

  {:error, :not_caught_up} ->
    # Node is behind — must sync first
    # Prevents "stale writes" on slow nodes
end
```

<v-click>

### Common Frontier

The **component-wise minimum** across all connected peers:

$$\text{common\_frontier}[k] = \min_{p \in \text{peers}} \text{frontier}_p[k]$$

A node must have *at least* these events before writing.

</v-click>

---
layout: section
---

# Projections Without CRDTs

The key insight

---

# Why Projections Don't Need to Be CRDTs

<div class="grid grid-cols-2 gap-8">
<div>

### CRDTs require

<v-clicks>

- **Commutativity**: $f(a, b) = f(b, a)$
- **Associativity**: $f(a, f(b, c)) = f(f(a, b), c)$
- **Idempotency**: $f(a, a) = a$
- Designed for **unordered** concurrent operations

</v-clicks>

</div>
<div>

### Eve projections require

<v-clicks>

- **Determinism**: same input → same output
- That's... basically it.

</v-clicks>

</div>
</div>

<v-click>

<div class="mt-8 text-center text-xl">

Because Eve guarantees a <strong>deterministic total order</strong>,<br/>
projections just need to be <strong>pure functions of ordered events</strong>.

$$\forall\, n_i, n_j:\; \text{events}(n_i) = \text{events}(n_j) \implies \text{state}(n_i) = \text{state}(n_j)$$

</div>

</v-click>

---

# A Simple Projection

```elixir
defmodule AccountBalance do
  use Eve.Projection

  # Not a CRDT — just a deterministic function!
  def apply(state, %MoneyWithdrawn{amount: a}) do
    %{state | balance: state.balance - a}
  end

  def apply(state, %MoneyDeposited{amount: a}) do
    %{state | balance: state.balance + a}
  end
end
```

<v-click>

### What makes this work

| Guarantee | Provided by |
|---|---|
| Events arrive in **total order** | Eve's deterministic ordering |
| **Same events** on all nodes | Sync protocol + causal frontier |
| `apply/2` is **deterministic** | Developer's responsibility |
| Result: **identical state** everywhere | Mathematical certainty |

</v-click>

---

# Aggregate Rebuild Flow

<AggregateFlow />

---
layout: section
---

# Sync & Convergence

How nodes find each other and agree

---

# The Sync Protocol

<SyncFlow />

---

# Causal Frontier

Tracking what we *contiguously* have from each origin

```elixir
%CausalFrontier{
  contiguous: %{"node-A" => 5, "node-B" => 3},  # have ALL events 1..N
  above: %{"node-B" => [5, 7]}                   # out-of-order, buffered
}
```

<v-click>

### Why contiguous?

<v-clicks>

- Only events with **all prior events** present are safe to apply
- Gaps mean missing causal context
- As gaps fill, the frontier **collapses forward** automatically
- When `above` receives event 4 → frontier jumps to 5 (absorbing buffered 5), then 7 needs 6

</v-clicks>

</v-click>

---

# Convergence Properties

<div class="grid grid-cols-2 gap-8">
<div>

### Why it converges

<v-clicks>

1. All nodes apply events in the **same total order**
2. Aggregates are **deterministic** (replay = same state)
3. Projections are **deterministic** (same events → same output)
4. Sync protocol ensures all nodes **eventually see all events**

</v-clicks>

</div>
<div>

### Key properties

<v-clicks>

- **Merge is idempotent**: receiving the same event twice is harmless
- **Merge is commutative**: order of sync doesn't matter
- **Frontier is monotonic**: it only moves forward
- **Write-gating prevents stale writes**: nodes must be caught up

</v-clicks>

</div>
</div>

<v-click>

<div class="mt-8 text-center concept-card">

**Eventual Consistency Theorem**: Given that all nodes eventually receive all events,
and all nodes apply the same deterministic total ordering,
all nodes converge to identical state.

*Verified with Lean 4 proofs and TLA+ model checking.*

</div>

</v-click>

---
layout: section
---

# Wrapping Up

---

# What We Gain

<div class="grid grid-cols-2 gap-8">
<div>

### Properties

<v-clicks>

- **Local-first** — full functionality offline
- **No coordinator** — no single point of failure
- **Concurrent writes** — vector clocks track causality
- **Deterministic convergence** — not eventual "maybe"
- **Formally verified** — Lean 4 + TLA+ proofs
- **Cryptographic integrity** — Ed25519 + BLAKE3

</v-clicks>

</div>
<div>

### Developer Experience

<v-clicks>

- Same `handle/2` + `apply/2` pattern
- Projections are just deterministic functions
- No CRDT expertise required
- Write-gating protects against stale writes
- Sync protocol handles the complexity

</v-clicks>

</div>
</div>

---
layout: center
---

# Commanded, but for the distributed world.

<div class="mt-8 text-lg opacity-70 text-center">

Same familiar patterns. <br/>
New mathematical guarantees. <br/>
No coordinator required.

</div>

<div class="mt-12 text-sm opacity-50 text-center">

Thank you!

</div>
