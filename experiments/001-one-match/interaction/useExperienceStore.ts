import { useSyncExternalStore } from 'react'
import { experienceStore } from './experienceStore'

export function useExperienceStore() {
  return useSyncExternalStore(experienceStore.subscribe, experienceStore.getState, experienceStore.getState)
}
