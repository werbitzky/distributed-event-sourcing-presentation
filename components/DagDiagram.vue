<script setup>
// Progressive DAG diagram showing events from two nodes
// and their causal relationships.
</script>

<template>
  <div class="dag-container">
    <!-- Legend row -->
    <div class="dag-legend">
      <span class="dag-legend-item dag-legend-a">&#x25CF; Node A</span>
      <span class="dag-legend-item dag-legend-b">&#x25CF; Node B</span>
      <span class="dag-legend-time">time &#x2192;</span>
    </div>

    <!-- SVG with just the graph elements — no text labels that could overlap -->
    <svg viewBox="0 0 600 220" class="dag-svg">
      <defs>
        <marker id="arrow-dag" viewBox="0 0 10 7" refX="10" refY="3.5"
          markerWidth="8" markerHeight="6" orient="auto-start-reverse">
          <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
        </marker>
      </defs>

      <!-- Row lines -->
      <line x1="30" y1="55" x2="570" y2="55" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="6,4" />
      <line x1="30" y1="165" x2="570" y2="165" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="6,4" />

      <!-- A1 -->
      <g v-click="1">
        <circle cx="90" cy="55" r="22" fill="#06b6d4" opacity="0.85" />
        <text x="90" y="60" text-anchor="middle" fill="white" font-size="13" font-weight="600">A&#x2081;</text>
        <text x="90" y="28" text-anchor="middle" fill="#64748b" font-size="10">{A:1}</text>
      </g>

      <!-- A2 -->
      <g v-click="2">
        <circle cx="220" cy="55" r="22" fill="#06b6d4" opacity="0.85" />
        <text x="220" y="60" text-anchor="middle" fill="white" font-size="13" font-weight="600">A&#x2082;</text>
        <text x="220" y="28" text-anchor="middle" fill="#64748b" font-size="10">{A:2}</text>
        <line x1="112" y1="55" x2="196" y2="55" stroke="#475569" stroke-width="2" marker-end="url(#arrow-dag)" />
      </g>

      <!-- B1 -->
      <g v-click="3">
        <circle cx="160" cy="165" r="22" fill="#f97316" opacity="0.85" />
        <text x="160" y="170" text-anchor="middle" fill="white" font-size="13" font-weight="600">B&#x2081;</text>
        <text x="160" y="200" text-anchor="middle" fill="#64748b" font-size="10">{B:1}</text>
      </g>

      <!-- B2 -->
      <g v-click="4">
        <circle cx="360" cy="165" r="22" fill="#f97316" opacity="0.85" />
        <text x="360" y="170" text-anchor="middle" fill="white" font-size="13" font-weight="600">B&#x2082;</text>
        <text x="360" y="200" text-anchor="middle" fill="#64748b" font-size="10">{A:2, B:2}</text>
        <line x1="182" y1="165" x2="336" y2="165" stroke="#475569" stroke-width="2" marker-end="url(#arrow-dag)" />
      </g>

      <!-- Cross-link: A2 → B2 -->
      <g v-click="5">
        <line x1="237" y1="73" x2="344" y2="148" stroke="#a855f7" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#arrow-dag)" />
        <text x="310" y="108" fill="#a855f7" font-size="10" font-style="italic">synced</text>
      </g>

      <!-- A3 -->
      <g v-click="6">
        <circle cx="490" cy="55" r="22" fill="#06b6d4" opacity="0.85" />
        <text x="490" y="60" text-anchor="middle" fill="white" font-size="13" font-weight="600">A&#x2083;</text>
        <text x="490" y="28" text-anchor="middle" fill="#64748b" font-size="10">{A:3, B:2}</text>
        <line x1="242" y1="55" x2="466" y2="55" stroke="#475569" stroke-width="2" marker-end="url(#arrow-dag)" />
        <line x1="377" y1="148" x2="474" y2="73" stroke="#a855f7" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#arrow-dag)" />
      </g>
    </svg>

    <!-- Concurrent callout (HTML, not SVG, so it wraps properly) -->
    <div v-click="7" class="dag-concurrent">
      A&#x2082; &#x2225; B&#x2081; &#x2014; <strong>concurrent!</strong> (neither happened before the other)
    </div>
  </div>
</template>

<style scoped>
.dag-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.dag-legend {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  font-size: 0.85rem;
}

.dag-legend-item {
  font-weight: 600;
}

.dag-legend-a { color: #06b6d4; }
.dag-legend-b { color: #f97316; }

.dag-legend-time {
  color: #94a3b8;
  margin-left: auto;
  font-size: 0.8rem;
}

.dag-svg {
  width: 100%;
  max-height: 250px;
}

.dag-concurrent {
  background: rgba(236, 72, 153, 0.1);
  border: 1px solid rgba(236, 72, 153, 0.4);
  border-radius: 8px;
  padding: 0.4rem 1.2rem;
  color: #ec4899;
  font-size: 0.85rem;
  font-weight: 600;
  text-align: center;
}
</style>
