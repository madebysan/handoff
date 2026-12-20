import type { InterviewState } from '../context/InterviewContext'

const STORAGE_KEY = 'handoff-interview-data'
const WARNING_SHOWN_KEY = 'handoff-security-warning-shown'

export function saveToLocalStorage(state: InterviewState): boolean {
  try {
    const data = JSON.stringify(state)
    localStorage.setItem(STORAGE_KEY, data)
    return true
  } catch {
    return false
  }
}

export function loadFromLocalStorage(): InterviewState | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      return JSON.parse(data) as InterviewState
    }
  } catch {
    // Corrupted data — silently fail
  }
  return null
}

export function clearLocalStorage(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(WARNING_SHOWN_KEY)
    return true
  } catch {
    return false
  }
}

export function hasSecurityWarningBeenShown(): boolean {
  try { return localStorage.getItem(WARNING_SHOWN_KEY) === 'true' } catch { return false }
}

export function markSecurityWarningShown(): void {
  try { localStorage.setItem(WARNING_SHOWN_KEY, 'true') } catch { /* Session only. */ }
}

export function hasSavedData(): boolean {
  try { return localStorage.getItem(STORAGE_KEY) !== null } catch { return false }
}
