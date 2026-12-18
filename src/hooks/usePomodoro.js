import { useCallback, useEffect, useRef, useState } from 'react'

function getDuration(settings, mode) {
  return (mode === 'focus' ? settings.focusMinutes : settings.breakMinutes) * 60
}

export default function usePomodoro(settings, onComplete) {
  const [mode, setMode] = useState('focus')
  const [status, setStatus] = useState('idle')
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getDuration(settings, 'focus'),
  )
  const [endAt, setEndAt] = useState(null)
  const completedEndAtRef = useRef(null)
  const completionCallbackRef = useRef(onComplete)
  const finishPhaseRef = useRef(null)

  completionCallbackRef.current = onComplete

  const finishPhase = useCallback(
    (expectedEndAt) => {
      if (completedEndAtRef.current === expectedEndAt) return
      completedEndAtRef.current = expectedEndAt

      const completedMode = mode
      const completedDuration = getDuration(settings, completedMode)
      const nextMode = completedMode === 'focus' ? 'break' : 'focus'
      const nextDuration = getDuration(settings, nextMode)
      completionCallbackRef.current(completedMode, completedDuration)
      setMode(nextMode)
      setRemainingSeconds(nextDuration)

      if (settings.autoStart) {
        setEndAt(Date.now() + nextDuration * 1000)
        setStatus('running')
      } else {
        setEndAt(null)
        setStatus('idle')
      }
    },
    [mode, settings],
  )

  finishPhaseRef.current = finishPhase

  useEffect(() => {
    if (status !== 'idle') return
    setRemainingSeconds(getDuration(settings, mode))
  }, [settings.focusMinutes, settings.breakMinutes, status, mode])

  useEffect(() => {
    if (status !== 'running' || endAt === null) return undefined

    const updateRemaining = () => {
      const nextRemaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setRemainingSeconds((current) =>
        current === nextRemaining ? current : nextRemaining,
      )
      if (nextRemaining === 0) finishPhaseRef.current(endAt)
    }

    updateRemaining()
    const intervalId = window.setInterval(updateRemaining, 200)
    return () => window.clearInterval(intervalId)
  }, [status, endAt])

  const start = useCallback(() => {
    if (status === 'running') return
    const duration = remainingSeconds > 0
      ? remainingSeconds
      : getDuration(settings, mode)
    setRemainingSeconds(duration)
    setEndAt(Date.now() + duration * 1000)
    setStatus('running')
  }, [mode, remainingSeconds, settings, status])

  const pause = useCallback(() => {
    if (status !== 'running' || endAt === null) return
    const nextRemaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
    if (nextRemaining === 0) {
      finishPhaseRef.current(endAt)
      return
    }
    setRemainingSeconds(nextRemaining)
    setEndAt(null)
    setStatus('paused')
  }, [endAt, status])

  const reset = useCallback(() => {
    setEndAt(null)
    setStatus('idle')
    setRemainingSeconds(getDuration(settings, mode))
  }, [mode, settings])

  const selectMode = useCallback(
    (nextMode) => {
      if (status !== 'idle' || nextMode === mode) return
      setMode(nextMode)
      setRemainingSeconds(getDuration(settings, nextMode))
    },
    [mode, settings, status],
  )

  return {
    mode,
    status,
    remainingSeconds,
    totalSeconds: getDuration(settings, mode),
    start,
    pause,
    reset,
    selectMode,
  }
}
