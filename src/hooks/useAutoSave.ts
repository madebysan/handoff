import { useCallback, useEffect, useState, type Dispatch } from 'react'
import type { InterviewState, Action } from '../context/interview-state'
import { saveToLocalStorage } from '../lib/storage'

export function useAutoSave(state: InterviewState, dispatch: Dispatch<Action>, enabled: boolean) {
  const [failed, setFailed] = useState(false)
  const save = useCallback(() => {
    const timestamp = new Date().toISOString()
    const ok = saveToLocalStorage({ ...state, lastSaved: timestamp })
    setFailed(!ok)
    if (ok) dispatch({ type: 'SET_LAST_SAVED', timestamp })
  }, [state, dispatch])

  useEffect(() => {
    if (!enabled) return
    const timer = setTimeout(save, 1000)
    window.addEventListener('pagehide', save)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', save)
    }
  }, [enabled, save])

  return { failed: enabled && failed, retry: save }
}
