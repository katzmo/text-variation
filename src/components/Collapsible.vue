<script setup>
import { ref } from 'vue'

const props = defineProps({
  title: String,
})

const isOpen = ref(true)

const toggle = () => {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <section :class="{ collapsible: true, open: isOpen }">
    <h3 role="button" @click="toggle" class="collapsible-header">
      <span>{{ title }}</span>
    </h3>
    <Transition name="slide">
      <div v-if="isOpen" class="collapsible-content">
        <slot></slot>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.collapsible {
  padding-left: 0.33rem;
}

.collapsible-header {
  cursor: pointer;
  display: flex;
  align-items: center;
  position: relative;
}

.collapsible-header::before {
  content: '';
  position: absolute;
  left: -0.66em;
  width: 0.33em;
  height: 0.33em;
  border-top: 0.25em solid transparent;
  border-bottom: 0.25em solid transparent;
  border-left: 0.33em solid #333;
  transition: transform 0.3s ease;
}

.collapsible.open .collapsible-header::before {
  transform: rotate(90deg);
}

/* Transition styles */
@media screen and (prefers-reduced-motion: no-preference) {
  .slide-enter-active,
  .slide-leave-active {
    transition: all 0.3s ease-in;
  }

  .slide-enter-from,
  .slide-leave-to {
    opacity: 0.2;
    max-height: 0;
    padding-top: 0;
    padding-bottom: 0;
  }

  .slide-enter-to,
  .slide-leave-from {
    opacity: 1;
    max-height: 100vh;
  }
}
</style>
