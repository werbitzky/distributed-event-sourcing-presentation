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
  Featuring vector clocks, gossip protocols, and one very persistent guy in a Hawaiian shirt
</div>

---

# Before We Begin

This talk is the result of a year-long rabbit hole.

<v-clicks>

- It started with a simple question: **what if Commanded didn't need a single server?**
- That led to reading about vector clocks. Which led to CRDTs. Which led to causal ordering. Which led to a whiteboard covered in arrows and a significant coffee budget.
- What came out is a **thought experiment** — not a production framework. The math checks out, the concepts are sound, but nobody has shipped this to real users yet.
- Think of it as a **napkin sketch** that got wildly out of hand. The kind of thing you draw at a conference afterparty and then spend a year trying to formalize.

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

Could this actually work in production? Probably — especially for local-first apps. But that's a hypothesis, not a proof. Today we're here for the ideas, the intuitions, and the disco. 🪩

</div>

</v-click>

---
layout: section
---

# Act I — The Golden Age 🎧

*In which DJ Commanded keeps the dance floor in perfect sync*

---

# Meet DJ Commanded

One club. One DJ. One playlist. Every dancer hears the same music in the same order. Paradise.

There's this guy in a Hawaiian shirt — let's call him **Gary** — who keeps requesting Macarena. DJ Commanded handles it like a pro: one queue, one decision-maker. "Sorry Gary, we're doing Bee Gees tonight." Gary sits down. Order is maintained.

<v-click>

DJ Commanded's secret? **Event sourcing.** Every track that gets queued is an immutable fact. The playlist is rebuilt by replaying those facts in order. One turntable to rule them all.

</v-click>

<v-click>

<div class="border border-slate-600 rounded-xl p-5 bg-slate-800/50 mt-3">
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
</div>

</v-click>

---

# The Commanded Model — In Elixir

<v-clicks>

- **Aggregate** — the playlist. Enforces rules via `execute/2` (can we add this?) and `apply/2` (update state)
- **Command** — a request: "queue Stayin' Alive"
- **Event** — an immutable fact: "Stayin' Alive was queued"
- **Event handler** — reacts to events with **side effects** (playing music from speakers, sending notifications)
- **Projection** — a special handler that builds a **read model** (the "Now Playing" screen). Rebuildable: tear down, replay, same result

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

# Handlers & Projections: Side Effects

In Commanded, an **event handler** is anything that reacts to events with side effects. Projections are a *specific kind* of handler.

<div class="grid grid-cols-2 gap-6 mt-3">
<div class="border border-green/30 rounded-lg p-4 bg-green/5">

### Projection 📺

A handler that builds a **read model** (database table). Rebuildable: tear it down, replay events, get the same result. The "Now Playing" screen.

```elixir
defmodule NowPlayingProjector do
  use Commanded.Projections.Ecto,
    application: DiscoApp,
    repo: DiscoApp.Repo,
    name: "now_playing"

  project %TrackQueued{title: t, position: p},
    _meta, fn multi ->
      Ecto.Multi.insert(multi, :track,
        %NowPlaying{title: t, position: p})
  end
end
```

</div>
<div class="border border-orange/30 rounded-lg p-4 bg-orange/5">

### Event handler 🔊

A handler that triggers **irreversible side effects**. Sending a notification. Charging a credit card. Or: **actually playing a song from the speakers**. You can't un-blast a speaker.

```elixir
defmodule SpeakerHandler do
  use Commanded.Event.Handler,
    application: DiscoApp,
    name: "speakers"

  def handle(%TrackQueued{title: t}, _meta) do
    Speakers.play(t)  # 🔊 irreversible!
    :ok
  end
end
```

</div>
</div>

---
layout: center
---

# Life is good. DJ Commanded has it all under control. 🎉

<v-click>

<div class="mt-4 text-xl text-center opacity-70">

The club is packed. Management opens **Floor B** across the river.<br/>
And **Floor C** on a boat. (Gary's idea. Don't ask.)

</div>

</v-click>

<v-click>

<div class="mt-4 text-lg text-center opacity-50">

