<script setup>
import { ref } from 'vue'
import FileUploader from '@/components/FileUpload.vue'
import Modal from '@/components/Modal.vue'
import DocumentItem from '@/components/DocumentItem.vue'
import { useIndexedDBStore } from '@/composables/db'
import { useScores } from '@/composables/score'

const { documents } = useIndexedDBStore()
const { referenceKey } = useScores()

const isModalOpen = ref(false)
</script>

<template>
  <h2>Documents</h2>
  <p><button @click="isModalOpen = true">Manage data</button></p>
  <Modal v-model="isModalOpen">
    <h2>Manage data</h2>
    <FileUploader @close-modal="isModalOpen = false" />
  </Modal>
  <ul class="no-list">
    <DocumentItem
      v-for="doc in documents"
      :key="doc.key"
      :document="doc"
      :class="{ reference: referenceKey === doc.key }"
    ></DocumentItem>
  </ul>
</template>
