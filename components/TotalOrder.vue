<script setup>
// Shows the same DAG from DagDiagram but with
// a deterministic total order overlay numbered 1-5
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <svg viewBox="0 0 720 380" class="w-full max-w-2xl">
      <defs>
        <marker id="arrow-to" viewBox="0 0 10 7" refX="10" refY="3.5"
          markerWidth="8" markerHeight="6" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
        </marker>
        <linearGradient id="grad-teal-to" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#06b6d4" />
          <stop offset="100%" style="stop-color:#0891b2" />
        </linearGradient>
        <linearGradient id="grad-orange-to" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#f97316" />
          <stop offset="100%" style="stop-color:#ea580c" />
        </linearGradient>
      </defs>

      <!-- DAG part (always visible) -->
      <text x="30" y="25" fill="#94a3b8" font-size="14" font-weight="600">DAG (partial order)</text>

      <text x="10" y="90" fill="#06b6d4" font-size="13" font-weight="600">A</text>
      <text x="10" y="170" fill="#f97316" font-size="13" font-weight="600">B</text>

      <line x1="40" y1="85" x2="430" y2="85" stroke="#1e293b" stroke-width="1" stroke-dasharray="4,3" />
      <line x1="40" y1="165" x2="430" y2="165" stroke="#1e293b" stroke-width="1" stroke-dasharray="4,3" />

      <!-- Events -->
      <circle cx="100" cy="85" r="18" fill="url(#grad-teal-to)" opacity="0.9" />
      <text x="100" y="90" text-anchor="middle" fill="white" font-size="12" font-weight="600">A₁</text>
      <text x="100" y="60" text-anchor="middle" fill="#64748b" font-size="10">Σ=1</text>

      <circle cx="210" cy="85" r="18" fill="url(#grad-teal-to)" opacity="0.9" />
      <text x="210" y="90" text-anchor="middle" fill="white" font-size="12" font-weight="600">A₂</text>
      <text x="210" y="60" text-anchor="middle" fill="#64748b" font-size="10">Σ=2</text>

      <circle cx="155" cy="165" r="18" fill="url(#grad-orange-to)" opacity="0.9" />
      <text x="155" y="170" text-anchor="middle" fill="white" font-size="12" font-weight="600">B₁</text>
      <text x="155" y="195" text-anchor="middle" fill="#64748b" font-size="10">Σ=1</text>

      <circle cx="300" cy="165" r="18" fill="url(#grad-orange-to)" opacity="0.9" />
      <text x="300" y="170" text-anchor="middle" fill="white" font-size="12" font-weight="600">B₂</text>
      <text x="300" y="195" text-anchor="middle" fill="#64748b" font-size="10">Σ=4</text>

      <circle cx="390" cy="85" r="18" fill="url(#grad-teal-to)" opacity="0.9" />
      <text x="390" y="90" text-anchor="middle" fill="white" font-size="12" font-weight="600">A₃</text>
      <text x="390" y="60" text-anchor="middle" fill="#64748b" font-size="10">Σ=5</text>

      <!-- Edges -->
      <line x1="118" y1="85" x2="190" y2="85" stroke="#475569" stroke-width="1.5" marker-end="url(#arrow-to)" />
      <line x1="228" y1="85" x2="370" y2="85" stroke="#475569" stroke-width="1.5" marker-end="url(#arrow-to)" />
      <line x1="173" y1="165" x2="280" y2="165" stroke="#475569" stroke-width="1.5" marker-end="url(#arrow-to)" />
      <line x1="224" y1="100" x2="286" y2="150" stroke="#475569" stroke-width="1.5" stroke-dasharray="4,3" marker-end="url(#arrow-to)" />
      <line x1="314" y1="150" x2="376" y2="100" stroke="#475569" stroke-width="1.5" stroke-dasharray="4,3" marker-end="url(#arrow-to)" />

      <!-- Divider -->
      <line x1="460" y1="20" x2="460" y2="210" stroke="#1e293b" stroke-width="2" />

      <!-- Total order part -->
      <v-click>
        <text x="580" y="25" text-anchor="middle" fill="#a855f7" font-size="14" font-weight="600">Total order (deterministic)</text>
      </v-click>

      <!-- Total order sequence -->
      <g v-click="2">
        <rect x="500" y="50" width="160" height="32" rx="8" fill="rgba(6,182,212,0.15)" stroke="#06b6d4" stroke-width="1" />
        <text x="520" y="71" fill="#a855f7" font-size="14" font-weight="700">1.</text>
        <text x="545" y="71" fill="#06b6d4" font-size="13" font-weight="600">A₁</text>
        <text x="610" y="71" fill="#64748b" font-size="11">Σ=1, A, seq=1</text>
      </g>

      <g v-click="3">
        <rect x="500" y="88" width="160" height="32" rx="8" fill="rgba(249,115,22,0.15)" stroke="#f97316" stroke-width="1" />
        <text x="520" y="109" fill="#a855f7" font-size="14" font-weight="700">2.</text>
        <text x="545" y="109" fill="#f97316" font-size="13" font-weight="600">B₁</text>
        <text x="610" y="109" fill="#64748b" font-size="11">Σ=1, B, seq=1</text>
      </g>

      <g v-click="4">
        <rect x="500" y="126" width="160" height="32" rx="8" fill="rgba(6,182,212,0.15)" stroke="#06b6d4" stroke-width="1" />
        <text x="520" y="147" fill="#a855f7" font-size="14" font-weight="700">3.</text>
        <text x="545" y="147" fill="#06b6d4" font-size="13" font-weight="600">A₂</text>
        <text x="610" y="147" fill="#64748b" font-size="11">Σ=2, A, seq=2</text>
      </g>

      <g v-click="5">
        <rect x="500" y="164" width="160" height="32" rx="8" fill="rgba(249,115,22,0.15)" stroke="#f97316" stroke-width="1" />
        <text x="520" y="185" fill="#a855f7" font-size="14" font-weight="700">4.</text>
        <text x="545" y="185" fill="#f97316" font-size="13" font-weight="600">B₂</text>
        <text x="610" y="185" fill="#64748b" font-size="11">Σ=4, B, seq=2</text>
      </g>

      <g v-click="6">
        <rect x="500" y="202" width="160" height="32" rx="8" fill="rgba(6,182,212,0.15)" stroke="#06b6d4" stroke-width="1" />
        <text x="520" y="223" fill="#a855f7" font-size="14" font-weight="700">5.</text>
        <text x="545" y="223" fill="#06b6d4" font-size="13" font-weight="600">A₃</text>
        <text x="610" y="223" fill="#64748b" font-size="11">Σ=5, A, seq=3</text>
      </g>

      <!-- Explanation -->
      <g v-click="7">
        <rect x="40" y="230" width="640" height="55" rx="10" fill="rgba(168,85,247,0.1)" stroke="#a855f7" stroke-width="1" />
        <text x="360" y="252" text-anchor="middle" fill="#a855f7" font-size="13" font-weight="600">
          A₁ and B₁ both have Σ=1 → tiebreak by origin UUID → A &lt; B → A₁ comes first
        </text>
        <text x="360" y="272" text-anchor="middle" fill="#64748b" font-size="12">
          Every node computes this exact same order. No coordination needed.
        </text>
      </g>
    </svg>
  </div>
</template>
