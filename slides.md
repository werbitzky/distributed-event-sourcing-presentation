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

# Beyond Commanded 🪩

## A Disco Story About Distributed Event Sourcing

<div class="abs-br m-6 text-sm opacity-50">
  Featuring vector clocks, gossip, and questionable dance moves
</div>

---
layout: section
---

# Act I — The Golden Age

*In which DJ Commanded keeps the dance floor in perfect sync*

---

# Meet DJ Commanded

One club. One DJ. One playlist. Everyone dances to the same beat.

<div class="border border-slate-600 rounded-xl p-6 bg-slate-800/50 mt-4">
  <div class="text-center text-slate-400 font-bold mb-4 text-lg">🎧 DJ Commanded's Setup</div>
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

---

# The Commanded Model

The components every Elixir developer knows

<v-clicks>

- **Aggregate** — enforces business rules via `execute/2` (decide) and `apply/2` (mutate state)
- **Command** — an intent to change state ("withdraw $50")
- **Event** — an immutable fact ("money was withdrawn")
- **Projection** — a read model built by *handling* events — writes to databases, has side effects

</v-clicks>

<v-click>

```elixir
defmodule BankAccount do
  defstruct [:balance]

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

# Projections: The Scoreboard

Projections are **not pure functions** — they write to read models and have side effects. They use `handle/2` (via the `project` macro), not `apply/2`.

```elixir
defmodule AccountBalanceProjector do
  use Commanded.Projections.Ecto,
    application: BankApp, repo: BankApp.Repo, name: "account_balance"

  project %MoneyWithdrawn{amount: a}, metadata, fn multi ->
    Ecto.Multi.update(multi, :balance,
      AccountBalance.changeset(metadata.aggregate_id, %{balance_delta: -a}))
  end
