<script setup>
import { onMounted, ref, watch } from 'vue'
import { watchDebounced } from '@vueuse/core'
import TextSequence from '@/components/TextSequence.vue'
import { useZoom } from '@/composables/zoom'
import { useAlignment } from '@/composables/align'
import { useIndexedDBStore } from '@/composables/db'
import { useScores } from '@/composables/score'

const { documents, lastUpdated } = useIndexedDBStore()
const wrapper = ref(null)
const { currentZoom } = useZoom(wrapper)
const { alignedGroupId, alignSections, alignHeaders, highlightSections, unhighlightSections } =
  useAlignment(wrapper)
const { referenceKey, resetScores, updateScores } = useScores(wrapper)
const sequenceList = ref([])

onMounted(() => {
  // Add hover background
  wrapper.value.addEventListener('mouseover', (event) => {
    if (event.target.dataset.group) {
      highlightSections(`[data-group="${event.target.dataset.group}"]`)
    }
  })
  // Remove hover background
  wrapper.value.addEventListener('mouseout', (event) => {
    if (event.target.dataset.group) {
      unhighlightSections(`[data-group="${event.target.dataset.group}"]`)
    }
  })
  // Align sections
  wrapper.value.addEventListener('click', (event) => {
    const groupId = event.target.dataset.group
    if (groupId) alignedGroupId.value = groupId
  })
})

watch(alignedGroupId, (newId) => {
  alignSections(`[data-group="${newId}"]`, '.text-sequence', currentZoom.value)
})

watch([referenceKey, lastUpdated['documents'], () => sequenceList.value.length], async () => {
  if (sequenceList.value.length) {
    resetScores()
    updateScores(sequenceList.value)
  }
})

watchDebounced(
  currentZoom,
  (newValue) => {
    if (alignedGroupId.value) {
      alignSections(`[data-group="${alignedGroupId.value}"]`, '.text-sequence', newValue, false)
    }
  },
  { debounce: 333 },
)

watchDebounced([currentZoom, () => sequenceList.value.length], alignHeaders, { debounce: 333 })
</script>

<template>
  <div id="sequences" ref="wrapper">
    <TextSequence
      ref="sequenceList"
      v-for="doc in documents"
      :key="doc.key + doc.content.length.toString()"
      :docKey="doc.key"
      :name="doc.id"
      :xmlString="doc.content"
      :class="{ reference: referenceKey === doc.key }"
    ></TextSequence>
  </div>
</template>

<style>
#sequences {
  --zoom-level: 0.5;
  --bg-opacity: max(calc(0.8 - var(--zoom-level)), 0.2);
  display: flex;
  justify-content: flex-start;
  column-gap: max(1rem * var(--zoom-level), var(--margin));
  padding-left: max(1rem * var(--zoom-level), var(--margin));
  padding-right: max(1rem * var(--zoom-level), var(--margin));
  padding-bottom: var(--margin);
  overflow: scroll;
  cursor: default;
  max-height: 90vh;

  tei-header,
  tei-teiheader,
  tei-figure,
  tei-note,
  tei-front,
  tei-back {
    display: none;
  }
}
</style>
