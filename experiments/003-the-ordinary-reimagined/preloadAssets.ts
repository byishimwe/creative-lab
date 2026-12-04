/**
 * Silent, idempotent asset preloader for 003 — The Ordinary, Reimagined.
 * Preloads & async-decodes Act I editorial photos first, followed by Extraordinary hero.
 */

import ceramicCharacter from './assets/editorial-ceramic-character.webp'
import ceramicPurpose from './assets/editorial-ceramic-purpose.webp'
import ceramicPlace from './assets/editorial-ceramic-place.webp'
import watchCharacter from './assets/editorial-watch-character.webp'
import watchPurpose from './assets/editorial-watch-purpose.webp'
import watchPlace from './assets/editorial-watch-place.webp'
import headphonesCharacter from './assets/editorial-headphones-character.webp'
import headphonesPurpose from './assets/editorial-headphones-purpose.webp'
import headphonesPlace from './assets/editorial-headphones-place.webp'
import ordinaryLampHero from './assets/ordinary-lamp-hero.webp'
import extraordinaryLampHero from './assets/extraordinary-lamp-hero.webp'

let preloaded = false

function decodeImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.src = src
    if (typeof img.decode === 'function') {
      img.decode().then(resolve, resolve)
    } else {
      img.onload = () => resolve()
      img.onerror = () => resolve()
    }
  })
}

export function preloadExperimentAssets(): void {
  if (preloaded || typeof window === 'undefined') return
  preloaded = true

  const actOneUrls = [
    ceramicCharacter,
    watchCharacter,
    headphonesCharacter,
    ceramicPurpose,
    watchPurpose,
    headphonesPurpose,
    ceramicPlace,
    watchPlace,
    headphonesPlace,
    ordinaryLampHero,
  ]

  Promise.all(actOneUrls.map(decodeImage)).then(() => {
    void decodeImage(extraordinaryLampHero)
  })
}