end
```

<v-click>

<div class="mt-4 concept-card">

**Key difference from aggregates**: projections can't just be "replayed" — they need to be **torn down** (tables truncated) and **rebuilt from scratch**. The rebuild from the event log is the source of truth.

</div>

</v-click>

---
layout: center
---

# Life is good. DJ Commanded has it all under control. 🎉

<v-click>

<div class="mt-8 text-2xl text-center opacity-70">

...until the club gets too popular.

</div>

</v-click>

---
layout: section
---

# Act II — The Club Expands

*In which we open new dance floors and immediately regret it*

---

# The Problem With Multiple Floors

The club opens Floor B across town. And Floor C on someone's phone. Now there's no single DJ.

<div class="grid grid-cols-2 gap-8 mt-4">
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

- **Local-first** — each floor works independently, even offline. Your phone, your laptop, a server — each is a full peer.
- **No coordinator** — no single point of failure
- **Concurrent writes** — multiple floors can play at the same time
- **Eventual convergence** — all floors *eventually* play the same playlist

</v-clicks>

</div>
</div>

---

# The Fundamental Problem: Diverging Timelines

When one DJ runs the show, there's one timeline. Everyone agrees on what happened and in what order. But the moment you have two independent floors...

<v-clicks>

- Each floor has its own **timeline** — its own sequence of events
- These timelines **diverge** the moment the floors stop talking to each other
- Each floor makes decisions based on **its own version of reality** — which may be incomplete or outdated
- When the floors reconnect, their timelines must be **reconciled** — but they might contradict each other

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

This is *the* fundamental problem of distributed systems: **there is no single timeline**. Every node lives in its own present, with its own partial view of the past. The question is: when these parallel realities collide, how do you merge them into one story everyone agrees on?

</div>

</v-click>

---
layout: center
---

# The Collision 💥

<v-click>

<div class="mt-4 text-lg text-center opacity-80 mb-8">
Floor A and Floor B have been operating independently. Balance was $60.<br/>
Now they reconnect...
</div>

<div class="flex justify-center items-start gap-16">
  <div class="flex flex-col items-center gap-2">
    <div class="text-cyan font-bold text-lg">Floor A's timeline</div>
    <div class="border border-cyan/30 rounded-lg px-6 py-3 bg-cyan/5">
      Withdrew $50 → balance is $10
    </div>
  </div>
  <div class="flex flex-col items-center gap-2 mt-8">
    <div class="text-3xl text-pink font-bold">💥</div>
  </div>
  <div class="flex flex-col items-center gap-2">
    <div class="text-orange font-bold text-lg">Floor B's timeline</div>
    <div class="border border-orange/30 rounded-lg px-6 py-3 bg-orange/5">
      Withdrew $30 → balance is $30
    </div>
  </div>
</div>

</v-click>

<v-click>

<div class="mt-6 text-xl text-center opacity-80">
Both timelines are valid. Both floors acted correctly with the information they had.<br/>
But they <strong>can't both be right</strong>. This is the conflict.
</div>

</v-click>

---

# How Do You Resolve Diverging Timelines?

Every distributed system must answer this question. The approaches differ:

<v-clicks>

- **Avoid the problem**: use a single coordinator (Commanded's approach — but now it's a bottleneck and a single point of failure)
- **Last write wins**: pick whoever's timestamp is later (simple, but you lose data — and whose clock do you trust?)
- **CRDTs**: design every data structure so merging is always safe (powerful, but constrains what you can build)
- **Deterministic total order**: agree on a single merged timeline that every node can compute independently — then replay everything in that order

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

The last approach is what we'll explore. It doesn't avoid conflict — it gives every node the same, deterministic way to resolve it. The timelines don't need to agree in real-time. They just need to converge to the same story *eventually*.

</div>

</v-click>

---
layout: section
---

# Act III — The Science of Rhythm

*In which we learn that timing is an illusion, but messages are real*

---

# The Key Insight

<v-clicks>

- In a distributed club, **there is no master clock**. Each floor's clock drifts. NTP is not your friend.
- The *only* way Floor B can know what Floor A played is by **receiving a message** from it.
- If Floor B hasn't heard from Floor A, then from B's perspective, **A's tracks haven't been played yet**.
- What matters isn't *when* a track played — it's **what the floor had heard** when it made its choice.

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

Lamport's insight (1978): **causality is defined by communication**.<br/>
Two events are concurrent if neither could have influenced the other — no message traveled between them.

</div>

</v-click>

---

# From Wall Clocks to Logical Clocks

<v-clicks>

- **Wall clock**: "This track played at 14:03:22" — but whose clock?
- **Logical clock**: "This track played *after* I heard your track #3" — precise, unforgeable
- A logical clock doesn't measure *time*. It measures **causal knowledge** — what a floor had heard.

</v-clicks>

<v-click>

### What a logical clock answers

| Question | Wall clock | Logical clock |
|---|---|---|
| When did this happen? | 14:03:22 (maybe) | After events X, Y, Z |
| Did A happen before B? | Probably? | **Definitely** (or: they're concurrent) |
| What did the floor know? | No idea | **Exactly this** |

</v-click>

---

# What Is a DAG?

A **Directed Acyclic Graph** — sounds like a PhD thesis, but it's just a family tree of events 🌳

<v-clicks>

- **Directed**: arrows only point one way (from cause to effect)
- **Acyclic**: no loops — you can't be your own grandparent
- **Graph**: dots connected by lines

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

Each **event is a dot**, and **arrows show what that event knew about** when created. Events with **no arrow between them** were created independently — neither floor knew about the other. We call these **concurrent**.

</div>

</v-click>

---

# Events Form a DAG

```mermaid {scale: 0.85}
graph LR
    A1["A₁ Floor A:1"]:::nodeA --> A2["A₂ Floor A:2"]:::nodeA
    A2 --> A3["A₃ Floor A:3"]:::nodeA
    B1["B₁ Floor B:1"]:::nodeB --> B2["B₂ Floor B:2"]:::nodeB
    A2 -.->|synced| B2
    B2 -.->|synced| A3

    classDef nodeA fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef nodeB fill:#ea580c,stroke:#f97316,stroke-width:2px,color:#fff
