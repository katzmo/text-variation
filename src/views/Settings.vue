<script setup>
import { useIndexedDBStore } from '@/composables/db'
import { useScores } from '@/composables/score'

const { documents } = useIndexedDBStore()
const { referenceKey, scoreType } = useScores()
</script>

<template>
  <h2>Settings</h2>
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
  </form>
</template>
