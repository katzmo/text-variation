<script setup>
import { useIndexedDBStore } from '@/composables/db'
import { useScores } from '@/composables/score'

const { documents } = useIndexedDBStore()
const { referenceKey, scoreColors, scoreType } = useScores()
</script>

<template>
  <form>
    <div>
      <label for="select-reference">Reference document</label>
      <select id="select-reference" v-model="referenceKey">
        <option :value="null">no reference</option>
        <option v-for="doc in documents" :key="doc.key" :value="doc.key">{{ doc.id }}</option>
      </select>
    </div>
    <div>
      <label>Segment background</label>
      <ul class="no-list">
        <li>
          <label>
            <input type="radio" :value="null" v-model="scoreType" />
            <span>no colors</span>
          </label>
        </li>
        <li>
          <label>
            <input type="radio" value="similarity" v-model="scoreType" />
            <span v-if="referenceKey">reference similarity</span>
            <span v-else>average similarity</span>
          </label>
        </li>
        <li v-if="referenceKey">
          <label>
            <input type="radio" value="position" v-model="scoreType" />
            <span>reference position</span>
          </label>
        </li>
      </ul>
    </div>
    <div v-if="scoreType === 'similarity'">
      <label>Similarity gradient</label>
      <div
        id="preview-gradient"
        :style="{
          background: `linear-gradient(90deg in oklch, ${scoreColors[0]}, ${scoreColors[1]})`,
        }"
      >
        <small :style="{ color: `contrast-color(${scoreColors[0]})` }">0%</small>
        <small :style="{ color: `contrast-color(${scoreColors[1]})` }">100%</small>
      </div>
    </div>
  </form>
</template>

<style scoped>
#preview-gradient {
  display: flex;
  justify-content: space-between;
  padding: 0.25rem;
  opacity: 0.6;
}
</style>
