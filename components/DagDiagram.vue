<script setup>
// Progressive DAG diagram showing events from two nodes
// and their causal relationships
</script>

<template>
  <div class="flex flex-col items-center">
    <svg viewBox="0 0 700 340" class="w-full max-w-2xl">
      <defs>
        <marker id="arrow-dag" viewBox="0 0 10 7" refX="10" refY="3.5"
          markerWidth="8" markerHeight="6" orient="auto-start-reverse">
          <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
        </marker>
        <linearGradient id="grad-teal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#06b6d4" />
          <stop offset="100%" style="stop-color:#0891b2" />
        </linearGradient>
        <linearGradient id="grad-orange" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#f97316" />
          <stop offset="100%" style="stop-color:#ea580c" />
        </linearGradient>
      </defs>

      <!-- Timeline labels -->
      <text x="30" y="30" fill="#94a3b8" font-size="14" font-weight="600">time →</text>

      <!-- Node labels -->
      <text x="10" y="110" fill="#06b6d4" font-size="15" font-weight="700">Node A</text>
      <text x="10" y="250" fill="#f97316" font-size="15" font-weight="700">Node B</text>

      <!-- Timelines -->
      <line x1="100" y1="105" x2="680" y2="105" stroke="#1e293b" stroke-width="2" stroke-dasharray="6,4" />
      <line x1="100" y1="245" x2="680" y2="245" stroke="#1e293b" stroke-width="2" stroke-dasharray="6,4" />

      <!-- Node A events -->
      <g v-click="1">
        <circle cx="180" cy="105" r="22" fill="url(#grad-teal)" opacity="0.9" />
        <text x="180" y="110" text-anchor="middle" fill="white" font-size="13" font-weight="600">A₁</text>
        <text x="180" y="75" text-anchor="middle" fill="#64748b" font-size="11">{A:1}</text>
      </g>

      <g v-click="2">
        <circle cx="320" cy="105" r="22" fill="url(#grad-teal)" opacity="0.9" />
        <text x="320" y="110" text-anchor="middle" fill="white" font-size="13" font-weight="600">A₂</text>
        <text x="320" y="75" text-anchor="middle" fill="#64748b" font-size="11">{A:2}</text>
        <!-- A1 → A2 -->
        <line x1="202" y1="105" x2="296" y2="105" stroke="#475569" stroke-width="2" marker-end="url(#arrow-dag)" />
      </g>

      <!-- Node B events -->
      <g v-click="3">
        <circle cx="250" cy="245" r="22" fill="url(#grad-orange)" opacity="0.9" />
        <text x="250" y="250" text-anchor="middle" fill="white" font-size="13" font-weight="600">B₁</text>
        <text x="250" y="280" text-anchor="middle" fill="#64748b" font-size="11">{B:1}</text>
      </g>

      <g v-click="4">
        <circle cx="420" cy="245" r="22" fill="url(#grad-orange)" opacity="0.9" />
        <text x="420" y="250" text-anchor="middle" fill="white" font-size="13" font-weight="600">B₂</text>
        <text x="420" y="280" text-anchor="middle" fill="#64748b" font-size="11">{A:2, B:2}</text>
        <!-- B1 → B2 -->
        <line x1="272" y1="245" x2="396" y2="245" stroke="#475569" stroke-width="2" marker-end="url(#arrow-dag)" />
      </g>

      <!-- Cross-node causal links -->
      <g v-click="5">
        <!-- A2 → B2 (B received A's events before creating B2) -->
        <line x1="335" y1="122" x2="405" y2="228" stroke="#a855f7" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#arrow-dag)" />
        <text x="395" y="175" fill="#a855f7" font-size="11" font-style="italic">synced</text>
      </g>

      <!-- Node A event after sync -->
      <g v-click="6">
        <circle cx="540" cy="105" r="22" fill="url(#grad-teal)" opacity="0.9" />
        <text x="540" y="110" text-anchor="middle" fill="white" font-size="13" font-weight="600">A₃</text>
        <text x="540" y="75" text-anchor="middle" fill="#64748b" font-size="11">{A:3, B:2}</text>
        <!-- A2 → A3 -->
        <line x1="342" y1="105" x2="516" y2="105" stroke="#475569" stroke-width="2" marker-end="url(#arrow-dag)" />
        <!-- B2 → A3 -->
        <line x1="435" y1="228" x2="525" y2="122" stroke="#a855f7" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#arrow-dag)" />
      </g>

      <!-- Concurrent highlight -->
      <g v-click="7">
        <rect x="140" y="55" width="320" height="240" rx="12" fill="none" stroke="#ec4899" stroke-width="2" stroke-dasharray="8,4" opacity="0.6" />
        <text x="300" y="315" text-anchor="middle" fill="#ec4899" font-size="13" font-weight="600">
          A₂ ∥ B₁ — concurrent! (neither happened before the other)
        </text>
      </g>
    </svg>
  </div>
</template>
