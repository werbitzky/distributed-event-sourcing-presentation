---
theme: seriph
title: "Beyond Commanded: Distributed Event Sourcing with Vector Clocks"
info: |
  A paradigm shift from single-node event sourcing to distributed,
  local-first event sourcing with vector clocks and deterministic convergence.
highlighter: shiki
drawings:
  persist: false
transition: fade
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

<div class="mt-8 flex justify-center items-start gap-16">
  <div class="flex flex-col items-center gap-2">
    <div class="text-cyan font-bold text-lg">Node A</div>
    <div class="border border-cyan/30 rounded-lg px-6 py-3 bg-cyan/5">
      Withdraw $50
    </div>
  </div>
  <div class="flex flex-col items-center gap-2 mt-8">
    <div class="text-3xl text-pink font-bold">???</div>
  </div>
  <div class="flex flex-col items-center gap-2">
    <div class="text-orange font-bold text-lg">Node B</div>
    <div class="border border-orange/30 rounded-lg px-6 py-3 bg-orange/5">
      Withdraw $30
    </div>
  </div>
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

- **Aggregate** — domain entity that enforces business rules via `execute/2` (decide) and `apply/2` (mutate state)
- **Command** — an intent to change state ("withdraw $50")
- **Event** — an immutable fact that something happened ("money was withdrawn")
- **Projection** — a read model built by *handling* events (writes to a database — has side effects!)

</v-clicks>

<v-click>

```elixir
defmodule BankAccount do
  defstruct [:balance]

  # Aggregate: execute decides, apply mutates
  def execute(%BankAccount{balance: b}, %Withdraw{amount: a}) when b >= a do
    %MoneyWithdrawn{amount: a}
  end

  def apply(%BankAccount{} = state, %MoneyWithdrawn{amount: a}) do
    %{state | balance: state.balance - a}
  end
end
```

</v-click>

---

# Projections in Commanded

Projections are **not pure functions** — they write to read models and have side effects

```elixir
defmodule AccountBalanceProjector do
  use Commanded.Projections.Ecto,
    application: BankApp,
    repo: BankApp.Repo,
    name: "account_balance"

  # Projections use handle/2, not apply/2
  project %MoneyWithdrawn{amount: a}, metadata, fn multi ->
    Ecto.Multi.update(multi, :balance,
      AccountBalance.changeset(metadata.aggregate_id, %{balance_delta: -a}))
  end
end
```

<v-click>

<div class="mt-4 concept-card">

**Key difference from aggregates**: projections can't just be "replayed" — they need to be **torn down** (tables truncated) and **rebuilt from scratch** by replaying all events. Snapshots can help performance, but the rebuild is the source of truth.

</div>

</v-click>

---

# Commanded Architecture

Single node, sequential processing

<div class="border border-slate-600 rounded-xl p-6 bg-slate-800/50 mt-2">
  <div class="text-center text-slate-400 font-bold mb-4 text-lg">Commanded</div>
  <div class="flex items-center justify-center gap-3 mb-4">
    <div class="border border-cyan/40 rounded-lg px-3 py-1.5 text-cyan text-sm">Command</div>
    <span class="text-slate-500">&#x2192;</span>
    <div class="border border-purple/40 rounded-lg px-3 py-1.5 text-purple text-sm">Aggregate</div>
    <span class="text-slate-500">&#x2192;</span>
    <div class="border border-orange/40 rounded-lg px-3 py-1.5 text-orange text-sm">Events</div>
    <span class="text-slate-500">&#x2192;</span>
    <div class="border border-pink/40 rounded-lg px-3 py-1.5 text-pink text-sm">EventStore</div>
    <span class="text-slate-500">&#x2192;</span>
    <div class="border border-green/40 rounded-lg px-3 py-1.5 text-green text-sm">Projections</div>
  </div>
  <div class="flex items-center justify-center gap-2 text-sm text-slate-400">
    <span>&#x26A1; One process per aggregate</span>
    <span class="text-slate-600">|</span>
    <span>&#x26A1; Sequential event numbers</span>
    <span class="text-slate-600">|</span>
    <span>&#x26A1; Single source of truth</span>
  </div>
</div>

<v-click>

