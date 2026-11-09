import test from 'node:test'
import assert from 'node:assert/strict'

// Test the core state machine logic independently
test('ONE MATCH — state machine: lifecycle, 3-match accounting, and discovery persistence', async (t) => {
  // Simple simulation of ExperienceStore logic
  class TestExperienceStore {
    constructor() {
      this.reset()
    }

    reset() {
      this.phase = 'READY'
      this.matchesRemaining = 3
      this.activeMatchNumber = 1
      this.burnProgress = 0
      this.strikeProgress = 0
      this.discoveries = {
        root: { discovered: false, progress: 0 },
        leaf: { discovered: false, progress: 0 },
        bloom: { discovered: false, progress: 0 },
      }
      this.totalDiscoveriesCount = 0
      this.allDiscovered = false
    }

    pickupMatch() {
      if (this.phase !== 'READY' && this.phase !== 'READY_NEXT') return false
      if (this.matchesRemaining <= 0) return false
      this.phase = 'HOLDING'
      this.strikeProgress = 0
      return true
    }

    updateStrike(progress) {
      if (this.phase !== 'HOLDING' && this.phase !== 'STRIKING') return
      this.strikeProgress = progress
      if (progress >= 0.85) {
        this.triggerIgnition()
      } else if (progress > 0) {
        this.phase = 'STRIKING'
      }
    }

    cancelStrike() {
      if (this.phase === 'STRIKING') {
        this.phase = 'HOLDING'
        this.strikeProgress = 0
      }
    }

    triggerIgnition() {
      if (this.phase !== 'HOLDING' && this.phase !== 'STRIKING') return false
      this.matchesRemaining--
      this.activeMatchNumber = 3 - this.matchesRemaining
      this.phase = 'BURNING'
      return true
    }

    discover(region) {
      if (!this.discoveries[region].discovered) {
        this.discoveries[region].discovered = true
        this.discoveries[region].progress = 1
        this.totalDiscoveriesCount++
        if (this.totalDiscoveriesCount === 3) {
          this.allDiscovered = true
          this.phase = 'FINAL_REVEAL'
        }
      }
    }

    extinguish() {
      this.phase = 'EXTINGUISHING'
      if (this.allDiscovered || this.matchesRemaining <= 0) {
        this.phase = 'FINAL_REVEAL'
      } else {
        this.phase = 'READY_NEXT'
      }
    }
  }

  await t.test('initial state has 3 matches and no discoveries', () => {
    const store = new TestExperienceStore()
    assert.equal(store.matchesRemaining, 3)
    assert.equal(store.phase, 'READY')
    assert.equal(store.totalDiscoveriesCount, 0)
    assert.equal(store.allDiscovered, false)
  })

  await t.test('pickup transitions to HOLDING without consuming a match', () => {
    const store = new TestExperienceStore()
    assert.equal(store.pickupMatch(), true)
    assert.equal(store.phase, 'HOLDING')
    assert.equal(store.matchesRemaining, 3)
  })

  await t.test('failed or canceled strike does not consume a match', () => {
    const store = new TestExperienceStore()
    store.pickupMatch()
    store.updateStrike(0.4)
    assert.equal(store.phase, 'STRIKING')
    store.cancelStrike()
    assert.equal(store.phase, 'HOLDING')
    assert.equal(store.matchesRemaining, 3)
  })

  await t.test('valid strike above threshold triggers ignition and consumes exactly 1 match', () => {
    const store = new TestExperienceStore()
    store.pickupMatch()
    store.updateStrike(0.9)
    assert.equal(store.phase, 'BURNING')
    assert.equal(store.matchesRemaining, 2)
    assert.equal(store.activeMatchNumber, 1)
  })

  await t.test('discoveries persist and accumulate across matches', () => {
    const store = new TestExperienceStore()
    // Match 1
    store.pickupMatch()
    store.updateStrike(0.9)
    store.discover('root')
    assert.equal(store.discoveries.root.discovered, true)
    store.extinguish()
    assert.equal(store.phase, 'READY_NEXT')

    // Discoveries must persist when match 1 burns out
    assert.equal(store.discoveries.root.discovered, true)
    assert.equal(store.totalDiscoveriesCount, 1)

    // Match 2
    store.pickupMatch()
    store.updateStrike(0.9)
    store.discover('leaf')
    assert.equal(store.discoveries.leaf.discovered, true)
    assert.equal(store.totalDiscoveriesCount, 2)
  })

  await t.test('anti-softlock ensures final reveal triggers after 3rd match even if items were missed', () => {
    const store = new TestExperienceStore()
    // Match 1
    store.pickupMatch()
    store.updateStrike(0.9)
    store.extinguish()

    // Match 2
    store.pickupMatch()
    store.updateStrike(0.9)
    store.extinguish()

    // Match 3
    store.pickupMatch()
    store.updateStrike(0.9)
    assert.equal(store.matchesRemaining, 0)
    store.extinguish()

    // After 3rd match, must transition to FINAL_REVEAL rather than softlocking
    assert.equal(store.phase, 'FINAL_REVEAL')
  })

  await t.test('reset returns state completely to initial baseline', () => {
    const store = new TestExperienceStore()
    store.pickupMatch()
    store.updateStrike(0.9)
    store.discover('root')
    store.discover('leaf')
    store.discover('bloom')
    assert.equal(store.allDiscovered, true)

    store.reset()
    assert.equal(store.matchesRemaining, 3)
    assert.equal(store.phase, 'READY')
    assert.equal(store.totalDiscoveriesCount, 0)
    assert.equal(store.allDiscovered, false)
  })
})
