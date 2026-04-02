<script setup>
// Aggregate rebuild flow: events → sort in total order → replay → projection
</script>

<template>
  <div class="af-container">
    <div class="af-flow">
      <!-- Event Store -->
      <div v-click="1" class="af-box af-store">
        <div class="af-box-title af-title-purple">Event Store</div>
        <div class="af-events-grid">
          <span class="af-evt af-evt-a">A&#x2082;</span>
          <span class="af-evt af-evt-b">B&#x2081;</span>
          <span class="af-evt af-evt-a">A&#x2081;</span>
          <span class="af-evt af-evt-b">B&#x2082;</span>
          <span class="af-evt af-evt-a">A&#x2083;</span>
        </div>
        <div class="af-sublabel">(unordered)</div>
      </div>

      <!-- Arrow -->
      <div v-click="2" class="af-arrow">sort &#x2192;</div>

      <!-- Total Order -->
      <div v-click="2" class="af-box af-order">
        <div class="af-box-title af-title-teal">Total Order</div>
        <div class="af-ordered-list">
          <div class="af-ordered-item af-oi-a"><span class="af-onum">1</span><span class="af-evt af-evt-a">A&#x2081;</span></div>
          <div class="af-ordered-item af-oi-b"><span class="af-onum">2</span><span class="af-evt af-evt-b">B&#x2081;</span></div>
          <div class="af-ordered-item af-oi-a"><span class="af-onum">3</span><span class="af-evt af-evt-a">A&#x2082;</span></div>
          <div class="af-ordered-item af-oi-b"><span class="af-onum">4</span><span class="af-evt af-evt-b">B&#x2082;</span></div>
          <div class="af-ordered-item af-oi-a"><span class="af-onum">5</span><span class="af-evt af-evt-a">A&#x2083;</span></div>
        </div>
      </div>

      <!-- Arrow -->
      <div v-click="3" class="af-arrow">replay &#x2192;</div>

      <!-- Aggregate -->
      <div v-click="3" class="af-box af-aggregate">
        <div class="af-box-title af-title-pink">Aggregate</div>
        <div class="af-replay-log">
          <div class="af-replay-line af-dim">initial: $200</div>
          <div class="af-replay-line">apply(A&#x2081;) &#x2192; $150</div>
          <div class="af-replay-line">apply(B&#x2081;) &#x2192; $120</div>
          <div class="af-replay-line">apply(A&#x2082;) &#x2192; $70</div>
          <div class="af-replay-line">apply(B&#x2082;) &#x2192; $40</div>
          <div class="af-replay-line">apply(A&#x2083;) &#x2192; $20</div>
          <div class="af-replay-result">= $20 &#x2713;</div>
        </div>
      </div>

      <!-- Arrow -->
      <div v-click="4" class="af-arrow">update &#x2192;</div>

      <!-- Projection -->
      <div v-click="4" class="af-box af-projection">
        <div class="af-box-title af-title-green">Projection</div>
        <div class="af-proj-content">
          <div class="af-proj-label">account_42:</div>
          <div class="af-proj-value">$20.00</div>
          <div class="af-proj-meta">5 events applied</div>
          <div class="af-proj-meta">deterministic &#x2713;</div>
        </div>
      </div>
    </div>

    <!-- Bottom note -->
    <div v-click="5" class="af-note">
      Same events + same total order = identical state on every node
    </div>
  </div>
</template>

<style scoped>
.af-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.af-flow {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.af-box {
  border-radius: 10px;
  border: 2px solid;
  padding: 0.5rem 0.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 7rem;
}

.af-store { border-color: #a855f7; background: rgba(168, 85, 247, 0.06); }
.af-order { border-color: #06b6d4; background: rgba(6, 182, 212, 0.06); }
.af-aggregate { border-color: #ec4899; background: rgba(236, 72, 153, 0.06); }
.af-projection { border-color: #22c55e; background: rgba(34, 197, 94, 0.06); }

.af-box-title {
  font-size: 0.78rem;
  font-weight: 700;
  text-align: center;
}

.af-title-purple { color: #a855f7; }
.af-title-teal { color: #06b6d4; }
.af-title-pink { color: #ec4899; }
.af-title-green { color: #22c55e; }

.af-events-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.25rem;
  justify-items: center;
}

.af-evt {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  font-size: 0.7rem;
  font-weight: 600;
  color: white;
}

.af-evt-a { background: #06b6d4; }
.af-evt-b { background: #f97316; }

.af-sublabel {
  text-align: center;
  font-size: 0.65rem;
  color: #64748b;
}

.af-arrow {
  color: #64748b;
  font-size: 0.75rem;
  white-space: nowrap;
  flex-shrink: 0;
}

.af-ordered-list {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.af-ordered-item {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.1rem 0.3rem;
  border-radius: 5px;
}

.af-oi-a { background: rgba(6, 182, 212, 0.12); }
.af-oi-b { background: rgba(249, 115, 22, 0.12); }

.af-onum {
  color: #a855f7;
  font-weight: 700;
  font-size: 0.7rem;
  min-width: 0.8rem;
}

.af-replay-log {
  font-size: 0.7rem;
  line-height: 1.5;
  color: #e2e8f0;
}

.af-dim { color: #64748b; }

.af-replay-result {
  color: #22c55e;
  font-weight: 700;
  font-size: 0.78rem;
}

.af-proj-content {
  text-align: center;
}

.af-proj-label {
  font-size: 0.75rem;
  color: #e2e8f0;
}

.af-proj-value {
  font-size: 1.2rem;
  font-weight: 700;
  color: #22c55e;
}

.af-proj-meta {
  font-size: 0.65rem;
  color: #64748b;
}

.af-note {
  background: rgba(168, 85, 247, 0.1);
  border: 1px solid #a855f7;
  border-radius: 8px;
  padding: 0.4rem 1.5rem;
  color: #a855f7;
  font-weight: 600;
  font-size: 0.8rem;
  text-align: center;
}
</style>
