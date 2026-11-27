/**
 * Reset - Act 02
 * Complete blank state between prologue and question
 */

import { useEffect } from 'react'
import { useExperienceStore } from '../experienceStore'

export function Reset() {
  const { transitionTo } = useExperienceStore()
  
  useEffect(() => {
    // Hold the blank state for 1.5 seconds, then show question
    const timer = setTimeout(() => {
      transitionTo('question')
    }, 1500)
    
    return () => clearTimeout(timer)
  }, [transitionTo])
  
  return (
    <div className="fixed inset-0 bg-[#F1EDE5]" />
  )
}