DJ Commanded can't be on three floors at once.<br/>
And Gary just walked into Floor B with a smile on his face.

</div>

</v-click>

---
layout: section
---

# Act II — The Club Expands 🔥

*In which we open new dance floors and everything goes horribly wrong*

---

# Three Floors, Zero Coordination

Floor A is downtown — deep into a curated funk set. The crowd is vibing.

Floor B is across the river — Gary has taken over the request queue. It's wall-to-wall Macarena remixes. The bartender is crying.

Floor C is on the boat. The WiFi cut out an hour ago. They're playing whatever was cached. Nobody knows what year it is.

<v-click>

<div class="mt-4 concept-card">

Each floor keeps its own **setlist** — a numbered sequence of local events. Floor A's setlist: A:1, A:2, A:3... Floor B's: B:1, B:2... These are **immutable facts** — songs that were queued on *that* floor. Nobody can change them. But the moment floors stop talking, their setlists **diverge**. Each floor makes decisions based on **its own reality** — knowing only its own setlist and whatever setlist entries it last received from others.

</div>

</v-click>

---

# What Each Floor Sees

Each floor has its own setlist — its own numbered sequence of immutable local facts:

<div class="grid grid-cols-3 gap-4 mt-2">
<div class="border border-cyan/30 rounded-lg p-4 bg-cyan/5">

### Floor A's setlist 🟦

*Mood: sophisticated*

- **A:1** Stayin' Alive
- **A:2** Night Fever
- **A:3** September
- **A:4** Le Freak

Someone orders a martini.

</div>
<div class="border border-orange/30 rounded-lg p-4 bg-orange/5">

### Floor B's setlist 🟧

*Mood: chaos*

- **B:1** Macarena
- **B:2** Macarena (Remix)

Gary is unstoppable. Two people have left.

</div>
<div class="border border-purple/30 rounded-lg p-4 bg-purple/5">

### Floor C's setlist 🟣

*Mood: confused*

*(empty — no local events)*

WiFi died before C could queue anything. The boat is adrift.

</div>
</div>

<v-click>

<div class="mt-3 text-center text-lg">

