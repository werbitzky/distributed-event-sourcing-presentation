<script setup>
// Shows a DAG on the left and the deterministic total order list on the right
// DAG uses SVG only for circles and lines, with HTML labels positioned outside
</script>

<template>
  <div class="to-container">
    <div class="to-split">
      <!-- Left: DAG -->
      <div class="to-dag-side">
        <div class="to-section-title to-dag-title">DAG (partial order)</div>
        <div class="to-dag-wrapper">
          <!-- Row A -->
          <div class="to-row">
            <div class="to-row-label to-label-a">A</div>
            <div class="to-row-events">
              <div class="to-event-cell">
                <div class="to-sigma">&#x3a3;=1</div>
                <div class="to-circle to-circle-a">A&#x2081;</div>
              </div>
              <div class="to-arrow-h">&#x2192;</div>
              <div class="to-event-cell">
                <div class="to-sigma">&#x3a3;=2</div>
                <div class="to-circle to-circle-a">A&#x2082;</div>
              </div>
              <div class="to-arrow-h to-arrow-long">&#x2500;&#x2500;&#x2192;</div>
              <div class="to-event-cell">
                <div class="to-sigma">&#x3a3;=5</div>
                <div class="to-circle to-circle-a">A&#x2083;</div>
              </div>
            </div>
          </div>
          <!-- Cross arrows hint -->
          <div class="to-cross-hint">&#x2199; synced &#x2197;</div>
          <!-- Row B -->
          <div class="to-row">
            <div class="to-row-label to-label-b">B</div>
            <div class="to-row-events">
              <div class="to-event-cell to-offset-b1">
                <div class="to-circle to-circle-b">B&#x2081;</div>
                <div class="to-sigma">&#x3a3;=1</div>
              </div>
              <div class="to-arrow-h to-arrow-long">&#x2500;&#x2500;&#x2192;</div>
              <div class="to-event-cell">
                <div class="to-circle to-circle-b">B&#x2082;</div>
                <div class="to-sigma">&#x3a3;=4</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Divider -->
      <div class="to-divider"></div>

      <!-- Right: Total order list -->
      <div class="to-order-side">
        <div v-click class="to-section-title to-order-title">Total order (deterministic)</div>

        <div class="to-list">
          <div v-click="2" class="to-item to-item-a">
            <span class="to-num">1.</span>
            <span class="to-name to-name-a">A&#x2081;</span>
            <span class="to-detail">&#x3a3;=1, A, seq=1</span>
          </div>
          <div v-click="3" class="to-item to-item-b">
            <span class="to-num">2.</span>
            <span class="to-name to-name-b">B&#x2081;</span>
            <span class="to-detail">&#x3a3;=1, B, seq=1</span>
          </div>
          <div v-click="4" class="to-item to-item-a">
            <span class="to-num">3.</span>
            <span class="to-name to-name-a">A&#x2082;</span>
            <span class="to-detail">&#x3a3;=2, A, seq=2</span>
          </div>
          <div v-click="5" class="to-item to-item-b">
            <span class="to-num">4.</span>
            <span class="to-name to-name-b">B&#x2082;</span>
            <span class="to-detail">&#x3a3;=4, B, seq=2</span>
          </div>
          <div v-click="6" class="to-item to-item-a">
            <span class="to-num">5.</span>
            <span class="to-name to-name-a">A&#x2083;</span>
            <span class="to-detail">&#x3a3;=5, A, seq=3</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Explanation -->
    <div v-click="7" class="to-explanation">
      <div class="to-expl-main">A&#x2081; and B&#x2081; both have &#x3a3;=1 &#x2192; tiebreak by origin UUID &#x2192; A &lt; B &#x2192; A&#x2081; comes first</div>
      <div class="to-expl-sub">Every node computes this exact same order. No coordination needed.</div>
    </div>
  </div>
</template>

<style scoped>
.to-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.8rem;
}

.to-split {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  width: 100%;
}

.to-dag-side {
  flex: 1.2;
}

.to-dag-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-top: 0.5rem;
}

.to-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.to-row-label {
  font-size: 1rem;
  font-weight: 700;
  min-width: 1.5rem;
}

.to-label-a { color: #06b6d4; }
.to-label-b { color: #f97316; }

.to-row-events {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.to-event-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
}

.to-offset-b1 {
  margin-left: 2rem;
}

.to-sigma {
  font-size: 0.65rem;
  color: #64748b;
}

.to-circle {
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 600;
  color: white;
}

.to-circle-a { background: #06b6d4; }
.to-circle-b { background: #f97316; }

.to-arrow-h {
  color: #475569;
  font-size: 0.9rem;
}

.to-arrow-long {
  letter-spacing: -2px;
}

.to-cross-hint {
  text-align: center;
  font-size: 0.7rem;
  color: #a855f7;
  font-style: italic;
  padding: 0 0 0 2rem;
}

.to-divider {
  width: 2px;
  background: #1e293b;
  align-self: stretch;
}

.to-order-side {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.to-section-title {
  font-size: 0.85rem;
  font-weight: 600;
}

.to-dag-title { color: #94a3b8; }
.to-order-title { color: #a855f7; }

.to-list {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.to-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.6rem;
  border-radius: 8px;
  border: 1px solid;
  font-size: 0.85rem;
}

.to-item-a {
  background: rgba(6, 182, 212, 0.12);
  border-color: rgba(6, 182, 212, 0.4);
}

.to-item-b {
  background: rgba(249, 115, 22, 0.12);
  border-color: rgba(249, 115, 22, 0.4);
}

.to-num {
  color: #a855f7;
  font-weight: 700;
  min-width: 1.2rem;
}

.to-name { font-weight: 600; }
.to-name-a { color: #06b6d4; }
.to-name-b { color: #f97316; }

.to-detail {
  color: #64748b;
  font-size: 0.75rem;
  margin-left: auto;
}

.to-explanation {
  background: rgba(168, 85, 247, 0.1);
  border: 1px solid #a855f7;
  border-radius: 10px;
  padding: 0.6rem 1.5rem;
  text-align: center;
  max-width: 42rem;
}

.to-expl-main {
  color: #a855f7;
  font-weight: 600;
  font-size: 0.85rem;
}

.to-expl-sub {
  color: #64748b;
  font-size: 0.78rem;
  margin-top: 0.15rem;
}
</style>