```

<v-click>

<div class="mt-2 text-center">

**A₂** and **B₁** are <span class="text-pink font-bold">concurrent</span> — neither floor knew about the other's track.
Dashed lines show where floors **synced** and shared their playlists.

</div>

</v-click>

---

# Vector Clocks — Intuition

Each floor keeps a counter **per known floor**. When you play a track, bump your own counter. When you hear from another floor, take the **component-wise max** — absorbing their knowledge.

<div class="grid grid-cols-2 gap-6 mt-4">
<div>

### Floor A's view

| Action | Clock |
|---|---|
| Play A₁ | `[A:1, B:0]` |
| Play A₂ | `[A:2, B:0]` |
| Sync ← B | `[A:2, B:2]` |

</div>
<div>

### Floor B's view

| Action | Clock |
|---|---|
| Play B₁ | `[A:0, B:1]` |
| Sync ← A | `[A:2, B:1]` |
| Play B₂ | `[A:2, B:2]` |

</div>
</div>

<v-click>

<div class="mt-4 concept-card text-center">

**merge(a, b)** = component-wise max → `[A: max(2,2), B: max(0,2)]` = `[A:2, B:2]`<br/>
Both floors end up with the same knowledge of what's been played!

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
| $VC_1 \parallel VC_2$ | **concurrent** — floors didn't know about each other |

</v-click>

</div>
<div>

### Properties

<v-clicks>

- Merge is **commutative**: order doesn't matter ($a + b = b + a$)
- Merge is **idempotent**: merging the same thing twice changes nothing (like pressing an elevator button)

</v-clicks>

</div>
</div>

---

# The Playlist Problem

A **partial order** leaves some tracks side-by-side (concurrent). But to **replay** events — feeding them one by one through `apply/2` to rebuild state — we need a **total order**: a single playlist where *every* track has a definite position.

<v-click>

### The tiebreaker rule

$$\text{order}(e) = \Big(\sum_{k} VC(e)[k],\;\; \text{origin}(e),\;\; \text{seq}(e)\Big)$$

</v-click>

<v-click>

| Priority | Criterion | Intuition |
|---|---|---|
| 1st | $\sum VC$ (ascending) | Tracks that knew about less come first |
| 2nd | Origin floor UUID | Deterministic tiebreaker |
| 3rd | Sequence number | Per-floor ordering |

</v-click>

<v-click>

This gives us a mathematically proven strict total order: **every pair is ordered**, and **every floor computes the same playlist** independently.

</v-click>

---

# DAG → The Universal Playlist

```mermaid {scale: 0.75}
graph LR
    subgraph dag["DAG (partial order)"]
        A1["A₁ Σ=1"]:::nodeA --> A2["A₂ Σ=2"]:::nodeA
        B1["B₁ Σ=1"]:::nodeB --> B2["B₂ Σ=4"]:::nodeB
        A2 -.-> B2
        A2 --> A3["A₃ Σ=5"]:::nodeA
        B2 -.-> A3
    end

    subgraph total["The Universal Playlist"]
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
**Every floor computes this exact same playlist. No DJ needed.**

</div>

</v-click>

---
layout: section
---

# Act IV — Disco Is Born 🪩

*In which we fire the DJ and let the dance floors self-organize*

---

# What Is Disco?

An **imaginary redesign** of Commanded for the distributed world

<div class="text-sm opacity-60 mt-1">

(Disco doesn't exist as a library — this is a thought experiment. The concepts are real, the Elixir API is made up. But the name is perfect and we're keeping it.) 🕺

</div>

<v-clicks>

- Same vocabulary: **aggregates, commands, events, projections**
- But events carry **vector clocks** — their causal context
- Every floor computes the **same deterministic total order**
- No DJ. No coordinator. No leader election. No single point of failure.

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

**Why "Disco"?** Short for **dis**tributed **co**nsensus. But also — a dance floor with no DJ. Each dancer moves to their own rhythm. The music propagates. Eventually, everyone hears the same tracks in the same order. The whole floor is in sync. No choreographer required.

</div>

</v-click>

---

# Aggregates — Same Moves, New Outfit

