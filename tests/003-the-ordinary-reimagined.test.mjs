import assert from 'node:assert/strict'
import test from 'node:test'
import { useExperienceStore } from '../experiments/003-the-ordinary-reimagined/experienceStore.ts'

test('useExperienceStore lifecycle transitions: intro -> experience -> outro -> resetExperience', () => {
  useExperienceStore.setState({
    chapter: 'intro',
    currentState: 'intro',
    runId: 0,
  })

  const initial = useExperienceStore.getState()
  assert.equal(initial.chapter, 'intro')
  assert.equal(initial.currentState, 'intro')

  // Start experience
  initial.startExperience()
  const started = useExperienceStore.getState()
  assert.equal(started.chapter, 'experience')
  assert.equal(started.currentState, 'monologue1')

  // Scroll-driven state transitions
  for (const state of [
    'ordinary-reveal',
    'ordinary-stillness',
    'distortion',
    'monologue2',
    'extraordinary-reveal',
    'final',
  ]) {
    started.setExperienceState(state)
    assert.equal(useExperienceStore.getState().currentState, state)
  }

  // Enter outro
  useExperienceStore.getState().enterOutro()
  const outro = useExperienceStore.getState()
  assert.equal(outro.chapter, 'outro')
  assert.equal(outro.currentState, 'outro')

  // Reset experience increments runId and returns to intro
  const prevRunId = outro.runId
  outro.resetExperience()
  const reset = useExperienceStore.getState()
  assert.equal(reset.chapter, 'intro')
  assert.equal(reset.currentState, 'intro')
  assert.equal(reset.runId, prevRunId + 1)
})
