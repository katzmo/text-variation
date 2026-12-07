<script setup>
import { useIndexedDBStore } from '@/composables/db'
import { useScores } from '@/composables/score'

const { documents } = useIndexedDBStore()
const { referenceKey } = useScores()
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
  </form>
</template>
