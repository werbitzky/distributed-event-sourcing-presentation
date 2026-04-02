<script setup>
// Two-node sync protocol visualization
// Shows State messages, EventBatch exchange, and frontier advancement
</script>

<template>
  <div class="sf-container">
    <!-- Node headers -->
    <div class="sf-header">
      <div class="sf-node sf-node-a">Node A</div>
      <div class="sf-middle-label"></div>
      <div class="sf-node sf-node-b">Node B</div>
    </div>

    <!-- Step 1: Exchange state -->
    <div v-click class="sf-step">
      <div class="sf-side sf-side-a">frontier: {A:3}</div>
      <div class="sf-arrows">
        <div class="sf-arrow sf-arrow-right sf-arrow-purple">State {frontier: {A:3}} &#x2192;</div>
        <div class="sf-arrow sf-arrow-left sf-arrow-purple">&#x2190; State {frontier: {B:2}}</div>
      </div>
      <div class="sf-side sf-side-b">frontier: {B:2}</div>
    </div>

    <!-- Step 2: Compare frontiers -->
    <div v-click="2" class="sf-compare">
      A missing B's events, B missing A's
    </div>

    <!-- Step 3: Exchange event batches -->
    <div v-click="3" class="sf-step">
      <div class="sf-side sf-side-a"></div>
      <div class="sf-arrows">
        <div class="sf-arrow sf-arrow-right sf-arrow-teal">EventBatch [A&#x2081;, A&#x2082;, A&#x2083;] &#x2192;</div>
        <div class="sf-arrow sf-arrow-left sf-arrow-orange">&#x2190; EventBatch [B&#x2081;, B&#x2082;]</div>
      </div>
      <div class="sf-side sf-side-b"></div>
    </div>

    <!-- Step 4: Validate & merge -->
    <div v-click="4" class="sf-step">
      <div class="sf-side sf-side-a sf-validate">
        <div>Validate each event</div>
        <div>Check causal deps</div>
        <div>Advance frontier</div>
      </div>
      <div class="sf-arrows"></div>
      <div class="sf-side sf-side-b sf-validate">
        <div>Validate each event</div>
        <div>Check causal deps</div>
        <div>Advance frontier</div>
      </div>
    </div>

    <!-- Step 5: Converged -->
    <div v-click="5" class="sf-step sf-converged-step">
      <div class="sf-converged-badge">{A:3, B:2}</div>
      <div class="sf-converged-label">Converged!</div>
      <div class="sf-converged-badge">{A:3, B:2}</div>
    </div>
  </div>
</template>

<style scoped>
.sf-container {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  max-width: 44rem;
  margin: 0 auto;
}

.sf-header {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  text-align: center;
}

.sf-node {
  font-size: 1.1rem;
  font-weight: 700;
  padding: 0.4rem;
  border-radius: 8px;
}

.sf-node-a {
  color: #06b6d4;
  background: rgba(6, 182, 212, 0.08);
  border: 1px solid rgba(6, 182, 212, 0.3);
}

.sf-node-b {
  color: #f97316;
  background: rgba(249, 115, 22, 0.08);
  border: 1px solid rgba(249, 115, 22, 0.3);
}

.sf-step {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  align-items: center;
  gap: 0.5rem;
}

.sf-side {
  text-align: center;
  font-size: 0.78rem;
  color: #64748b;
}

.sf-arrows {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.sf-arrow {
  text-align: center;
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
}

.sf-arrow-purple {
  background: rgba(168, 85, 247, 0.12);
  color: #a855f7;
}

.sf-arrow-teal {
  background: rgba(6, 182, 212, 0.12);
  color: #06b6d4;
}

.sf-arrow-orange {
  background: rgba(249, 115, 22, 0.12);
  color: #f97316;
}

.sf-compare {
  text-align: center;
  font-size: 0.8rem;
  color: #ec4899;
  background: rgba(236, 72, 153, 0.08);
  border: 1px solid rgba(236, 72, 153, 0.3);
  border-radius: 8px;
  padding: 0.3rem 1rem;
  max-width: 20rem;
  margin: 0 auto;
}

.sf-validate {
  font-size: 0.72rem;
  color: #94a3b8;
  line-height: 1.5;
}

.sf-converged-step {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1.5rem;
}

.sf-converged-badge {
  background: rgba(34, 197, 94, 0.12);
  border: 1px solid #22c55e;
  color: #22c55e;
  font-weight: 600;
  font-size: 0.85rem;
  padding: 0.25rem 0.8rem;
  border-radius: 6px;
}

.sf-converged-label {
  color: #22c55e;
  font-weight: 700;
  font-size: 1rem;
}
</style>
