<script setup>
import { ref, watch } from 'vue'
import { useCETEI } from '@/composables/cetei'

const props = defineProps({
  docKey: Number,
  name: String,
  xmlString: String,
})

const display = ref()
const { appendXmlString } = useCETEI()

appendXmlString(display, props.xmlString)

defineExpose({
  docKey: props.docKey,
})
</script>

<template>
  <div class="text-sequence" ref="display">
    <div class="identifier">
      <span>{{ name }}</span>
    </div>
  </div>
</template>

<style>
.text-sequence {
  flex: 1 1 0;
  min-width: calc(22rem * var(--zoom-level) * clamp(0.33, var(--zoom-level), 1));
  margin-bottom: auto;
  transition: margin 0.3s ease;

  tei-teiheader,
  tei-text {
    display: block;
    zoom: var(--zoom-level);
    font-size: clamp(33%, 100% * var(--zoom-level), 100%);
    color: oklch(from var(--color-text) l c h / var(--zoom-level));
    margin-left: auto;
    margin-right: auto;
  }

  * {
    pointer-events: none;
  }

  .text-segment,
  [data-id] {
    --color-segment: var(--color-background-soft);
    display: block;
    text-align: justify;
    padding: 0.5em;
    margin-top: 1em;
    background-color: color-mix(
      var(--color-segment) calc(var(--bg-opacity) * 100%),
      var(--color-background-soft)
    );
    transition:
      filter 400ms ease-in-out,
      background-color 200ms ease-in;
    pointer-events: all;
  }

  .highlighted:not(.aligned),
  [data-id]:not(.aligned):hover {
    filter: brightness(0.8);
  }

  .aligned {
    outline: calc(0.25rem / var(--zoom-level)) solid var(--color-border-hover);
    outline-offset: 0.5rem;
    border-radius: var(--border-radius);
    position: relative;
    z-index: 1;
  }

  .identifier {
    background-color: var(--color-background);
    font-size: clamp(60%, 100% * var(--zoom-level), 100%);
    font-weight: 600;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    padding-bottom: 0.5rem;
    position: sticky;
    z-index: 10;
    top: 0;

    span {
      display: inline-block;
      background-color: var(--color-background-mute);
      border-radius: 1em;
      padding: 0.5em;
    }
  }

  &.reference .identifier span {
    background-color: var(--color-text);
    color: var(--color-background);
  }

  tei-fw,
  tei-facsimile,
  :empty {
    display: none;
  }

  tei-row {
    display: block;
  }

  tei-cell {
    display: inline-block;
  }
}
</style>