```elixir
defmodule BankAccount do
  use Disco.Aggregate

  defstruct [:balance]

  # execute/2 decides — same as Commanded
  def execute(%BankAccount{balance: b}, %Withdraw{amount: a}) when b >= a do
    %MoneyWithdrawn{amount: a}
  end

  # apply/2 mutates — must not fail, same as Commanded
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

Every track on the playlist carries a **backstage pass** — its full causal context

<v-click>

```elixir
%Disco.Event{
  id: "evt-abc123",
  sequence: 3,                            # per-floor counter
  origin_node: "floor-A",                 # which floor played this
  vector_clock: %{"floor-A" => 3, "floor-B" => 1},  # what the floor knew
  aggregate_id: "account-42",
  payload: %MoneyWithdrawn{amount: 50},
  content_hash: <<0xAB, 0xCD, ...>>,      # fingerprint of the content
  signature: "ed25519:..."                 # proves who played it
}
```

</v-click>

<v-click>

<div class="mt-2 concept-card">

**BLAKE3** (content_hash) — a cryptographic fingerprint. Any change, no matter how small, produces a completely different hash. Like a tamper-evident seal. **Ed25519** (signature) — a digital wax seal. Proves which floor created this event and that nobody altered it. Each floor signs with a secret key; others verify with its public key.

Together: BLAKE3 = **integrity** (nothing changed), Ed25519 = **authenticity** (I know who wrote this). In a club with no bouncer, this is how floors trust each other.

</div>

</v-click>

---

# Write-Gated Execution

A floor can only play a new track if it's caught up on what others have played

```elixir
case Disco.execute(floor, %Withdraw{amount: 50}, aggregate_id: account_id) do
  {:ok, events} ->
    # Track stamped with current vector clock
    # Broadcast to other floors

  {:error, :not_caught_up} ->
    # Floor is behind — must sync first
    # No stale tracks on the dance floor!
end
```

<v-click>

### Common Frontier

A **frontier** is a bookmark per floor: "I've heard up to track 5 from Floor A, track 3 from Floor B." The **common frontier** is the minimum across all connected floors — "everyone has *at least* heard this much":

$$\text{common\_frontier}[k] = \min_{p \in \text{peers}} \text{frontier}_p[k]$$

</v-click>

---
layout: section
---

# Act V — The Fine Print

*In which we admit that Disco requires some choreography after all*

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

- The engine provides the hard part: vector clocks, ordering, sync
- The engine *itself* is CRDT-like — merge is commutative & idempotent, frontier is monotonic (only moves forward, like a ratchet)
- Individual projections don't need CRDT properties
- **But**: the developer must design domain logic for concurrent correctness

</v-clicks>

</div>
</div>

<v-click>

<div class="mt-4 concept-card text-center">

CRDTs = complexity in every data structure, no infrastructure needed.<br/>
Total order = complexity centralized in the engine, but **domain choreography is on you**. 💃

</div>

</v-click>

---

# The Developer's Burden

Concurrency doesn't go away — it becomes a **domain design problem**

<v-click>

<div class="concept-card mt-2">

**The overdraft scenario**: Balance is $60. Floor A withdraws $50, Floor B withdraws $30 — concurrently. Neither knew about the other.

- **With a CRDT**: you'd need a specially designed counter that handles concurrent decrements safely
- **With total order**: both events are replayed in a fixed order. The second `execute/2` sees $10 balance and must decide: reject? allow overdraft? emit a corrective event?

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

Just like Commanded: projections `handle` events and write to read models — **side effects included**. The contract: given the same events in the same total order, produce the same read model. Designing for concurrent correctness is the real work.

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
- Same events + same order → **identical read model** on every floor
- Per-aggregate incremental rebuilds as an optimization

</v-click>

---

# Aggregate Rebuild Flow

```mermaid {scale: 0.8}
graph LR
    ES["🗄️ Event Store<br/>(unordered)"]:::store --> SO["📋 Sort by<br/>total order"]:::sort
    SO --> R["🔄 Replay through<br/>apply/2"]:::replay
    R --> P["📊 Update<br/>projection"]:::proj

    classDef store fill:#6d28d9,stroke:#a855f7,stroke-width:2px,color:#fff
    classDef sort fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef replay fill:#db2777,stroke:#ec4899,stroke-width:2px,color:#fff
    classDef proj fill:#16a34a,stroke:#22c55e,stroke-width:2px,color:#fff
