<script setup>
// Vector clock visualization showing how clocks evolve
// as events are created and synced between nodes
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <svg viewBox="0 0 720 320" class="w-full max-w-2xl">
      <!-- Headers -->
      <text x="120" y="30" text-anchor="middle" fill="#06b6d4" font-size="16" font-weight="700">Node A</text>
      <text x="560" y="30" text-anchor="middle" fill="#f97316" font-size="16" font-weight="700">Node B</text>

      <!-- Column headers -->
      <text x="50" y="65" fill="#64748b" font-size="12" font-weight="600">Action</text>
      <text x="170" y="65" fill="#64748b" font-size="12" font-weight="600">Clock</text>
      <text x="400" y="65" fill="#64748b" font-size="12" font-weight="600">Action</text>
      <text x="570" y="65" fill="#64748b" font-size="12" font-weight="600">Clock</text>

      <line x1="20" y1="75" x2="280" y2="75" stroke="#1e293b" stroke-width="1" />
      <line x1="370" y1="75" x2="700" y2="75" stroke="#1e293b" stroke-width="1" />

      <!-- Step 1: A creates event -->
      <g v-click="1">
        <text x="50" y="105" fill="#e2e8f0" font-size="13">Create A₁</text>
        <rect x="150" y="88" width="120" height="24" rx="6" fill="rgba(6,182,212,0.15)" stroke="#06b6d4" stroke-width="1" />
        <text x="210" y="105" text-anchor="middle" fill="#06b6d4" font-size="13" font-weight="600">{A:1, B:0}</text>
      </g>

      <!-- Step 2: B creates event (concurrent) -->
      <g v-click="2">
        <text x="400" y="105" fill="#e2e8f0" font-size="13">Create B₁</text>
        <rect x="530" y="88" width="120" height="24" rx="6" fill="rgba(249,115,22,0.15)" stroke="#f97316" stroke-width="1" />
        <text x="590" y="105" text-anchor="middle" fill="#f97316" font-size="13" font-weight="600">{A:0, B:1}</text>
      </g>

      <!-- Step 3: A creates another event -->
      <g v-click="3">
        <text x="50" y="150" fill="#e2e8f0" font-size="13">Create A₂</text>
        <rect x="150" y="133" width="120" height="24" rx="6" fill="rgba(6,182,212,0.15)" stroke="#06b6d4" stroke-width="1" />
        <text x="210" y="150" text-anchor="middle" fill="#06b6d4" font-size="13" font-weight="600">{A:2, B:0}</text>
      </g>

      <!-- Step 4: B syncs with A (receives A1, A2) -->
      <g v-click="4">
        <text x="400" y="150" fill="#e2e8f0" font-size="13">Sync ← A</text>
        <rect x="530" y="133" width="120" height="24" rx="6" fill="rgba(168,85,247,0.15)" stroke="#a855f7" stroke-width="1" />
        <text x="590" y="150" text-anchor="middle" fill="#a855f7" font-size="13" font-weight="600">{A:2, B:1}</text>
        <!-- Arrow showing sync -->
        <line x1="280" y1="145" x2="370" y2="145" stroke="#a855f7" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#arrow-vc)" />
        <text x="325" y="138" text-anchor="middle" fill="#a855f7" font-size="10">merge</text>
      </g>

      <!-- Step 5: B creates event with merged clock -->
      <g v-click="5">
        <text x="400" y="195" fill="#e2e8f0" font-size="13">Create B₂</text>
        <rect x="530" y="178" width="120" height="24" rx="6" fill="rgba(249,115,22,0.15)" stroke="#f97316" stroke-width="1" />
        <text x="590" y="195" text-anchor="middle" fill="#f97316" font-size="13" font-weight="600">{A:2, B:2}</text>
      </g>

      <!-- Step 6: A syncs with B -->
      <g v-click="6">
        <text x="50" y="195" fill="#e2e8f0" font-size="13">Sync ← B</text>
        <rect x="150" y="178" width="120" height="24" rx="6" fill="rgba(168,85,247,0.15)" stroke="#a855f7" stroke-width="1" />
        <text x="210" y="195" text-anchor="middle" fill="#a855f7" font-size="13" font-weight="600">{A:2, B:2}</text>
        <!-- Arrow showing sync -->
        <line x1="370" y1="190" x2="280" y2="190" stroke="#a855f7" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#arrow-vc-rev)" />
        <text x="325" y="183" text-anchor="middle" fill="#a855f7" font-size="10">merge</text>
      </g>

      <!-- Key insight -->
      <g v-click="7">
        <rect x="80" y="230" width="560" height="50" rx="10" fill="rgba(168,85,247,0.1)" stroke="#a855f7" stroke-width="1" />
        <text x="360" y="255" text-anchor="middle" fill="#a855f7" font-size="14" font-weight="600">
          merge(a, b) = component-wise max → {A: max(2,2), B: max(0,2)} = {A:2, B:2}
        </text>
        <text x="360" y="272" text-anchor="middle" fill="#64748b" font-size="12">
          Both nodes now have the same causal knowledge!
        </text>
      </g>

      <!-- Arrow markers -->
      <defs>
        <marker id="arrow-vc" viewBox="0 0 10 7" refX="10" refY="3.5"
          markerWidth="8" markerHeight="6" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#a855f7" />
        </marker>
        <marker id="arrow-vc-rev" viewBox="0 0 10 7" refX="10" refY="3.5"
          markerWidth="8" markerHeight="6" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#a855f7" />
        </marker>
      </defs>
    </svg>
  </div>
</template>
