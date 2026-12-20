import { downloadDraft } from '../lib/downloadDraft'
import { useCallback, useState, useReducer, type ReactNode } from 'react'
import { useI18n } from '../i18n'
import { useAutoSave } from '../hooks/useAutoSave'
import {
  clearLocalStorage,
  hasSavedData,
  hasSecurityWarningBeenShown,
  loadFromLocalStorage,
  markSecurityWarningShown,
} from '../lib/storage'
import { InterviewContext } from './interview-context'
import { initialState, interviewReducer, type Action, type InterviewState } from './interview-state'

interface Draft { state: InterviewState; dirty: boolean }

function reduceDraft(draft: Draft, action: Action | { type: 'RESUME'; state: InterviewState }): Draft {
  if (action.type === 'RESUME') return { state: action.state, dirty: false }
  const state = interviewReducer(draft.state, action)
  switch (action.type) {
    case 'SET_CURRENT_SECTION': return { state, dirty: draft.dirty }
    case 'RESET_STATE':
    case 'SET_LAST_SAVED': return { state, dirty: false }
    default: return { state, dirty: true }
  }
}

export function InterviewProvider({ children }: { children: ReactNode }) {
  const { locale, t } = useI18n()
  const [{ state, dirty }, dispatch] = useReducer(reduceDraft, { state: initialState, dirty: false })
  const [showResume, setShowResume] = useState(() => hasSavedData())
  const [showSecurityWarning, setShowSecurityWarning] = useState(false)
  const [confirmingFresh, setConfirmingFresh] = useState(false)

  const [clearFailed, setClearFailed] = useState(false)
  const { failed, retry } = useAutoSave(state, dispatch, dirty && !showResume)

  const handleResume = () => {
    const saved = loadFromLocalStorage()
    if (saved) {
      dispatch({ type: 'RESUME', state: saved })
      if (!hasSecurityWarningBeenShown()) {
        setShowSecurityWarning(true)
      }
    }
    setShowResume(false)
  }

  const handleStartFresh = useCallback(() => {
    if (!confirmingFresh) {
      setConfirmingFresh(true)
      return
    }
    if (!clearLocalStorage()) {
      setClearFailed(true)
      return
    }
    dispatch({ type: 'RESET_STATE' })
    setShowResume(false)
    setConfirmingFresh(false)
  }, [confirmingFresh])

  // Called when the questionnaire opens, so the note appears before anything is typed.
  // While the resume dialog is up, resuming shows it instead.
  const showPrivacyNotice = useCallback(() => {
    if (!showResume && !hasSecurityWarningBeenShown()) {
      setShowSecurityWarning(true)
    }
  }, [showResume])

  const handleDismissWarning = () => {
    markSecurityWarningShown()
    setShowSecurityWarning(false)
  }

  const savedDate = state.lastSaved
    ? new Date(state.lastSaved).toLocaleDateString(locale)
    : null

  return (
    <InterviewContext.Provider value={{ state, dispatch, showPrivacyNotice }}>
      {showResume && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg">
            <h3 className="text-lg font-bold text-foreground mb-2">{t.interview.resume.title}</h3>
            <p className="text-secondary-foreground text-sm mb-6">
              {t.interview.resume.body(savedDate)}
            </p>
            {clearFailed && <p role="alert">{t.interview.clearFailed}</p>}
            <div className="flex gap-3">
              <button
                onClick={handleResume}
                className="flex-1 bg-primary text-primary-foreground px-4 py-2.5 rounded-button font-semibold hover:bg-primary/90 transition-colors"
              >
                {t.interview.resume.continue}
              </button>
              <button
                onClick={handleStartFresh}
                className={`flex-1 px-4 py-2.5 rounded-button font-medium transition-colors ${
                  confirmingFresh
                    ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                    : 'border border-border text-secondary-foreground hover:bg-secondary'
                }`}
              >
                {confirmingFresh ? t.interview.resume.confirmFresh : t.interview.resume.startFresh}
              </button>
            </div>
          </div>
        </div>
      )}

      {showSecurityWarning && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg">
            <h3 className="text-lg font-bold text-foreground mb-2">{t.interview.security.title}</h3>
            <p className="text-secondary-foreground text-sm mb-4">
              {t.interview.security.body}
            </p>
            <p className="text-secondary-foreground text-sm mb-6">
              {t.interview.security.followup}
            </p>
            <button
              onClick={handleDismissWarning}
              className="w-full bg-primary text-primary-foreground px-4 py-2.5 rounded-button font-semibold hover:bg-primary/90 transition-colors"
            >
              {t.interview.security.action}
            </button>
          </div>
        </div>
      )}

      {failed && (
        <div role="alert" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-lg rounded-xl border border-destructive bg-background p-4 text-foreground shadow-lg">
          <p>{t.interview.unsaved}</p>
          <div className="mt-2 flex gap-4 font-medium underline">
            <button onClick={retry}>{t.interview.retrySave}</button>
            <button onClick={() => downloadDraft(state)}>{t.interview.downloadDraft}</button>
          </div>
        </div>
      )}
      {children}
    </InterviewContext.Provider>
  )
}
