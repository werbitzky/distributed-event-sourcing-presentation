---
theme: seriph
title: "Beyond Commanded: Distributed Event Sourcing with Vector Clocks"
info: |
  A paradigm shift from single-node event sourcing to distributed,
  local-first event sourcing with vector clocks and deterministic convergence.
  Told through the medium of disco.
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
  Featuring vector clocks, gossip protocols, and questionable music taste
</div>

---
layout: section
---

# Act I — The Golden Age

*In which DJ Commanded keeps the dance floor in perfect sync*

---

# Meet DJ Commanded

One club. One DJ. One playlist. Every dancer hears the same music in the same order. Paradise.

<v-click>

DJ Commanded's secret? **Event sourcing.** Every track that gets queued is an immutable fact. The playlist is rebuilt by replaying those facts in order. Simple. Elegant. One turntable to rule them all.

</v-click>

<v-click>

<div class="border border-slate-600 rounded-xl p-5 bg-slate-800/50 mt-4">
  <div class="text-center text-slate-400 font-bold mb-3 text-lg">🎧 DJ Commanded's Setup</div>
  <div class="flex items-center justify-center gap-3 mb-3">
    <div class="border border-cyan/40 rounded-lg px-3 py-1.5 text-cyan text-sm">Request</div>
    <span class="text-slate-500">&#x2192;</span>
    <div class="border border-purple/40 rounded-lg px-3 py-1.5 text-purple text-sm">Playlist</div>
    <span class="text-slate-500">&#x2192;</span>
    <div class="border border-orange/40 rounded-lg px-3 py-1.5 text-orange text-sm">TrackQueued</div>
    <span class="text-slate-500">&#x2192;</span>
    <div class="border border-pink/40 rounded-lg px-3 py-1.5 text-pink text-sm">EventStore</div>
    <span class="text-slate-500">&#x2192;</span>
    <div class="border border-green/40 rounded-lg px-3 py-1.5 text-green text-sm">Now Playing 📺</div>
  </div>
  <div class="flex items-center justify-center gap-2 text-sm text-slate-400">
    <span>One process per playlist</span>
    <span class="text-slate-600">|</span>
    <span>Sequential track numbers</span>
    <span class="text-slate-600">|</span>
    <span>Single source of truth</span>
  </div>
</div>

</v-click>

---

# The Commanded Model — In Elixir

<v-clicks>

- **Aggregate** — the playlist. Enforces rules via `execute/2` (can we add this?) and `apply/2` (update state)
- **Command** — a request: "queue Stayin' Alive"
- **Event** — an immutable fact: "Stayin' Alive was queued"
- **Projection** — the "Now Playing" screen. Built by *handling* events. Writes to a database — has side effects!

</v-clicks>

<v-click>

```elixir
defmodule Playlist do
  defstruct tracks: [], max_length: 50

  def execute(%Playlist{tracks: t}, %QueueTrack{title: title}) when length(t) < 50 do
    %TrackQueued{title: title, position: length(t) + 1}
  end

  def apply(%Playlist{tracks: t} = state, %TrackQueued{title: title}) do
    %{state | tracks: t ++ [title]}
  end
end
```

</v-click>

---

# Projections: The "Now Playing" Screen

Projections are **not pure functions** — they write to databases and have side effects. They use `handle/2` (via the `project` macro), not `apply/2`.

```elixir
defmodule NowPlayingProjector do
  use Commanded.Projections.Ecto,
    application: DiscoApp, repo: DiscoApp.Repo, name: "now_playing"

  project %TrackQueued{title: title, position: pos}, _metadata, fn multi ->
    Ecto.Multi.insert(multi, :track, %NowPlaying{title: title, position: pos})
  end
end
```

<v-click>

<div class="mt-4 concept-card">

**Key difference from aggregates**: projections can't just be "replayed" — they need to be **torn down** (tables truncated) and **rebuilt from scratch** by replaying all events.

</div>

</v-click>

---
layout: center
---

# Life is good. DJ Commanded has it all under control. 🎉

<v-click>

<div class="mt-6 text-2xl text-center opacity-70">

The club gets too popular. They open a second floor across town.<br/>
And a third on someone's phone. And DJ Commanded can't be everywhere.

</div>

</v-click>

<v-click>

<div class="mt-4 text-lg text-center opacity-50">

This is where our story takes a dark turn.

</div>

</v-click>

---
layout: section
---

# Act II — The Club Expands

*In which we open new dance floors and everything goes horribly wrong*

