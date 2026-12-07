<script setup>
import { RouterView } from 'vue-router'
import DocumentList from './views/DocumentList.vue'
import Settings from './views/Settings.vue'
</script>

<template>
  <aside>
    <Settings />
    <DocumentList />
  </aside>
  <main>
    <RouterView />
  </main>
</template>
