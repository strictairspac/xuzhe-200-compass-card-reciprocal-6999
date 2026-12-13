<script setup lang="ts">
import type { RetestSlot, Result } from '../core/types'
import PlotPanel from './PlotPanel.vue'
import MetricsStrip from './MetricsStrip.vue'
defineProps<{ result: Result }>()
function learners(slot: RetestSlot) {
  if (!slot.groups.length && !slot.oneWayGroups.length && !slot.stoppedGroups.length) return '没有练习组依赖这条线。'
  return slot.detail
}
</script>

<template>
  <div class="result-stack" data-testid="result">
    <section class="panel"><h2>{{ result.headline }}</h2><p>{{ result.summary }}</p><MetricsStrip :metrics="result.metrics" /></section>
    <section v-if="result.retest" class="panel" data-testid="retest-plan">
      <div class="actions"><h2>复测排期</h2><StatusPill tone="neutral">一课一条线</StatusPill></div>
      <p>{{ result.retest.note }}</p>
      <div class="retest-grid">
        <div class="retest-slot">
          <small>本节复测</small>
          <h3>{{ result.retest.thisClass?.stationName ?? '无需复测' }}</h3>
          <p v-if="result.retest.thisClass">{{ learners(result.retest.thisClass) }}</p>
        </div>
        <div class="retest-slot">
          <small>下节复测</small>
          <h3>{{ result.retest.nextClass?.stationName ?? '无待复测站点' }}</h3>
          <p v-if="result.retest.nextClass">{{ learners(result.retest.nextClass) }}</p>
        </div>
      </div>
    </section>
    <section class="panel"><PlotPanel :plot="result.plot" />
      <ul class="findings"><li v-for="finding in result.findings" :key="finding.id">
        <div><h3>{{ finding.title }}</h3><p>{{ finding.detail }}</p></div><StatusPill :tone="finding.tone">{{ finding.value }}</StatusPill>
      </li></ul>
    </section>
  </div>
</template>
