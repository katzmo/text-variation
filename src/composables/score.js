import { ref } from 'vue'
import { asc } from '@/utils/utils'
import { useIndexedDBStore } from '@/composables/db'

const referenceKey = ref(null)
const scoreType = ref(null) // possible values: "similarity", "position"
const scoreColors = ref(['var(--color-score-0)', 'var(--color-score-100)'])

/**
 * A composable assigning a background to grouped elements.
 *
 * @param {Object} wrapper - A ref object of the DOM wrapper element.
 * @param {Object} [options] - Configuration options for score behavior.
 * @param {number} [options.classes] - Array of score class names, starting lowest.
 * @returns {Object} An object containing score-related functions and reactive properties.
 */
export function useScores(wrapper, options = {}) {
  const { dbExec } = useIndexedDBStore()

  /**
   * Get current segment scores and group IDs for a document.
   *
   * @param {Number} docKey - Key of the document to update.
   * @returns {Promise<Map>} Resolves to a map of <segKey: {scores, id}>
   */
  const getScores = async (docKey) => {
    const tx = await dbExec(['groups', 'scores'], 'transaction', 'readonly')
    const scoreIndex = referenceKey.value ? 'docKeys' : 'docKey'
    const scoreValue = referenceKey.value ? [docKey, referenceKey.value].sort(asc) : docKey
    const [scores, groups] = await Promise.all([
      tx.objectStore('scores').index(scoreIndex).getAll(scoreValue),
      tx.objectStore('groups').index('docKey').getAll(docKey),
    ])
    await tx.done
    const segScores = new Map(groups.map((g) => [g.segKey, { groupId: g.id, scores: [] }]))
    for (const { docKeys, segKeys, score } of scores) {
      const index = docKeys.indexOf(docKey)
      segScores.get(segKeys[index]).scores.push(score)
    }
    return segScores
  }

  /**
   * Set segment background-colors according to their current score.
   *
   * @param {Array<TextSequence>} sequences - Array of TextSequence components.
   * @param {Array<string>} [colors] - A list of background colors (different to similar).
   * @returns {Promise<void>} Resolves when scores have been updated.
   */
  const updateScores = async (sequences, colors = scoreColors.value) => {
    const getColor =
      colors.length === 2
        ? (score) => `color-mix(in oklch, ${colors[1]} ${score * 100}%, ${colors[0]})` // continous scale
        : (score) => colors[Math.floor(score * (colors.length - 1))] // discrete scale (last value == 100%)
    if (referenceKey.value) {
      const referenceItem = sequences.find((seq) => seq.docKey === referenceKey.value)
      sequences = sequences.filter((seq) => seq !== referenceItem)
      referenceItem.$el.querySelectorAll(`[data-group]`).forEach((segment) => {
        updateGroupBackground(segment.dataset.group, getColor(0)) // default: no similarity
        segment.style.setProperty('--color-segment', getColor(1)) // self: 100% similarity
        segment.dataset.score = 100
      })
    }
    for (const { docKey, $el } of sequences) {
      const segScores = await getScores(docKey)
      segScores.forEach(({ scores, groupId }) => {
        if (scores.length) {
          const score = scores.reduce((a, b) => a + b, 0) / scores.length // average score
          const element = $el.querySelector(`[data-group="${groupId}"]`)
          if (element) {
            element.dataset.score = Math.floor(score * 100)
            element.style.setProperty('--color-segment', getColor(score))
          }
        }
      })
    }
  }

  /**
   * Set segment background-color according to its position in the reference doc.
   *
   * @param {Array<TextSequence>} sequences - Array of TextSequence components.
   */
  const updatePosition = (sequences) => {
    if (referenceKey.value) {
      const referenceItem = sequences.find((seq) => seq.docKey === referenceKey.value)
      const segments = referenceItem.$el.querySelectorAll('[data-id')
      // Gradient from oklch(0.95 0.1 109) to oklch(0.15 0.1 265) crossing 360° 1-2x
      const hueRange = segments.length < 30 ? 156 + 360 : 156 + 360 * 2
      segments.forEach((segment, index) => {
        const hue = (index / segments.length) * hueRange + 109
        const lightness = (index / segments.length) * -0.8 + 0.95
        const color = `oklch(${lightness} 0.1 ${hue})`
        const group = segment.dataset.group
        if (group) updateGroupBackground(group, color)
        else segment.style.setProperty('--color-segment', color)
      })
    }
  }

  /**
   * Set the same background on all segments in a group.
   *
   * @param {string} group - The group ID.
   * @param {string} color - The color value.
   */
  const updateGroupBackground = (group, color) => {
    wrapper.value.querySelectorAll(`[data-group="${group}"]`).forEach((segment) => {
      segment.style.setProperty('--color-segment', color)
    })
  }

  /**
   * Remove segment specific background-colors and scores.
   */
  const resetScores = () => {
    const segments = wrapper.value?.querySelectorAll('[data-id')
    segments?.forEach((segment) => {
      delete segment.dataset.score
      segment.style.removeProperty('--color-segment')
    })
  }

  /**
   * Apply an update function that matches the current settings.
   */
  const updateSegments = (...args) => {
    resetScores()
    if (scoreType.value === 'similarity') updateScores(...args)
    if (scoreType.value === 'position' && referenceKey.value) updatePosition(...args)
  }

  return {
    referenceKey,
    scoreType,
    scoreColors,
    getScores,
    updateScores,
    updatePosition,
    resetScores,
    updateSegments,
  }
}
