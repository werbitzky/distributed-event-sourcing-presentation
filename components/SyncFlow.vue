<script setup>
// Two-node sync protocol visualization
// Shows State messages, EventBatch exchange, and frontier advancement
</script>

<template>
  <div class="flex flex-col items-center">
    <svg viewBox="0 0 720 340" class="w-full max-w-2xl">
      <defs>
        <marker id="arrow-sf-r" viewBox="0 0 10 7" refX="10" refY="3.5"
          markerWidth="8" markerHeight="6" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#a855f7" />
        </marker>
        <marker id="arrow-sf-l" viewBox="0 0 10 7" refX="0" refY="3.5"
          markerWidth="8" markerHeight="6" orient="auto-start-reverse">
          <polygon points="0 0, 10 3.5, 0 7" fill="#06b6d4" />
        </marker>
      </defs>

      <!-- Node boxes -->
      <rect x="30" y="20" width="160" height="300" rx="12" fill="rgba(6,182,212,0.08)" stroke="#06b6d4" stroke-width="2" />
      <text x="110" y="50" text-anchor="middle" fill="#06b6d4" font-size="16" font-weight="700">Node A</text>

      <rect x="530" y="20" width="160" height="300" rx="12" fill="rgba(249,115,22,0.08)" stroke="#f97316" stroke-width="2" />
      <text x="610" y="50" text-anchor="middle" fill="#f97316" font-size="16" font-weight="700">Node B</text>

      <!-- Step 1: Connect & exchange state -->
      <g v-click="1">
        <text x="110" y="85" text-anchor="middle" fill="#64748b" font-size="11">frontier: {A:3}</text>
        <text x="610" y="85" text-anchor="middle" fill="#64748b" font-size="11">frontier: {B:2}</text>

        <line x1="190" y1="100" x2="530" y2="100" stroke="#a855f7" stroke-width="2" marker-end="url(#arrow-sf-r)" />
        <rect x="280" y="88" width="160" height="22" rx="6" fill="rgba(168,85,247,0.15)" />
        <text x="360" y="103" text-anchor="middle" fill="#a855f7" font-size="11" font-weight="600">State {frontier: {A:3}}</text>

        <line x1="530" y1="115" x2="190" y2="115" stroke="#a855f7" stroke-width="2" marker-end="url(#arrow-sf-l)" />
        <rect x="280" y="108" width="160" height="22" rx="6" fill="rgba(168,85,247,0.15)" />
        <text x="360" y="123" text-anchor="middle" fill="#a855f7" font-size="11" font-weight="600">State {frontier: {B:2}}</text>
      </g>

      <!-- Step 2: Compare frontiers -->
      <g v-click="2">
        <rect x="250" y="140" width="220" height="24" rx="8" fill="rgba(236,72,153,0.1)" stroke="#ec4899" stroke-width="1" />
        <text x="360" y="157" text-anchor="middle" fill="#ec4899" font-size="12">A missing B's events, B missing A's</text>
      </g>

      <!-- Step 3: Exchange event batches -->
      <g v-click="3">
        <line x1="190" y1="185" x2="530" y2="185" stroke="#06b6d4" stroke-width="2" marker-end="url(#arrow-sf-r)" />
        <rect x="260" y="173" width="200" height="22" rx="6" fill="rgba(6,182,212,0.15)" />
        <text x="360" y="188" text-anchor="middle" fill="#06b6d4" font-size="11" font-weight="600">EventBatch [A₁, A₂, A₃]</text>

        <line x1="530" y1="205" x2="190" y2="205" stroke="#f97316" stroke-width="2" marker-end="url(#arrow-sf-l)" />
        <rect x="260" y="197" width="200" height="22" rx="6" fill="rgba(249,115,22,0.15)" />
        <text x="360" y="212" text-anchor="middle" fill="#f97316" font-size="11" font-weight="600">EventBatch [B₁, B₂]</text>
      </g>

      <!-- Step 4: Validate & merge -->
      <g v-click="4">
        <text x="110" y="245" text-anchor="middle" fill="#94a3b8" font-size="11">Validate each event</text>
        <text x="110" y="260" text-anchor="middle" fill="#94a3b8" font-size="11">Check causal deps</text>
        <text x="110" y="275" text-anchor="middle" fill="#94a3b8" font-size="11">Advance frontier</text>

        <text x="610" y="245" text-anchor="middle" fill="#94a3b8" font-size="11">Validate each event</text>
        <text x="610" y="260" text-anchor="middle" fill="#94a3b8" font-size="11">Check causal deps</text>
        <text x="610" y="275" text-anchor="middle" fill="#94a3b8" font-size="11">Advance frontier</text>
      </g>

      <!-- Step 5: Converged -->
      <g v-click="5">
        <rect x="50" y="288" width="120" height="24" rx="6" fill="rgba(34,197,94,0.15)" stroke="#22c55e" stroke-width="1" />
        <text x="110" y="305" text-anchor="middle" fill="#22c55e" font-size="12" font-weight="600">{A:3, B:2}</text>

        <rect x="550" y="288" width="120" height="24" rx="6" fill="rgba(34,197,94,0.15)" stroke="#22c55e" stroke-width="1" />
        <text x="610" y="305" text-anchor="middle" fill="#22c55e" font-size="12" font-weight="600">{A:3, B:2}</text>

        <text x="360" y="308" text-anchor="middle" fill="#22c55e" font-size="13" font-weight="700">Converged!</text>
      </g>
    </svg>
  </div>
</template>
