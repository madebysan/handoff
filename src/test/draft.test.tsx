import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { InterviewProvider, initialState } from '../context/InterviewContext'
import { useInterview } from '../hooks/useInterview'
import { I18nProvider } from '../i18n'

const key = 'handoff-interview-data'
function Editor() {
  const { state, dispatch } = useInterview()
  return <>
    <span>{state.aboutMe.fullName}</span>
    <span>{state.lastSaved ?? 'No save yet'}</span>
    <button onClick={() => dispatch({ type: 'SET_NESTED_FIELD', section: 'aboutMe', field: 'fullName', value: 'New name' })}>Edit</button>
  </>
}

function visit() {
  render(<I18nProvider><InterviewProvider><Editor /></InterviewProvider></I18nProvider>)
}
function wait() { act(() => vi.advanceTimersByTime(5000)) }

beforeEach(() => {
  vi.useFakeTimers()
  // Never touch the platform's own storage, including Node's file-backed implementation.
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (name: string) => values.get(name) ?? null,
    setItem: (name: string, value: string) => { values.set(name, value) },
    removeItem: (name: string) => { values.delete(name) },
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('keeps an existing draft intact while a visitor decides whether to resume', () => {
  const saved = JSON.stringify({ ...initialState, aboutMe: { ...initialState.aboutMe, fullName: 'Sample' } })
  localStorage.setItem(key, saved)
  visit()
  wait()
  expect(localStorage.getItem(key)).toBe(saved)
  fireEvent.click(screen.getByText('Continue'))
  wait()
  expect(screen.getByText('Sample')).toBeVisible()
  expect(localStorage.getItem(key)).toBe(saved)
})

it('does not save a fresh visit or repeatedly rewrite an idle draft', () => {
  const writes = vi.spyOn(localStorage, 'setItem')
  visit()
  wait()
  expect(localStorage.getItem(key)).toBeNull()
  fireEvent.click(screen.getByText('Edit'))
  wait()
  expect(writes.mock.calls.filter(([k]) => k === key)).toHaveLength(1)
  expect(JSON.parse(localStorage.getItem(key)!).lastSaved).toBeTruthy()
})

it('offers recovery on a failed write and only updates the timestamp after retry', () => {
  visit()
  const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw Error('full') })
  fireEvent.click(screen.getByText('Edit'))
  wait()
  expect(screen.getByRole('alert')).toHaveTextContent(/download/i)
  expect(screen.getByText('No save yet')).toBeVisible()
  write.mockRestore()
  fireEvent.click(screen.getByText('Retry'))
  expect(screen.queryByRole('alert')).toBeNull()
  expect(JSON.parse(localStorage.getItem(key)!).aboutMe.fullName).toBe('New name')
})
