<script setup>
import { RouterView } from 'vue-router'
import Collapsible from './components/Collapsible.vue'
import DocumentList from './views/DocumentList.vue'
import Settings from './views/Settings.vue'
</script>

<template>
  <aside>
    <Collapsible title="Settings"><Settings /></Collapsible>
    <Collapsible title="Documents"><DocumentList /></Collapsible>
  </aside>
  <main>
    <RouterView />
  </main>
</template>