---

# The Problem With Multiple Floors

Floor A is downtown. Floor B is across the river. Floor C is on a boat (don't ask). There is no single DJ anymore.

<div class="grid grid-cols-2 gap-8 mt-4">
<div>

### What we lose

<v-clicks>

- No single process per playlist
- No sequential track numbers
- No coordinator to decide what plays next
- No "one true" playlist

</v-clicks>

</div>
<div>

### What we want

<v-clicks>

- **Local-first** — each floor works independently, even offline. The boat has terrible WiFi.
- **No coordinator** — no single point of failure
- **Concurrent writes** — multiple floors queue tracks at the same time
- **Eventual convergence** — all floors *eventually* agree on the same playlist

</v-clicks>

</div>
</div>

---

# Diverging Timelines ⏳

When one DJ runs the show, there's one timeline. Everyone agrees on what was played and in what order. But with two independent floors...

<v-clicks>

- Each floor builds its own **timeline** — its own sequence of tracks
- These timelines **diverge** the moment floors stop talking to each other
- Each floor makes decisions based on **its own version of reality** — which may be incomplete
- When the floors reconnect, their timelines must be **reconciled** — but they might contradict each other

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

This is *the* fundamental problem of distributed systems: **there is no single timeline**. Every floor lives in its own present, with its own partial view of the past. When these parallel realities collide — how do you merge them into one playlist everyone agrees on?

</div>

</v-click>

---
layout: center
---

# The Collision 💥

<v-click>

<div class="mt-2 text-lg text-center opacity-80 mb-6">
Floor A and Floor B have been operating independently all night. The playlist had 10 tracks.<br/>
Now they reconnect...
</div>

<div class="flex justify-center items-start gap-12">
  <div class="flex flex-col items-center gap-2">
    <div class="text-cyan font-bold text-lg">Floor A's reality</div>
    <div class="border border-cyan/30 rounded-lg px-5 py-3 bg-cyan/5 text-center">
      Track 11: Stayin' Alive<br/>
      Track 12: Night Fever
    </div>
  </div>
  <div class="flex flex-col items-center gap-2 mt-8">
    <div class="text-3xl text-pink font-bold">💥</div>
  </div>
  <div class="flex flex-col items-center gap-2">
    <div class="text-orange font-bold text-lg">Floor B's reality</div>
    <div class="border border-orange/30 rounded-lg px-5 py-3 bg-orange/5 text-center">
      Track 11: I Will Survive<br/>
      Track 12: Funkytown
    </div>
  </div>
</div>

</v-click>

<v-click>

<div class="mt-6 text-xl text-center">
Both timelines are valid. Both floors acted correctly with the information they had.<br/>
But track 11 can't be <strong>two songs at once</strong>. This is the conflict.
</div>

</v-click>

---

# How Do You Resolve Diverging Timelines?

Every distributed system must answer this. The approaches differ:

<v-clicks>

- **Avoid the problem**: use a single DJ (Commanded's approach — but now it's a bottleneck and a single point of failure)
- **Last write wins**: whoever queued last gets to keep their track (simple, but you lose songs — and whose clock do you trust?)
- **CRDTs**: design the playlist data structure so merging is always safe (powerful, but constrains what you can build)
- **Deterministic total order**: agree on a single merged timeline that every floor computes independently — then replay everything in that order

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

The last approach is what we'll explore. It doesn't avoid conflict — it gives every floor the same, deterministic way to resolve it. The timelines don't need to agree in real-time. They just need to converge to the same playlist *eventually*.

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

- In a distributed club, **there is no master clock**. Each floor's clock drifts. NTP will betray you.
- The *only* way Floor B can know what Floor A queued is by **receiving a message** from it.
- If Floor B hasn't heard from Floor A, then from B's perspective, **A's tracks don't exist yet**.
- What matters isn't *when* a track was queued — it's **what the floor had heard** when it made its choice.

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

- **Wall clock**: "This track was queued at 23:03:22" — but whose clock? The boat's?
- **Logical clock**: "This track was queued *after* I heard Floor A's track #3" — precise, unforgeable
- A logical clock doesn't measure *time*. It measures **causal knowledge** — what a floor had heard.

</v-clicks>

<v-click>

### What a logical clock answers

| Question | Wall clock | Logical clock |
|---|---|---|
| When was this queued? | 23:03:22 (maybe) | After tracks X, Y, Z |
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

Each **queued track is a dot**, and **arrows show what that floor knew about** when it queued the track. Tracks with **no arrow between them** were queued independently — neither floor knew about the other's choice. We call these **concurrent**.

</div>

</v-click>

---

# Events Form a DAG

```mermaid {scale: 0.85}
graph LR
    A1["🎵 Stayin' Alive"]:::nodeA --> A2["🎵 Night Fever"]:::nodeA
    A2 --> A3["🎵 Le Freak"]:::nodeA
    B1["🎵 I Will Survive"]:::nodeB --> B2["🎵 Funkytown"]:::nodeB
    A2 -.->|synced| B2
    B2 -.->|synced| A3

    classDef nodeA fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef nodeB fill:#ea580c,stroke:#f97316,stroke-width:2px,color:#fff
```

<v-click>

<div class="mt-2 text-center">

**Night Fever** and **I Will Survive** are <span class="text-pink font-bold">concurrent</span> — neither floor knew about the other's pick. Dashed lines show where floors **synced** and shared their playlists.

</div>

</v-click>

---

# Vector Clocks — Intuition

Each floor keeps a counter **per known floor**. Queue a track? Bump your own counter. Hear from another floor? Take the **component-wise max** — absorb their knowledge.

<div class="grid grid-cols-2 gap-6 mt-4">
<div>

### Floor A's view

| Action | Clock |
|---|---|
| Queue Stayin' Alive | `[A:1, B:0]` |
| Queue Night Fever | `[A:2, B:0]` |
| Sync ← B | `[A:2, B:2]` |

</div>
<div>

### Floor B's view

| Action | Clock |
|---|---|
| Queue I Will Survive | `[A:0, B:1]` |
| Sync ← A | `[A:2, B:1]` |
| Queue Funkytown | `[A:2, B:2]` |

</div>
</div>

<v-click>

<div class="mt-4 concept-card text-center">

**merge(a, b)** = component-wise max → `[A: max(2,2), B: max(0,2)]` = `[A:2, B:2]`<br/>
Both floors end up knowing the full history of what's been queued!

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
- Merge is **idempotent**: merging the same thing twice changes nothing (like pressing an already-lit elevator button)

</v-clicks>

</div>
</div>

---

# The Playlist Problem

A **partial order** leaves some tracks side-by-side (concurrent). But to **replay** the playlist — feeding tracks one by one through `apply/2` to rebuild the queue — we need a **total order**: a single playlist where every track has a definite position.

<v-click>

### The tiebreaker rule

$$\text{order}(e) = \Big(\sum_{k} VC(e)[k],\;\; \text{origin}(e),\;\; \text{seq}(e)\Big)$$

</v-click>

<v-click>

| Priority | Criterion | Intuition |
|---|---|---|
| 1st | $\sum VC$ (ascending) | Tracks queued with less knowledge come first |
| 2nd | Origin floor UUID | Deterministic tiebreaker |
| 3rd | Sequence number | Per-floor ordering |

</v-click>

<v-click>

This gives us a mathematically proven strict total order: **every pair is ordered**, and **every floor computes the same playlist** independently. No arguments about who picked what first.

</v-click>

---

# DAG → The Universal Playlist

```mermaid {scale: 0.75}
graph LR
    subgraph dag["DAG (who knew what)"]
        A1["🎵 Stayin' Alive Σ=1"]:::nodeA --> A2["🎵 Night Fever Σ=2"]:::nodeA
        B1["🎵 I Will Survive Σ=1"]:::nodeB --> B2["🎵 Funkytown Σ=4"]:::nodeB
        A2 -.-> B2
        A2 --> A3["🎵 Le Freak Σ=5"]:::nodeA
        B2 -.-> A3
    end

    subgraph total["The Universal Playlist 🪩"]
        T1["1. Stayin' Alive"]:::nodeA
        T2["2. I Will Survive"]:::nodeB
        T3["3. Night Fever"]:::nodeA
        T4["4. Funkytown"]:::nodeB
        T5["5. Le Freak"]:::nodeA
        T1 --> T2 --> T3 --> T4 --> T5
    end

    classDef nodeA fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef nodeB fill:#ea580c,stroke:#f97316,stroke-width:2px,color:#fff
```

<v-click>

<div class="text-center mt-2">

Stayin' Alive and I Will Survive both have Σ=1 → tiebreak by floor UUID → A < B → **Stayin' Alive goes first**. Every floor computes this same playlist. The conflict is resolved. 🎶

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

(Disco doesn't exist as a library — this is a thought experiment. The concepts are real, the Elixir API is made up. But if someone builds it, the name is non-negotiable.) 🕺

</div>

<v-clicks>

- Same vocabulary: **aggregates, commands, events, projections**
- But events carry **vector clocks** — their causal context
- Every floor computes the **same deterministic total order**
- No DJ. No coordinator. No leader election. No single point of failure.

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

**Why "Disco"?** Short for **dis**tributed **co**nsensus. But also — a dance floor with no DJ. Each floor queues its own tracks. The playlists propagate through gossip. Eventually, every floor plays the same tracks in the same order. No choreographer required.

</div>

</v-click>

---

# Aggregates — Same Moves, New Outfit

```elixir
defmodule Playlist do
  use Disco.Aggregate
  defstruct tracks: [], max_length: 50

  # execute/2 decides — same as Commanded
  def execute(%Playlist{tracks: t}, %QueueTrack{title: title}) when length(t) < 50 do
    %TrackQueued{title: title, position: length(t) + 1}
  end

  # apply/2 mutates — must not fail, same as Commanded
  def apply(%Playlist{tracks: t} = state, %TrackQueued{title: title}) do
    %{state | tracks: t ++ [title]}
  end
end
```

<v-click>

The `execute/2` and `apply/2` stay the same — the magic is in **what wraps the event**.

</v-click>

---

# The Event Envelope

Every queued track carries a **backstage pass** — its full causal context

<v-click>

```elixir
%Disco.Event{
  id: "evt-abc123",
  sequence: 3,                            # per-floor counter
  origin_node: "floor-A",                 # which floor queued this
  vector_clock: %{"floor-A" => 3, "floor-B" => 1},  # what the floor knew
  aggregate_id: "main-playlist",
  payload: %TrackQueued{title: "Le Freak", position: 5},
  content_hash: <<0xAB, 0xCD, ...>>,      # fingerprint of the content
  signature: "ed25519:..."                 # proves who queued it
}
```

</v-click>

<v-click>

<div class="mt-2 concept-card">

**BLAKE3** (content_hash) — a cryptographic fingerprint. Any tampering produces a completely different hash. Like a holographic seal on a concert ticket. **Ed25519** (signature) — a digital wax seal. Proves which floor created this event and that nobody altered it. Each floor signs with a secret key; others verify with its public key.

Together: BLAKE3 = **integrity** (the ticket is genuine), Ed25519 = **authenticity** (I know who issued it). In a club with no bouncer, this is how floors trust each other.

</div>

</v-click>

---

# Write-Gated Execution

A floor can only queue a new track if it's caught up on what others have queued

```elixir
case Disco.execute(floor, %QueueTrack{title: "Boogie Wonderland"},
       aggregate_id: "main-playlist") do
  {:ok, events} ->
    # Track stamped with current vector clock
    # Gossip it to other floors

  {:error, :not_caught_up} ->
    # Floor is behind — must sync first
    # No stale picks on the dance floor!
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

*In which we admit that even Disco requires some choreography*

---

# What Are CRDTs?

**Conflict-free Replicated Data Types** — data structures designed to be merged without coordination

<v-click>

Think of a shared Google Doc: multiple people type at the same time, and changes merge automatically. CRDTs achieve this by requiring strict mathematical properties on every operation:

</v-click>

<v-clicks>

- **Commutative**: order doesn't matter — $f(a, b) = f(b, a)$, like adding numbers
- **Associative**: grouping doesn't matter — $f(a, f(b, c)) = f(f(a, b), c)$
- **Idempotent**: doing it twice is the same as once — like pressing an already-lit elevator button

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
- Hard to design — try building a CRDT playlist with ordering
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

**The double-booking**: Floor A queues "Stayin' Alive" as track 11. Floor B queues "I Will Survive" as track 11. Concurrently. Neither knew about the other.

- **With a CRDT**: you'd need a specially designed sequence type that handles concurrent inserts at the same position
- **With total order**: both events replay in a fixed order. The aggregate sees the first insert, then the second — and must decide: append? interleave? reject duplicates?

</div>

</v-click>

### This is NOT free

<v-clicks>

- The aggregate's `execute/2` must be **designed** for concurrent replay scenarios
- The developer picks the strategy: *first-queued-wins*, *merge both*, *reject conflicts*
- Concurrent groups are visible in the DAG — the domain can inspect them
- The tradeoff: you reason about concurrency in **playlist terms** (do we play both songs?) rather than **algebraic terms** (is this operation commutative?)

</v-clicks>

---

# Projections in Disco

Just like Commanded: projections `handle` events and write to read models — **side effects included**. The contract: same events, same order, same "Now Playing" screen. Designing for concurrent correctness is the real work.

```elixir
defmodule NowPlayingProjector do
  use Disco.Projection, repo: DiscoApp.Repo

  project %TrackQueued{title: title, position: pos}, _metadata, fn multi ->
    Ecto.Multi.insert(multi, :track, %NowPlaying{title: title, position: pos})
  end
end
```

<v-click>

### Rebuild guarantees

- When events arrive out of order or a concurrent branch merges, projections are **torn down and rebuilt** in the correct total order
- Same events + same order → **identical "Now Playing" screen** on every floor
- Per-aggregate incremental rebuilds as an optimization

</v-click>

---

# Aggregate Rebuild Flow

```mermaid {scale: 0.8}
graph LR
    ES["🗄️ Event Store<br/>(unordered tracks)"]:::store --> SO["📋 Sort by<br/>total order"]:::sort
    SO --> R["🔄 Replay through<br/>apply/2"]:::replay
    R --> P["📺 Update<br/>Now Playing"]:::proj

    classDef store fill:#6d28d9,stroke:#a855f7,stroke-width:2px,color:#fff
    classDef sort fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef replay fill:#db2777,stroke:#ec4899,stroke-width:2px,color:#fff
    classDef proj fill:#16a34a,stroke:#22c55e,stroke-width:2px,color:#fff
```

<v-click>

<div class="mt-4 text-center text-lg">

**Same tracks + same playlist order = identical "Now Playing" on every floor** 🪩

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

- Each floor periodically sidles up to another floor and says: "here's what I've heard so far" (its **frontier** — a bookmark per origin)
- The other floor checks: "you're missing some bangers, I'm missing some of yours"
- They swap what the other is missing — then both have a fuller picture
- This spreads **like an epidemic**: one floor tells two, those two tell four, and soon *every floor* has heard everything — no central broadcaster needed

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

**Why gossip?** No central broker. No leader election. Floors join and leave freely. If the boat floor goes offline and comes back three hours later, it just gossips with whoever is around. Like showing up late to a party — someone will always fill you in. 🍻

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
    A->>B: "I've heard A:3 tracks"
    B->>A: "I've heard B:2 tracks"
    Note over A,B: 2. Compare — each is missing the other's picks
    A->>B: Here's [Stayin' Alive, Night Fever, Le Freak]
    B->>A: Here's [I Will Survive, Funkytown]
    Note over A: 3. Validate, advance frontier
    Note over B: 3. Validate, advance frontier
    Note over A,B: ✓ Both now at [A:3, B:2] — same playlist!
```

---

# Causal Frontier

The frontier tracks what we have from each floor — but only the **contiguous** part (no gaps). Think of a book series: you've read volumes 1 through 5, so your frontier is 5. If you have volume 7 but not 6, you can't move forward.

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
2. Aggregates are **deterministic** (replay = same playlist)
3. Projections are **deterministic** (same events → same "Now Playing")
4. Gossip ensures all floors **eventually hear all tracks**

</v-clicks>

</div>
<div>

### Key properties

<v-clicks>

- **Idempotent merge**: hearing the same track twice changes nothing
- **Commutative merge**: order of syncing doesn't matter
- **Monotonic frontier**: only moves forward, like a ratchet
- **Write-gating**: floors must be caught up before they can queue

</v-clicks>

</div>
</div>

<v-click>

<div class="mt-6 text-center concept-card">

**Eventual Consistency**: Given that all floors eventually hear all tracks, and all apply the same deterministic total ordering, all floors converge to the same playlist. Mathematically proven — not a hope, a guarantee.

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

- **Local-first** — every floor works offline (even the boat)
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
- Write-gating protects against stale picks
- Gossip handles the complexity

</v-clicks>

</div>
</div>

---
layout: center
---

# DJ Commanded can finally retire. 🎧→🏖️

# The dance floor runs itself now.

<div class="mt-8 text-lg opacity-70 text-center">

Same familiar dance moves. <br/>
New mathematical guarantees. <br/>
No DJ required — just Disco. 🪩

</div>

<div class="mt-8 text-sm opacity-50 text-center">

(Remember: Disco is imaginary. The math and concepts are real.<br/>
If someone builds this for Elixir, the name is non-negotiable.)

</div>

<div class="mt-6 text-sm opacity-50 text-center">

Thank you! 🕺

</div>
