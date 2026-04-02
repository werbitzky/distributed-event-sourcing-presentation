<script setup>
// Aggregate rebuild flow: events → sort in total order → replay → projection
</script>

<template>
  <div class="flex flex-col items-center">
    <svg viewBox="0 0 720 280" class="w-full max-w-2xl">
      <defs>
        <marker id="arrow-af" viewBox="0 0 10 7" refX="10" refY="3.5"
          markerWidth="8" markerHeight="6" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
        </marker>
        <linearGradient id="grad-green" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#22c55e" />
          <stop offset="100%" style="stop-color:#16a34a" />
        </linearGradient>
      </defs>

      <!-- Step 1: Event Store -->
      <g v-click="1">
        <rect x="20" y="50" width="140" height="170" rx="10" fill="rgba(168,85,247,0.08)" stroke="#a855f7" stroke-width="2" />
        <text x="90" y="40" text-anchor="middle" fill="#a855f7" font-size="14" font-weight="700">Event Store</text>

        <!-- Unordered events -->
        <circle cx="55" cy="95" r="14" fill="#06b6d4" opacity="0.8" />
        <text x="55" y="99" text-anchor="middle" fill="white" font-size="10" font-weight="600">A₂</text>

        <circle cx="105" cy="95" r="14" fill="#f97316" opacity="0.8" />
        <text x="105" y="99" text-anchor="middle" fill="white" font-size="10" font-weight="600">B₁</text>

        <circle cx="55" cy="140" r="14" fill="#06b6d4" opacity="0.8" />
        <text x="55" y="144" text-anchor="middle" fill="white" font-size="10" font-weight="600">A₁</text>

        <circle cx="105" cy="140" r="14" fill="#f97316" opacity="0.8" />
        <text x="105" y="144" text-anchor="middle" fill="white" font-size="10" font-weight="600">B₂</text>

        <circle cx="80" cy="185" r="14" fill="#06b6d4" opacity="0.8" />
        <text x="80" y="189" text-anchor="middle" fill="white" font-size="10" font-weight="600">A₃</text>

        <text x="90" y="215" text-anchor="middle" fill="#64748b" font-size="10">(unordered)</text>
      </g>

      <!-- Arrow 1 -->
      <g v-click="2">
        <line x1="165" y1="135" x2="210" y2="135" stroke="#475569" stroke-width="2" marker-end="url(#arrow-af)" />
        <text x="187" y="125" text-anchor="middle" fill="#64748b" font-size="10">sort</text>
      </g>

      <!-- Step 2: Total Order -->
      <g v-click="2">
        <rect x="215" y="50" width="140" height="170" rx="10" fill="rgba(6,182,212,0.08)" stroke="#06b6d4" stroke-width="2" />
        <text x="285" y="40" text-anchor="middle" fill="#06b6d4" font-size="14" font-weight="700">Total Order</text>

        <rect x="230" y="75" width="110" height="24" rx="6" fill="rgba(6,182,212,0.15)" />
        <text x="242" y="91" fill="#a855f7" font-size="11" font-weight="700">1</text>
        <circle cx="270" cy="87" r="10" fill="#06b6d4" opacity="0.8" />
        <text x="270" y="91" text-anchor="middle" fill="white" font-size="9" font-weight="600">A₁</text>

        <rect x="230" y="103" width="110" height="24" rx="6" fill="rgba(249,115,22,0.15)" />
        <text x="242" y="119" fill="#a855f7" font-size="11" font-weight="700">2</text>
        <circle cx="270" cy="115" r="10" fill="#f97316" opacity="0.8" />
        <text x="270" y="119" text-anchor="middle" fill="white" font-size="9" font-weight="600">B₁</text>

        <rect x="230" y="131" width="110" height="24" rx="6" fill="rgba(6,182,212,0.15)" />
        <text x="242" y="147" fill="#a855f7" font-size="11" font-weight="700">3</text>
        <circle cx="270" cy="143" r="10" fill="#06b6d4" opacity="0.8" />
        <text x="270" y="147" text-anchor="middle" fill="white" font-size="9" font-weight="600">A₂</text>

        <rect x="230" y="159" width="110" height="24" rx="6" fill="rgba(249,115,22,0.15)" />
        <text x="242" y="175" fill="#a855f7" font-size="11" font-weight="700">4</text>
        <circle cx="270" cy="171" r="10" fill="#f97316" opacity="0.8" />
        <text x="270" y="175" text-anchor="middle" fill="white" font-size="9" font-weight="600">B₂</text>

        <rect x="230" y="187" width="110" height="24" rx="6" fill="rgba(6,182,212,0.15)" />
        <text x="242" y="203" fill="#a855f7" font-size="11" font-weight="700">5</text>
        <circle cx="270" cy="199" r="10" fill="#06b6d4" opacity="0.8" />
        <text x="270" y="203" text-anchor="middle" fill="white" font-size="9" font-weight="600">A₃</text>
      </g>

      <!-- Arrow 2 -->
      <g v-click="3">
        <line x1="360" y1="135" x2="405" y2="135" stroke="#475569" stroke-width="2" marker-end="url(#arrow-af)" />
        <text x="382" y="125" text-anchor="middle" fill="#64748b" font-size="10">replay</text>
      </g>

      <!-- Step 3: Aggregate replay -->
      <g v-click="3">
        <rect x="410" y="60" width="130" height="150" rx="10" fill="rgba(236,72,153,0.08)" stroke="#ec4899" stroke-width="2" />
        <text x="475" y="50" text-anchor="middle" fill="#ec4899" font-size="14" font-weight="700">Aggregate</text>

        <text x="475" y="90" text-anchor="middle" fill="#64748b" font-size="11">Default::default()</text>
        <text x="475" y="115" text-anchor="middle" fill="#e2e8f0" font-size="12">apply(A₁) → $100</text>
        <text x="475" y="135" text-anchor="middle" fill="#e2e8f0" font-size="12">apply(B₁) → $70</text>
        <text x="475" y="155" text-anchor="middle" fill="#e2e8f0" font-size="12">apply(A₂) → $50</text>
        <text x="475" y="175" text-anchor="middle" fill="#e2e8f0" font-size="12">apply(B₂) → $20</text>
        <text x="475" y="195" text-anchor="middle" fill="#22c55e" font-size="13" font-weight="700">= $20 ✓</text>
      </g>

      <!-- Arrow 3 -->
      <g v-click="4">
        <line x1="545" y1="135" x2="590" y2="135" stroke="#475569" stroke-width="2" marker-end="url(#arrow-af)" />
        <text x="567" y="125" text-anchor="middle" fill="#64748b" font-size="10">update</text>
      </g>

      <!-- Step 4: Projection -->
      <g v-click="4">
        <rect x="595" y="75" width="110" height="120" rx="10" fill="rgba(34,197,94,0.08)" stroke="#22c55e" stroke-width="2" />
        <text x="650" y="65" text-anchor="middle" fill="#22c55e" font-size="14" font-weight="700">Projection</text>

        <text x="650" y="115" text-anchor="middle" fill="#e2e8f0" font-size="12">account_42:</text>
        <text x="650" y="140" text-anchor="middle" fill="#22c55e" font-size="18" font-weight="700">$20.00</text>
        <text x="650" y="165" text-anchor="middle" fill="#64748b" font-size="10">5 events applied</text>
        <text x="650" y="180" text-anchor="middle" fill="#64748b" font-size="10">deterministic ✓</text>
      </g>

      <!-- Bottom note -->
      <g v-click="5">
        <rect x="120" y="240" width="480" height="30" rx="8" fill="rgba(168,85,247,0.1)" stroke="#a855f7" stroke-width="1" />
        <text x="360" y="260" text-anchor="middle" fill="#a855f7" font-size="12" font-weight="600">
          Same events + same total order = identical state on every node
        </text>
      </g>
    </svg>
  </div>
</template>
