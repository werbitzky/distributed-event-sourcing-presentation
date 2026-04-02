<script setup>
// Vector clock visualization showing how clocks evolve
// as events are created and synced between nodes
</script>

<template>
  <div class="vc-container">
    <div class="vc-grid">
      <!-- Node A header -->
      <div class="vc-header vc-node-a-header" style="grid-column: 1 / 3;">Node A</div>
      <!-- Node B header -->
      <div class="vc-header vc-node-b-header" style="grid-column: 4 / 6;">Node B</div>

      <!-- Column labels -->
      <div class="vc-label">Action</div>
      <div class="vc-label">Clock</div>
      <div class="vc-spacer"></div>
      <div class="vc-label">Action</div>
      <div class="vc-label">Clock</div>

      <!-- Row 1: A creates event -->
      <div v-click class="vc-action">Create A&#x2081;</div>
      <div v-click="1" class="vc-clock vc-clock-a">{A:1, B:0}</div>
      <div v-click="1" class="vc-spacer"></div>
      <!-- Row 1: B creates event (concurrent) -->
      <div v-click="2" class="vc-action">Create B&#x2081;</div>
      <div v-click="2" class="vc-clock vc-clock-b">{A:0, B:1}</div>

      <!-- Row 2: A creates another -->
      <div v-click="3" class="vc-action">Create A&#x2082;</div>
      <div v-click="3" class="vc-clock vc-clock-a">{A:2, B:0}</div>
      <div v-click="3" class="vc-spacer"></div>
      <!-- Row 2: B syncs with A -->
      <div v-click="4" class="vc-action">Sync &#x2190; A</div>
      <div v-click="4" class="vc-clock vc-clock-sync">{A:2, B:1}</div>

      <!-- Row 3: A syncs with B -->
      <div v-click="6" class="vc-action">Sync &#x2190; B</div>
      <div v-click="6" class="vc-clock vc-clock-sync">{A:2, B:2}</div>
      <div class="vc-spacer"></div>
      <!-- Row 3: B creates with merged clock -->
      <div v-click="5" class="vc-action">Create B&#x2082;</div>
      <div v-click="5" class="vc-clock vc-clock-b">{A:2, B:2}</div>
    </div>

    <!-- Key insight -->
    <div v-click="7" class="vc-insight">
      <div class="vc-insight-main">merge(a, b) = component-wise max &#x2192; {A: max(2,2), B: max(0,2)} = {A:2, B:2}</div>
      <div class="vc-insight-sub">Both nodes now have the same causal knowledge!</div>
    </div>
  </div>
</template>

<style scoped>
.vc-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;
  margin-top: 0.5rem;
}

.vc-grid {
  display: grid;
  grid-template-columns: auto auto 3rem auto auto;
  gap: 0.5rem 0.8rem;
  align-items: center;
}

.vc-header {
  font-size: 1.1rem;
  font-weight: 700;
  text-align: center;
  padding-bottom: 0.3rem;
  border-bottom: 1px solid #1e293b;
}

.vc-node-a-header { color: #06b6d4; }
.vc-node-b-header { color: #f97316; }

.vc-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.vc-spacer {
  width: 3rem;
}

.vc-action {
  font-size: 0.9rem;
  color: #e2e8f0;
}

.vc-clock {
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.25rem 0.7rem;
  border-radius: 6px;
  text-align: center;
  white-space: nowrap;
}

.vc-clock-a {
  background: rgba(6, 182, 212, 0.15);
  border: 1px solid #06b6d4;
  color: #06b6d4;
}

.vc-clock-b {
  background: rgba(249, 115, 22, 0.15);
  border: 1px solid #f97316;
  color: #f97316;
}

.vc-clock-sync {
  background: rgba(168, 85, 247, 0.15);
  border: 1px solid #a855f7;
  color: #a855f7;
}

.vc-insight {
  background: rgba(168, 85, 247, 0.1);
  border: 1px solid #a855f7;
  border-radius: 10px;
  padding: 0.7rem 1.5rem;
  text-align: center;
  max-width: 40rem;
}

.vc-insight-main {
  color: #a855f7;
  font-weight: 600;
  font-size: 0.9rem;
}

.vc-insight-sub {
  color: #64748b;
  font-size: 0.8rem;
  margin-top: 0.2rem;
}
</style>