<div class="mt-4 text-xl text-center">
This works great... <strong>with one server.</strong> 🎉<br/>
<span class="text-sm opacity-60">(Spoiler: we're about to ruin everything by adding more servers.)</span>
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

- **Local-first** — the app works fully offline, syncs when it can. Your phone, your laptop, a server — each is a full peer.
- **No coordinator** — no single point of failure
- **Concurrent writes** — multiple nodes can write at the same time
- **Eventual convergence** — all nodes *eventually* agree on the same state

</v-clicks>

</div>
</div>

---

# What Is a DAG?

A **Directed Acyclic Graph** — sounds like a PhD thesis, but it's just a family tree &#x1F333;

<v-clicks>

- **Directed**: arrows only point one way (from cause to effect)
- **Acyclic**: no loops — you can't be your own grandparent
- **Graph**: dots connected by lines

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

In our world: each **event is a dot**, and the **arrows show what that event knew about** when it was created. If event B has an arrow from event A, then B's creator had already seen A.

Events with **no arrow between them**? They were created independently — neither knew about the other. We call these **concurrent**.

</div>

</v-click>

---

# Events Form a DAG

```mermaid {scale: 0.85}
graph LR
    A1["A₁ {A:1}"]:::nodeA --> A2["A₂ {A:2}"]:::nodeA
    A2 --> A3["A₃ {A:3,B:2}"]:::nodeA
    B1["B₁ {B:1}"]:::nodeB --> B2["B₂ {A:2,B:2}"]:::nodeB
    A2 -.->|synced| B2
    B2 -.->|synced| A3

    classDef nodeA fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef nodeB fill:#ea580c,stroke:#f97316,stroke-width:2px,color:#fff
```

<v-click>

<div class="mt-2 text-center">

**A₂** and **B₁** are <span class="text-pink font-bold">concurrent</span> — neither knew about the other when created.
Dashed lines show where nodes **synced** and became aware of each other's events.

</div>

</v-click>

---
layout: section
---

# Causality

The only thing that matters is what you've *seen*

---

# The Key Insight

<v-clicks>

- In a distributed system, **there is no global clock**. Physical time is unreliable — clocks drift, networks have latency, and NTP is not your friend. &#x23F0;&#xFE0F;
- The *only* way a node can learn about another node is by **receiving a message** from it.
- If Node B has never heard from Node A, then from B's perspective, **A's events haven't happened yet**.
- What matters isn't *when* something happened on a wall clock — it's **what the node had seen** when it made its decision.

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

This is Lamport's insight (1978): **causality is defined by communication**.<br/>
Two events are concurrent if neither could have influenced the other — because no message traveled between them.

</div>

</v-click>

---

# From Wall Clocks to Logical Clocks

<v-clicks>

- **Wall clock**: "This happened at 14:03:22" — but whose clock? What about clock skew?
- **Logical clock**: "This happened *after* I saw your event #3" — precise, unforgeable
- A logical clock doesn't measure *time*. It measures **causal knowledge** — what a node had seen.

</v-clicks>

<v-click>

<div class="mt-4">

### What a logical clock answers

| Question | Wall clock | Logical clock |
|---|---|---|
| When did this happen? | 14:03:22 (maybe) | After events X, Y, Z |
| Did A happen before B? | Probably? | **Definitely** (or: they're concurrent) |
| What did the node know? | No idea | **Exactly this** |

</div>

</v-click>

---
layout: section
---

# Vector Clocks

A logical clock that tracks *every* node's knowledge

---

# Vector Clocks — Intuition

Each node keeps a counter **per known node**. When you create an event, you bump your own counter. When you receive events, you take the **component-wise max** — absorbing their knowledge.

<div class="grid grid-cols-2 gap-6 mt-4">
<div>

### Node A's view

| Action | Clock |
|---|---|
| Create A₁ | `[A:1, B:0]` |
| Create A₂ | `[A:2, B:0]` |
| Sync ← B | `[A:2, B:2]` |

</div>
<div>

### Node B's view

| Action | Clock |
|---|---|
| Create B₁ | `[A:0, B:1]` |
| Sync ← A | `[A:2, B:1]` |
| Create B₂ | `[A:2, B:2]` |

</div>
</div>

<v-click>

<div class="mt-4 concept-card text-center">

**merge(a, b)** = component-wise max → `[A: max(2,2), B: max(0,2)]` = `[A:2, B:2]`<br/>
Both nodes end up with the same causal knowledge!

</div>

</v-click>

---

# Vector Clocks — Partial Order

A **partial order** means: some pairs are comparable, but some aren't — like tasks on a Kanban board, some must go in sequence, others can be done in parallel

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

### Definition

$$VC_1 \leq VC_2 \iff \forall k: VC_1[k] \leq VC_2[k]$$

<v-click>

### Three relationships

| Relationship | Meaning |
|---|---|
| $VC_1 < VC_2$ | $e_1$ **happened before** $e_2$ |
| $VC_1 > VC_2$ | $e_1$ **happened after** $e_2$ |
| $VC_1 \parallel VC_2$ | **concurrent** — neither knew about the other |

</v-click>

</div>
<div>

### Properties

<v-clicks>

- Merge is **commutative**: order of merging doesn't matter ($a + b = b + a$)
- Merge is **idempotent**: merging the same thing twice changes nothing (like pressing an elevator button)

</v-clicks>

</div>
</div>

---
layout: section
---

# Deterministic Total Ordering

Everybody agrees, every time

---

# From Partial to Total Order

A **partial order** leaves some events side-by-side (concurrent). But to **replay** events — feeding them one by one through `apply/2` to rebuild state — we need a **total order**: a single queue where *every* event has a definite position, like a playlist.

<v-click>

### The tiebreaker rule

$$\text{order}(e) = \Big(\sum_{k} VC(e)[k],\;\; \text{origin}(e),\;\; \text{seq}(e)\Big)$$

</v-click>

<v-click>

| Priority | Criterion | Intuition |
|---|---|---|
| 1st | $\sum VC$ (ascending) | Events that knew about less come first |
| 2nd | Origin node UUID | Deterministic tiebreaker across nodes |
| 3rd | Sequence number | Per-origin ordering |

</v-click>

<v-click>

This gives us a mathematically proven strict total order: **every pair is ordered**, and **every node computes the same order** independently.

</v-click>

---

# DAG → Deterministic Linear Order

```mermaid {scale: 0.75}
graph LR
    subgraph dag["DAG (partial order)"]
        A1["A₁ Σ=1"]:::nodeA --> A2["A₂ Σ=2"]:::nodeA
        B1["B₁ Σ=1"]:::nodeB --> B2["B₂ Σ=4"]:::nodeB
        A2 -.-> B2
        A2 --> A3["A₃ Σ=5"]:::nodeA
        B2 -.-> A3
    end

    subgraph total["Total order"]
        T1["1. A₁"]:::nodeA
        T2["2. B₁"]:::nodeB
        T3["3. A₂"]:::nodeA
        T4["4. B₂"]:::nodeB
        T5["5. A₃"]:::nodeA
        T1 --> T2 --> T3 --> T4 --> T5
    end

    classDef nodeA fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef nodeB fill:#ea580c,stroke:#f97316,stroke-width:2px,color:#fff
```

<v-click>

<div class="text-center mt-2">

A₁ and B₁ both have Σ=1 → tiebreak by origin UUID → A < B → A₁ comes first.<br/>
**Every node computes this exact same order. No coordination needed.**

</div>

</v-click>

---

# Concurrent Groups & Domain Conflicts

The DAG reveals which events were **concurrent** — created without knowledge of each other

<v-click>

<div class="mt-2 concept-card">

**Example**: Node A withdraws $50, Node B withdraws $30 — concurrently. Balance was $60. In sequential Commanded, only one would succeed. But here, *both* nodes thought they had $60.

</div>

</v-click>

### How does the domain resolve this?

<v-clicks>

- The **total order** picks a deterministic winner — same on every node
- During **aggregate replay**, concurrent events are applied in that fixed order
- The aggregate's `execute/2` can **inspect the vector clock** to detect concurrency
- Domain-specific strategies: *last-writer-wins*, *merge both*, *reject if concurrent and conflicting*
- Because you can identify the concurrent group in the DAG, you can **skip or compensate** an entire branch if the domain says so

</v-clicks>

---
layout: section
---

# Introducing Disco 🪩

***Dis**tributed **Co**nsensus — also: everyone dances to the same beat*

---

# What Is Disco?

An **imaginary redesign** of Commanded for the distributed world

<div class="text-sm opacity-60 mt-1">

(Disco doesn't exist as a library — this is a thought experiment. The concepts are real, the Elixir API is made up.) 🕺

</div>

<v-clicks>

- Same vocabulary: **aggregates, commands, events, projections**
- But events carry **vector clocks** — their causal context
- Every node computes the **same deterministic total order**
- No coordinator. No leader election. No single point of failure.

</v-clicks>

<v-click>

<div class="mt-6 concept-card">

**Why "Disco"?** Short for **dis**tributed **co**nsensus. But also — imagine a dance floor with no DJ. Each dancer moves to their own rhythm. But the music propagates. Eventually, everyone hears the same tracks in the same order, and the whole floor is in sync. No choreographer required. 🪩

</div>

</v-click>

---

# Aggregates — Same Pattern, New Envelope

```elixir
defmodule BankAccount do
  use Disco.Aggregate

  defstruct [:balance]

  # execute/2 decides what events to emit — same as Commanded
  def execute(%BankAccount{balance: b}, %Withdraw{amount: a}) when b >= a do
    %MoneyWithdrawn{amount: a}
  end

  # apply/2 mutates state — must not fail, same as Commanded
  def apply(%BankAccount{} = state, %MoneyWithdrawn{amount: a}) do
    %{state | balance: state.balance - a}
  end
end
```

<v-click>

The `execute/2` and `apply/2` stay the same — the magic is in **what wraps the event**.

</v-click>

---

# The Event Envelope

Events carry their **causal context**

<v-click>

```elixir
%Disco.Event{
  id: "evt-abc123",
  sequence: 3,                            # per-origin counter
  origin_node: "node-A",                  # which node created this
  vector_clock: %{"node-A" => 3, "node-B" => 1},  # causal state
  aggregate_id: "account-42",
  payload: %MoneyWithdrawn{amount: 50},
  created_at: ~U[2026-04-02 10:30:00Z],
  content_hash: <<0xAB, 0xCD, ...>>,      # fingerprint of the content
  signature: "ed25519:..."                 # proves who wrote it
}
```

</v-click>

<v-click>

<div class="mt-2 concept-card">

**BLAKE3** (content_hash) — a cryptographic hash function. Like a fingerprint: any change to the event, no matter how small, produces a completely different hash. Detects corruption or tampering. **Ed25519** (signature) — a digital signature scheme. Like a wax seal on a letter: proves which node wrote it and that nobody altered it in transit. Each node signs with a secret key; others verify with its public key.

Together: BLAKE3 gives **integrity** (nothing changed), Ed25519 gives **authenticity** (I know who wrote this). In a system with no central authority, this is how nodes trust each other's events.

</div>

</v-click>

---

# Write-Gated Execution

A node can only write if it's caught up

```elixir
case Disco.execute(node, %Withdraw{amount: 50}, aggregate_id: account_id) do
  {:ok, events} ->
    # Events stamped with current vector clock
    # Broadcast to peers via sync protocol

  {:error, :not_caught_up} ->
    # Node is behind — must sync first
    # Prevents "stale writes" on slow nodes
end
```

<v-click>

### Common Frontier

A **frontier** is a summary of how far a node has progressed — which events it has seen from each origin. Think of it as a bookmark per author: "I've read up to chapter 5 from Node A, chapter 3 from Node B."

The **common frontier** is the component-wise minimum across all connected peers — the "everyone has *at least* read this far" watermark:

$$\text{common\_frontier}[k] = \min_{p \in \text{peers}} \text{frontier}_p[k]$$

</v-click>

---
layout: section
---

# CRDTs vs Total Order

Where does the complexity live?

---

# What Are CRDTs?

**Conflict-free Replicated Data Types** — data structures designed to be merged without coordination

<v-click>

Think of a shared Google Doc: multiple people type at the same time, and their changes merge automatically. CRDTs achieve this by requiring strict mathematical properties on every operation:

</v-click>

<v-clicks>

- **Commutative**: order doesn't matter — $f(a, b) = f(b, a)$, like adding numbers
- **Associative**: grouping doesn't matter — $f(a, f(b, c)) = f(f(a, b), c)$
- **Idempotent**: doing it twice is the same as once — like pressing an elevator button

</v-clicks>

<v-click>

<div class="mt-4 text-lg text-center">

CRDTs guarantee convergence by constraining <strong>every operation</strong>.<br/>
But what if we could centralize those constraints?

</div>

</v-click>

---

# The Honest Tradeoff

The complexity doesn't disappear — it *moves*

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

### CRDTs: complexity in every data structure

<v-clicks>

- Every operation must be commutative, associative, idempotent
- Hard to design — try building a CRDT shopping cart
- But once designed: **zero coordination needed**
- Works with completely unordered operations

</v-clicks>

</div>
<div>

### Total order: complexity in the engine + domain

<v-clicks>

- The engine provides the hard part: vector clocks, deterministic ordering, sync
- The engine *itself* is CRDT-like — merge is commutative & idempotent, frontier is monotonic
- Individual projections don't need CRDT properties
- **But**: the developer must design domain logic that produces correct results when concurrent events replay in a fixed order

</v-clicks>

</div>
</div>

<v-click>

<div class="mt-4 concept-card text-center">

CRDTs = complexity in every data structure, no infrastructure needed.<br/>
Total order = complexity centralized in the engine, but **domain design for concurrent correctness is on you**.

</div>

</v-click>

---

# The Developer's Burden

Concurrency doesn't go away — it becomes a **domain design problem** &#x1F3CB;&#xFE0F;

<v-click>

<div class="concept-card mt-2">

**Example**: Balance is $60. Node A withdraws $50, Node B withdraws $30 — concurrently. Neither knew about the other.

- **With a CRDT**: you'd need a specially designed counter that handles concurrent decrements safely — constraining the data structure itself
- **With total order**: both events are replayed in a fixed order. The second `execute/2` sees $10 balance and must decide: reject? allow overdraft? emit a corrective event that reverses the damage?

</div>

</v-click>

### This is NOT free

<v-clicks>

- The aggregate's `execute/2` must be **designed** for concurrent replay scenarios
- The developer chooses the conflict strategy: *last-writer-wins*, *merge*, *reject*, *compensate*
- Concurrent groups are visible in the DAG — the domain can inspect them
- The tradeoff: you reason about concurrency in **business terms** (what should the bank do?) rather than **algebraic terms** (is this operation commutative?)

</v-clicks>

---

# Projections in Disco

Just like Commanded: projections `handle` events and write to read models — they have **side effects**. The requirement: given the same events in the same total order, produce the same read model. Determinism is the contract, but designing for concurrent correctness is the real work.

```elixir
defmodule AccountBalanceProjector do
  use Disco.Projection, repo: BankApp.Repo

  project %MoneyWithdrawn{amount: a}, metadata, fn multi ->
    Ecto.Multi.update(multi, :balance,
      AccountBalance.changeset(metadata.aggregate_id, %{balance_delta: -a}))
  end
end
```

<v-click>

### Rebuild guarantees

- When events arrive out of order or a concurrent branch merges, projections are **torn down and rebuilt** in the correct total order
- Same events + same order → **identical read model** on every node
- Per-aggregate incremental rebuilds as an optimization

</v-click>

---

# Aggregate Rebuild Flow

```mermaid {scale: 0.8}
graph LR
    ES["Event Store<br/>(unordered)"]:::store --> SO["Sort by<br/>total order"]:::sort
    SO --> R["Replay through<br/>apply/2"]:::replay
    R --> P["Update<br/>projection"]:::proj

    classDef store fill:#6d28d9,stroke:#a855f7,stroke-width:2px,color:#fff
    classDef sort fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef replay fill:#db2777,stroke:#ec4899,stroke-width:2px,color:#fff
    classDef proj fill:#16a34a,stroke:#22c55e,stroke-width:2px,color:#fff
```

<v-click>

<div class="mt-4 text-center text-lg">

**Same events + same total order = identical state on every node**

</div>

</v-click>

---
layout: section
---

# Sync & Convergence

How nodes find each other and agree

---

# What Is Gossip?

In distributed systems, **gossip** (or **epidemic protocol**) is how nodes share what they know — the same way a rumor spreads at a party

<v-clicks>

- Each node periodically picks a peer and says: "here's how far I've read" (its **frontier** — a bookmark per origin)
- The peer compares: "you're missing some of mine, I'm missing some of yours"
- They exchange what the other is missing — then both know more
- This spreads **like an epidemic**: one node tells two, those two tell four, and soon *everyone* has heard everything — no central broadcaster needed

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

**Why gossip?** No central broker. No leader election. Nodes can join and leave freely. If a node goes offline and comes back, it just gossips with whoever is around and catches up. Like showing up late to a party — someone will fill you in. &#x1F37B;

</div>

</v-click>

---

# The Sync Protocol

Gossip in action: nodes exchange **frontiers**, then send the events the other is missing

```mermaid {scale: 0.75}
sequenceDiagram
    participant A as Node A
    participant B as Node B

    Note over A,B: 1. Gossip — exchange frontiers
    A->>B: State [frontier: A:3]
    B->>A: State [frontier: B:2]
    Note over A,B: 2. Compare — each is missing the other's events
    A->>B: EventBatch [A₁, A₂, A₃]
    B->>A: EventBatch [B₁, B₂]
    Note over A: 3. Validate each event, advance frontier
    Note over B: 3. Validate each event, advance frontier
    Note over A,B: ✓ Both now have frontier [A:3, B:2] — Converged!
```

---

# Causal Frontier

The frontier tracks what we have from each origin — but only the **contiguous** part (no gaps). Think of reading a book series: you've read volumes 1 through 5, so your frontier is 5. If you have volume 7 but not 6, you can't move forward yet.

```elixir
%CausalFrontier{
  contiguous: %{"node-A" => 5, "node-B" => 3},  # have ALL events 1..5 from A, 1..3 from B
  above: %{"node-B" => [5, 7]}                   # have 5 and 7, but missing 4 and 6
}
```

### Why does the gap matter?

<v-clicks>

- Only events with **all prior events** present are safe to apply — you might miss context
- As missing events arrive, the frontier **collapses forward** automatically
- When event 4 from B arrives → frontier jumps to 5 (absorbing the buffered 5), then waits for 6

</v-clicks>

---

# Convergence Properties

<div class="grid grid-cols-2 gap-8">
<div>

### Why it converges

<v-clicks>

1. All nodes apply events in the **same total order**
2. Aggregates are **deterministic** (replay = same state)
3. Projections are **deterministic** (same events → same read model)
4. Sync protocol ensures all nodes **eventually see all events**

</v-clicks>

</div>
<div>

### Key properties

<v-clicks>

- **Idempotent merge**: receiving the same event twice changes nothing
- **Commutative merge**: order of syncing doesn't matter
- **Monotonic frontier**: only moves forward, never backwards — like a ratchet
- **Write-gating**: nodes must be caught up before they can write

</v-clicks>

</div>
</div>

<v-click>

<div class="mt-6 text-center concept-card">

**Eventual Consistency**: Given that all nodes eventually receive all events, and all nodes apply the same deterministic total ordering, all nodes converge to identical state. This is mathematically proven — not a hope, a guarantee.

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
- **Mathematically grounded** — proven properties
- **Cryptographic integrity** — Ed25519 + BLAKE3

</v-clicks>

</div>
<div>

### Developer Experience

<v-clicks>

- Same `execute/2` + `apply/2` aggregate pattern
- Projections still `handle` events with side effects
- No CRDT expertise required
- Domain conflict resolution via DAG inspection
- Write-gating protects against stale writes
- Sync protocol handles the complexity

</v-clicks>

</div>
</div>

---
layout: center
---

# Commanded, but for the distributed world. 🪩

<div class="mt-8 text-lg opacity-70 text-center">

Same familiar patterns. <br/>
New mathematical guarantees. <br/>
No DJ required — just Disco.

</div>

<div class="mt-8 text-sm opacity-50 text-center">

(Remember: Disco is imaginary. The math and concepts are real.<br/>
If someone actually builds this for Elixir, please call it Disco.)

</div>

<div class="mt-6 text-sm opacity-50 text-center">

Thank you!

</div>
