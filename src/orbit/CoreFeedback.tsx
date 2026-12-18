import React, { useEffect, useState } from 'react'
import { AudioLines, CircleAlert, CloudOff, Ellipsis, Loader, Mic, MicOff, Scan, Search, Volume2, Wifi } from 'lucide-react'
import type { SystemState } from '../App'

// Display only. A failed microphone or request must never change the actual
// assistant state, rearm speech recognition or mask a subsequent command.
type Failure = 'VOICE_ERROR' | 'REQUEST_ERROR'
export function useCoreFeedback(visible: boolean, state: SystemState, voiceError: string | null) {
  const [failure, setFailure] = useState<Failure | null>(null)
  useEffect(() => {
    if (voiceError) setFailure('VOICE_ERROR')
    else setFailure(previous => previous === 'VOICE_ERROR' ? null : previous)
  }, [voiceError])
  useEffect(() => {
    if (!visible || state !== 'ONLINE') {
      setFailure(null)
      return
    }
    if (!failure) return
    const timer = window.setTimeout(() => setFailure(null), 4000)
    return () => window.clearTimeout(timer)
  }, [failure, state, visible])
  const error = visible && state === 'ONLINE' ? failure : null
  return {
    state: error ? 'ERROR' as const : state,
    error,
    requestFailed: () => setFailure('REQUEST_ERROR'),
  }
}

const states = {
  BOOTING: [Loader, 'Starting'],
  CONNECTING: [Wifi, 'Connecting'],
  ONLINE: [MicOff, 'Mic off'],
  ONLINE_ACTIVE: [Mic, 'Ready'],
  OFFLINE: [CloudOff, 'Offline'],
  LISTENING: [AudioLines, 'Listening'],
  THINKING: [Ellipsis, 'Thinking'],
  SEARCHING: [Search, 'Searching'],
  ANALYZING: [Scan, 'Analyzing'],
  SPEAKING: [Volume2, 'Speaking'],
  ERROR: [CircleAlert, 'Assistant error'],
  VOICE_ERROR: [MicOff, 'Mic unavailable'],
  REQUEST_ERROR: [CircleAlert, 'Request failed'],
  ARMED: [Mic, 'Wake word armed'],
} as const

export function CoreFeedback({ state, error, armed }: {
  state: SystemState; error: Failure | null; armed: boolean
}) {
  const [Icon, label] = states[error ?? (state === 'ONLINE' && armed ? 'ARMED' : state)]
  return <span className="core-feedback" data-state={state} role="status" aria-atomic="true">
    <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
    {label}
  </span>
}