Each floor also knows about some **shared tracks** that were gossiped before the disconnect: A:1 (Stayin' Alive) and A:2 (Night Fever). That's the common knowledge. Everything else? Only known locally — until they reconnect.

</div>

</v-click>

---
layout: center
---

# The Collision 💥

<v-click>

<div class="mt-2 text-lg text-center opacity-80 mb-6">
The WiFi comes back. All three floors reconnect. Their playlists are... different.
</div>

</v-click>

<v-click>

<div class="mt-2 text-xl text-center">

Floor A has local events A:1 through A:4. Floor B has B:1 and B:2.<br/>
Floor C has nothing — it was on a boat.<br/>
Each floor only knows about **its own setlist** and the last gossip it received.

</div>

</v-click>

<v-click>

<div class="mt-6 text-lg text-center opacity-80">

Now they reconnect and discover each other's setlists. A:3 (September) and B:1 (Macarena) were queued **concurrently** — neither floor knew about the other. When they merge these into one universal playlist... **who goes first?** This is the conflict.

</div>

</v-click>

---

# Events Are Immutable. Speaker Blasts Are Not Rewindable. 🕺

Two different kinds of "can't undo" here — don't mix them up:

<v-clicks>

- Each floor's setlist is a sequence of **immutable events** — facts that were queued on that floor, numbered contiguously: A:1, A:2, A:3... You could queue a *new* event that cancels one (like "remove September"), but you can't erase the fact that A:3 happened. The log is **append-only**.
- Meanwhile, Floor A's speakers already **blasted** September. That's an irreversible handler side effect. The sound waves left the building. You can't un-blast a speaker.
- Each floor's setlist is a **separate append-only log per origin** — the engine groups events by which floor created them, in their original contiguous sequence.

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

A **frontier** is each floor's bookmark of how far into each origin's setlist it has received: "I have entries A:1 through A:4, and B:1 through B:2." It tracks received entries **per origin**, and it only moves **forward** — this is **monotonic**. You can't un-receive an event. You can only receive *more*.

</div>

</v-click>

<v-click>

<div class="mt-3 text-center text-lg">

The **common frontier** is where *every* floor's knowledge overlaps: "we ALL know about A:1 through A:2." For this to work, each floor must have **received setlist entries from every other floor** — that's what gossip achieves. Everything after the common frontier is up for reconciliation.

</div>

</v-click>

---

# How Do You Reconcile Diverged Timelines?

Every distributed system must answer this. The approaches differ:

<v-clicks>

- **Avoid the problem**: hire a DJ for every floor (Commanded's approach — but expensive and a single point of failure)
- **Last write wins**: whoever queued last keeps their track (simple, but Gary's Macarena wins by timestamp. Unacceptable.)
- **CRDTs**: design the playlist so merging is always safe (powerful, but try building a CRDT ordered playlist)
- **Deterministic total order**: merge all tracks into a single playlist that every floor computes independently — then rebuild from the common frontier

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

The last approach is what we'll build. It doesn't avoid conflict — it gives every floor the same, deterministic way to resolve it. From the common frontier forward, everyone agrees on the order. Always.

</div>

</v-click>

---
layout: section
---

# Act III — The Science of Rhythm 🔬

*In which we learn that timing is an illusion, but messages are real*

---

# The Key Insight

<v-clicks>

- In a distributed club, **there is no master clock**. Each floor's clock drifts. The boat's clock is in a different timezone. NTP will betray you.
- The *only* way Floor B can know what Floor A queued is by **receiving a message** from it.
- If Floor B hasn't received any of Floor A's setlist entries, then from B's perspective, **Floor A's events don't exist yet**.
- What matters isn't *when* a track was queued — it's **which entries the floor had received** when it made its choice.

</v-clicks>

<v-click>

<div class="mt-4 concept-card text-center">

Lamport's insight (1978): **causality is defined by communication**.<br/>
Two events are concurrent if neither could have influenced the other — no message traveled between them. Floor A's September and Floor B's Macarena? Concurrent. Neither floor knew the other was queueing.

</div>

</v-click>

---

# From Wall Clocks to Logical Clocks

<v-clicks>

- **Wall clock**: "This track was queued at 23:03:22" — but whose clock? The boat's is 47 minutes behind.
- **Logical clock**: "This track was queued *after* I received Floor A's setlist entry #3" — precise, unforgeable
- A logical clock doesn't measure *time*. It measures **causal knowledge** — which entries a floor had received.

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

A **Directed Acyclic Graph** — sounds intimidating, but it's just a family tree of events 🌳

<v-clicks>

- **Directed**: arrows only point one way (from cause to effect)
- **Acyclic**: no loops — you can't be your own grandparent
- **Graph**: dots connected by lines

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

Each **queued track is a dot**, and **arrows show which setlist entries that floor had received** when it queued its track. Tracks with **no arrow between them** were queued independently — neither floor knew about the other's choice. These are **concurrent**.

The DAG makes the parallel realities visible. You can literally *see* where the timelines diverged and where they merge back.

</div>

</v-click>

---

# Events Form a DAG

```mermaid {scale: 0.85}
graph LR
    A1["🎵 Stayin' Alive"]:::nodeA --> A2["🎵 Night Fever"]:::nodeA
    A2 --> A3["🎵 September"]:::nodeA
    A3 --> A4["🎵 Le Freak"]:::nodeA
    B1["🎵 Macarena"]:::nodeB --> B2["🎵 Funkytown"]:::nodeB
    A2 -.->|synced| B1
    B2 -.->|synced| A4

    classDef nodeA fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef nodeB fill:#ea580c,stroke:#f97316,stroke-width:2px,color:#fff
```

<v-click>

<div class="mt-2 text-center">

**September** and **Macarena** are <span class="text-pink font-bold">concurrent</span> — neither floor knew about the other's pick when they queued. The dashed lines show where gossip connected the timelines back together.

</div>

</v-click>

---

# Vector Clocks — Intuition

Each floor keeps a counter **per known floor**. Queue a track? Bump your counter. Receive entries from another floor? Take the **component-wise max** — absorb their knowledge.

<div class="grid grid-cols-2 gap-6 mt-4">
<div>

### Floor A's view

| Action | Clock |
|---|---|
| Queue Stayin' Alive | `[A:1, B:0]` |
| Queue Night Fever | `[A:2, B:0]` |
| Queue September | `[A:3, B:0]` |
| Sync ← B | `[A:3, B:2]` |

</div>
<div>

### Floor B's view

| Action | Clock |
|---|---|
| Sync ← A (tracks 1-2) | `[A:2, B:0]` |
| Queue Macarena | `[A:2, B:1]` |
| Queue Funkytown | `[A:2, B:2]` |

</div>
</div>

<v-click>

<div class="mt-3 concept-card text-center">

**merge(a, b)** = component-wise max → `[A: max(3,2), B: max(0,2)]` = `[A:3, B:2]`<br/>
After syncing, both floors know the full history!

</div>

</v-click>

---

# Vector Clocks — Partial Order

A **partial order**: some pairs are comparable, some aren't — like tasks on a Kanban board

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
| $VC_1 \parallel VC_2$ | **concurrent** — floors were in different realities |

</v-click>

</div>
<div>

### Properties

<v-clicks>

- Merge is **commutative**: doesn't matter who syncs first ($a + b = b + a$)
- Merge is **idempotent**: receiving the same setlist entry twice changes nothing

</v-clicks>

</div>
</div>

---

# The Ordering Problem

Concurrent tracks are side-by-side — no inherent order between them. But to **replay** events — feeding them through `apply/2` to rebuild aggregate state — we need a **total order**: a canonical sequence where every event has a definite position.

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

Every floor computes this independently and gets **the same canonical order**. No arguments. No votes. Pure math.

</v-click>

---

# DAG → The Universal Playlist

```mermaid {scale: 0.75}
graph LR
    subgraph dag["DAG (who knew what)"]
        A1["Stayin' Alive Σ=1"]:::nodeA --> A2["Night Fever Σ=2"]:::nodeA
        A2 --> A3["September Σ=3"]:::nodeA
        B1["Macarena Σ=3"]:::nodeB --> B2["Funkytown Σ=4"]:::nodeB
        A3 -.-> B2
        B2 -.-> A4["Le Freak Σ=7"]:::nodeA
    end

    subgraph total["Canonical Order 🪩"]
        T1["1. Stayin' Alive"]:::nodeA
        T2["2. Night Fever"]:::nodeA
        T3["3. September"]:::nodeA
        T4["4. Macarena"]:::nodeB
        T5["5. Funkytown"]:::nodeB
        T6["6. Le Freak"]:::nodeA
        T1 --> T2 --> T3 --> T4 --> T5 --> T6
    end

    classDef nodeA fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef nodeB fill:#ea580c,stroke:#f97316,stroke-width:2px,color:#fff
```

<v-click>

<div class="text-center mt-2">

September and Macarena both have Σ=3 → tiebreak by floor UUID → A < B → **September is canonically first**. This is the order every floor uses to rebuild state. What each floor's speakers actually played may have been different — but the *agreed-upon history* is the same everywhere. 🎶

</div>

</v-click>

---

# Two Playlists: What Was Played vs. What Happened

This is the crucial distinction. Don't conflate them:

<div class="grid grid-cols-2 gap-6 mt-4">
<div class="border border-cyan/30 rounded-lg p-4 bg-cyan/5">

### What each floor's speakers played 🔊

**Event handler** side effect — local, irreversible

- Floor A's speakers blasted: Stayin' Alive → Night Fever → September → Le Freak
- Floor B's speakers blasted: Stayin' Alive → Night Fever → Macarena → Macarena (Remix)
- These are irreversible handler effects. The sound waves left the building. You can't un-blast a speaker.

</div>
<div class="border border-purple/30 rounded-lg p-4 bg-purple/5">

### The canonical order 📋

**Projection** source — logical, deterministic, rebuildable

- The total order of all events, computed independently by each floor
- Used to rebuild aggregate state and the "Now Playing" projection (tear down, replay, same result)
- After sync: 1. Stayin' Alive 2. Night Fever 3. September 4. Macarena 5. Funkytown 6. Le Freak

</div>
</div>

<v-click>

<div class="mt-4 concept-card text-center">

The canonical order is what the **aggregate state** is rebuilt from. What each floor's speakers actually played is history — local, real, and different. Going forward, all floors use the canonical order to decide what comes next.

</div>

</v-click>

---

# So What Happens to Gary's Macarena?

After sync, the **aggregate** replays all events in canonical total order — deterministic, same everywhere. The **projection** (Now Playing screen) is torn down and rebuilt to match. These are rebuildable. No problem.

But the **speakers**? That's a handler side effect. Irreversible. So:

<v-clicks>

- Floor A's speakers never played Macarena. The canonical order has it at position 4. **Does Floor A's speaker handler fire now?** That's a domain decision.
- Floor B's speakers already blasted Macarena. **Does the handler fire again?** Probably not — but the domain decides.
- The projection (Now Playing screen) rebuilds cleanly either way. The handler (speakers) needs its own idempotency logic: "have I already played this locally?"

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

**Projections** are rebuildable — tear down, replay, same result. **Handlers** trigger irreversible effects — they need domain logic to decide what to do with newly discovered concurrent events. The engine gives you the canonical order and tells you which events were concurrent. What you *do* with that is your domain.

</div>

</v-click>

---

# The Rebuild Chain

After sync, this is what happens — in order, on every floor:

```mermaid {scale: 0.7}
graph LR
    E["🗂️ All events<br/>(from all origins)"]:::step1 --> S["📋 Sort into global<br/>canonical total order"]:::step2
    S --> A["🔄 Aggregate rebuild<br/>replay apply/2"]:::step3
    A --> P["📺 Projection rebuild<br/>tear down + replay"]:::step4
    P --> H["🔊 Handlers<br/>domain decision"]:::step5

    classDef step1 fill:#6d28d9,stroke:#a855f7,stroke-width:2px,color:#fff
    classDef step2 fill:#0891b2,stroke:#06b6d4,stroke-width:2px,color:#fff
    classDef step3 fill:#db2777,stroke:#ec4899,stroke-width:2px,color:#fff
    classDef step4 fill:#16a34a,stroke:#22c55e,stroke-width:2px,color:#fff
    classDef step5 fill:#ea580c,stroke:#f97316,stroke-width:2px,color:#fff
```

<v-clicks>

- **Sort**: all events from all origins are merged into one global canonical total order — same on every floor
- **Aggregate**: state is rebuilt from scratch by replaying `apply/2` in that order. The aggregate's history **may change** — previously "latest" events now have concurrent events interleaved before them
- **Projection**: the read model (Now Playing screen) is torn down and rebuilt by handling events in the same order. Deterministic — same result everywhere
- **Handlers**: for each newly discovered concurrent event, the domain decides: fire the side effect? skip it? already handled locally? This is the only step that **can't be rewound**

</v-clicks>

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
- Reconciliation starts from the **common frontier** — the settled past
- No DJ. No coordinator. No single point of failure.

</v-clicks>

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

**BLAKE3** (content_hash) — a cryptographic fingerprint. Any tampering produces a completely different hash. Like a holographic seal on a concert ticket. **Ed25519** (signature) — a digital wax seal. Proves which floor queued this and that nobody altered it.

Together: BLAKE3 = **integrity** (the ticket is genuine), Ed25519 = **authenticity** (I know who issued it). In a club with no bouncer, this is how floors trust each other.

</div>

</v-click>

---

# Write-Gated Execution

A floor can only queue a new track if it's caught up to the **common frontier** — you can't add to the playlist if you haven't received all the entries that every other floor already knows about

```elixir
case Disco.execute(floor, %QueueTrack{title: "Boogie Wonderland"},
       aggregate_id: "main-playlist") do
  {:ok, events} ->
    # Track stamped with current vector clock, gossiped to other floors

  {:error, :not_caught_up} ->
    # Floor is behind — must sync first. No stale picks!
end
```

<v-click>

### The Common Frontier — Formally

A **frontier** is a bookmark per floor: "I've received setlist entries up to A:5 from Floor A, and up to B:3 from Floor B." The **common frontier** is the minimum across all connected floors — the "everyone has at least received this much" watermark:

$$\text{common\_frontier}[k] = \min_{p \in \text{peers}} \text{frontier}_p[k]$$

</v-click>

---
layout: section
---

# Act V — The Fine Print 📋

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
- Hard to design — try building a CRDT ordered playlist. (Spoiler: it's a research paper.)
- But once designed: **zero coordination needed**

</v-clicks>

</div>
<div>

### Total order: complexity in the engine + domain

<v-clicks>

- The engine provides vector clocks, ordering, sync, frontiers
- The engine *itself* is CRDT-like — merge is commutative & idempotent, frontier is monotonic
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

**The Gary problem**: Floor A queues September. Floor B queues Macarena. Concurrently. After total ordering, September is #3 and Macarena is #4. But what if your playlist has a "no duplicates" rule and Gary already queued Macarena on Floor A earlier? The aggregate's `execute/2` must handle this.

- **With a CRDT**: you'd need a specially designed sequence CRDT
- **With total order**: the aggregate sees events in order and decides: keep both? skip the duplicate? The domain logic is yours to write.

</div>

</v-click>

### This is NOT free

<v-clicks>

- The aggregate's `execute/2` must be **designed** for concurrent replay scenarios
- The developer picks the strategy: *keep both*, *skip duplicates*, *reject conflicts*
- Concurrent groups are visible in the DAG — inspect them to make domain decisions
- The tradeoff: concurrency in **domain terms** (queue both? skip the duplicate? compensate?) not **algebraic terms** (is this commutative?)

</v-clicks>

---

# Projections & Handlers in Disco

Same distinction as Commanded, but now with concurrent events in the mix:

<div class="grid grid-cols-2 gap-6 mt-2">
<div>

### Projections — rebuildable ✅

When timelines merge, projections are **torn down and rebuilt** in canonical total order. Same events + same order = same "Now Playing" screen.

```elixir
defmodule NowPlayingProjector do
  use Disco.Projection, repo: DiscoApp.Repo

  project %TrackQueued{title: t, position: p},
    _meta, fn multi ->
      Ecto.Multi.insert(multi, :track,
        %NowPlaying{title: t, position: p})
  end
end
```

</div>
<div>

### Handlers — irreversible ⚠️

Handlers that trigger real-world effects (speakers, notifications) need **domain logic** to handle newly discovered concurrent events: skip if already fired locally? Fire for new ones only?

```elixir
defmodule SpeakerHandler do
  use Disco.Event.Handler,
    name: "speakers"

  def handle(%TrackQueued{title: t}, meta) do
    unless already_played_locally?(t),
      do: Speakers.play(t)
    :ok
  end
end
```

</div>
</div>

---
layout: section
---

# Act VI — The Gossip Network 🍻

*In which dance floors learn to share playlists over drinks*

---

# What Is Gossip?

In distributed systems, **gossip** (or **epidemic protocol**) is how nodes share what they know — the same way a rumor spreads at a party

<v-clicks>

- Each floor periodically sidles up to another floor and shares its **frontier**: "I've received entries up to A:3 and B:2"
- The other floor compares: "you're missing some of my setlist entries, I'm missing some of yours"
- They swap the missing entries — both end up with a more complete picture of what was queued
- This spreads **like an epidemic**: one floor tells two, those two tell four, and soon *every floor* has all the entries — no announcer needed

</v-clicks>

<v-click>

<div class="mt-4 concept-card">

**Why gossip?** No central broker. No leader election. Floors join and leave freely. The boat floor went offline for three hours? When it comes back, it gossips with whoever is around and catches up. Like showing up late to a party — someone will always fill you in. 🍻

</div>

</v-click>

---

# The Sync Protocol

Gossip in action: floors exchange **frontiers** (how far into each setlist they've received), then send the **setlist entries** the other is missing

```mermaid {scale: 0.75}
sequenceDiagram
    participant A as Floor A 🟦
    participant B as Floor B 🟧

    Note over A,B: 1. Exchange frontiers (what entries each has received)
    A->>B: Frontier [A:3, B:0]
    B->>A: Frontier [A:0, B:2]
    Note over A,B: 2. Compare — each is missing the other's setlist entries
    A->>B: Entries [A:1, A:2, A:3]
    B->>A: Entries [B:1, B:2]
    Note over A: 3. Validate entries, advance frontier
    Note over B: 3. Validate entries, advance frontier
    Note over A,B: ✓ Both now have [A:3, B:2] — can rebuild identical aggregate state
```

---

# The Causal Frontier — In Detail

The frontier tracks what we have from each floor — but only the **contiguous** part (no gaps). Like a book series: you've read volumes 1 through 5, so your frontier is 5. If you have volume 7 but not 6, you can't move forward.

```elixir
%CausalFrontier{
  contiguous: %{"floor-A" => 5, "floor-B" => 3},  # all tracks 1..5 from A, 1..3 from B
  above: %{"floor-B" => [5, 7]}                    # have 5 and 7, missing 4 and 6
}
```

### Why does the gap matter?

<v-clicks>

- Only entries with **all prior entries** from that origin present are safe to process — you might miss causal context
- As missing entries arrive, the frontier **collapses forward** automatically
- When entry B:4 arrives → frontier jumps to 5 (absorbing buffered B:5), then waits for B:6

</v-clicks>

---

# Convergence — Why It Works

<div class="grid grid-cols-2 gap-8">
<div>

### Why all floors converge

<v-clicks>

1. All floors replay events in the **same total order**
2. Aggregates are **deterministic** (same events → same playlist)
3. Projections are **deterministic** (same events → same "Now Playing")
4. Gossip ensures all floors **eventually receive all entries**

</v-clicks>

</div>
<div>

### Key properties

<v-clicks>

- **Idempotent merge**: receiving the same entry twice changes nothing
- **Commutative merge**: doesn't matter who syncs first
- **Monotonic frontier**: knowledge only grows — you can't un-learn that September was queued
- **Write-gating**: floors must be caught up before they can queue

</v-clicks>

</div>
</div>

<v-click>

<div class="mt-4 text-center concept-card">

**Eventual Consistency**: Given that all floors eventually receive all setlist entries, and all apply the same deterministic total ordering, every floor rebuilds the same aggregate state. Mathematically proven — not a hope, a guarantee. Even the boat.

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
- **No coordinator** — DJ Commanded is on vacation
- **Concurrent writes** — vector clocks track causality
- **Deterministic convergence** — not eventual "maybe"
- **Monotonic frontier** — received knowledge only grows
- **Cryptographic integrity** — tamper-proof events

</v-clicks>

</div>
<div>

### Developer Experience

<v-clicks>

- Same `execute/2` + `apply/2` aggregate pattern
- Projections still `handle` events with side effects
- Honest about the tradeoffs — domain design is your job
- Concurrent groups visible in the DAG
- Write-gating prevents stale picks
- Gossip handles the rest

</v-clicks>

</div>
</div>

---
layout: center
---

# DJ Commanded retires to Ibiza. 🎧→🏖️

# The dance floor runs itself now.

<div class="mt-6 text-lg opacity-70 text-center">

Same familiar dance moves. <br/>
New mathematical guarantees. <br/>
No DJ required — just Disco. 🪩

</div>

<div class="mt-6 text-sm opacity-50 text-center">

Gary still requests Macarena. But now it ends up at position 4,<br/>
deterministically, on every floor, forever. As it should be.

</div>

<div class="mt-4 text-sm opacity-40 text-center">

(Disco is imaginary. The math is real. If someone builds it: the name is non-negotiable.)

</div>

<div class="mt-4 text-sm opacity-50 text-center">

Thank you! 🕺

</div>