```

<v-click>

<div class="mt-4 text-center text-lg">

**Same tracks + same playlist order = identical state on every floor**

</div>

</v-click>

---
layout: section
---

# Act VI — The Gossip Network

*In which dance floors learn to share playlists over drinks*

---

# What Is Gossip?

In distributed systems, **gossip** (or **epidemic protocol**) is how nodes share what they know — the same way a rumor spreads at a party

<v-clicks>

- Each floor periodically picks another floor and says: "here's what I've heard so far" (its **frontier** — a bookmark per origin)
- The other floor compares: "you're missing some of mine, I'm missing some of yours"
- They swap what the other is missing — then both know more
- This spreads **like an epidemic**: one floor tells two, those two tell four, and soon *every floor* has heard everything — no central broadcaster needed

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

**Why gossip?** No central broker. No leader election. Floors join and leave freely. If a floor goes offline and comes back, it just gossips with whoever is around. Like showing up late to a party — someone will fill you in. 🍻

</div>

</v-click>

---

# The Sync Protocol

Gossip in action: floors exchange **frontiers**, then send the tracks the other is missing

```mermaid {scale: 0.75}
sequenceDiagram
    participant A as Floor A 🟦
    participant B as Floor B 🟧

    Note over A,B: 1. Gossip — exchange bookmarks
    A->>B: State [frontier: A:3]
    B->>A: State [frontier: B:2]
    Note over A,B: 2. Compare — each is missing the other's tracks
    A->>B: EventBatch [A₁, A₂, A₃]
    B->>A: EventBatch [B₁, B₂]
    Note over A: 3. Validate, advance frontier
    Note over B: 3. Validate, advance frontier
    Note over A,B: ✓ Both now at [A:3, B:2] — same playlist!
```

---

# Causal Frontier

The frontier tracks what we have from each floor — but only the **contiguous** part (no gaps). Think of reading a book series: you've read volumes 1 through 5, so your frontier is 5. If you have volume 7 but not 6, you can't move forward yet.

```elixir
%CausalFrontier{
  contiguous: %{"floor-A" => 5, "floor-B" => 3},  # all tracks 1..5 from A, 1..3 from B
  above: %{"floor-B" => [5, 7]}                    # have 5 and 7, but missing 4 and 6
}
```

### Why does the gap matter?

<v-clicks>

- Only tracks with **all prior tracks** present are safe to replay — you might miss context
- As missing tracks arrive, the frontier **collapses forward** automatically
- When track 4 from B arrives → frontier jumps to 5 (absorbing buffered 5), then waits for 6

</v-clicks>

---

# Convergence Properties

<div class="grid grid-cols-2 gap-8">
<div>

### Why all floors converge

<v-clicks>

1. All floors apply events in the **same total order**
2. Aggregates are **deterministic** (replay = same state)
3. Projections are **deterministic** (same events → same read model)
4. Gossip ensures all floors **eventually hear all tracks**

</v-clicks>

</div>
<div>

### Key properties

<v-clicks>

- **Idempotent merge**: hearing the same track twice changes nothing
- **Commutative merge**: order of syncing doesn't matter
- **Monotonic frontier**: only moves forward, never backwards — like a ratchet
- **Write-gating**: floors must be caught up before they can play

</v-clicks>

</div>
</div>

<v-click>

<div class="mt-6 text-center concept-card">

**Eventual Consistency**: Given that all floors eventually hear all tracks, and all apply the same deterministic total ordering, all floors converge to the same state. Mathematically proven — not a hope, a guarantee.

</div>

</v-click>

---
layout: section
---

# Finale — The Floor Is Open 🪩

---

# What We Gain

<div class="grid grid-cols-2 gap-8">
<div>

### Properties

<v-clicks>

- **Local-first** — every floor works offline
- **No coordinator** — no single point of failure
- **Concurrent writes** — vector clocks track causality
- **Deterministic convergence** — not eventual "maybe"
- **Mathematically grounded** — proven properties
- **Cryptographic integrity** — tamper-proof events

</v-clicks>

</div>
<div>

### Developer Experience

<v-clicks>

- Same `execute/2` + `apply/2` aggregate pattern
- Projections still `handle` events with side effects
- No CRDT expertise required (but honest about the tradeoffs)
- Domain conflict resolution via DAG inspection
- Write-gating protects against stale writes
- Gossip handles the complexity

</v-clicks>

</div>
</div>

---
layout: center
---

# DJ Commanded can retire.

# The dance floor runs itself now. 🪩

<div class="mt-8 text-lg opacity-70 text-center">

Same familiar dance moves. <br/>
New mathematical guarantees. <br/>
No DJ required — just Disco.

</div>

<div class="mt-8 text-sm opacity-50 text-center">

(Remember: Disco is imaginary. The math and concepts are real.<br/>
If someone actually builds this for Elixir, please call it Disco.)

</div>

<div class="mt-6 text-sm opacity-50 text-center">

Thank you! 🕺

</div>
