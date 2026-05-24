// useSpeechRecognition.ts

import { useState, useEffect, useCallback, useRef } from "react"

// Silence timeout in ms — how long to wait after the user stops speaking
// before auto-submitting. Increase this if it still cuts off too early.
const SILENCE_TIMEOUT_MS = 3500

export function useSpeechRecognition(
  onResult: (transcript: string) => void
) {
  const [isRecording, setIsRecording] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState("")
  const [finalTranscript, setFinalTranscript] = useState("")
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const finalTranscriptRef = useRef("")

  // Keep ref in sync with state
  useEffect(() => {
    finalTranscriptRef.current = finalTranscript
  }, [finalTranscript])

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
  }, [])

  const resetSilenceTimer = useCallback(() => {
    clearSilenceTimer()
    silenceTimerRef.current = setTimeout(() => {
      // Auto-submit after prolonged silence
      if (recognitionRef.current && finalTranscriptRef.current.trim()) {
        recognitionRef.current.stop()
      }
    }, SILENCE_TIMEOUT_MS)
  }, [clearSilenceTimer])

  useEffect(() => {
    if (typeof window === "undefined") return

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return

    const rec = new SpeechRecognition()
    rec.continuous = true        // Keep listening until manually stopped
    rec.interimResults = true    // Show partial results in real-time
    rec.lang = "en-US"
    rec.maxAlternatives = 1

    rec.onresult = (event) => {
      let interim = ""
      let final = ""

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          final += result[0].transcript + " "
        } else {
          interim += result[0].transcript
        }
      }

      if (final) {
        setFinalTranscript(final.trim())
      }
      setInterimTranscript(interim)

      // Reset silence timer every time we get new speech input
      resetSilenceTimer()
    }

    rec.onerror = (event) => {
      // "no-speech" is not a real error, just means silence
      if (event.error === "no-speech") return
      console.error("Speech recognition error:", event.error)
      setIsRecording(false)
      clearSilenceTimer()
    }

    rec.onend = () => {
      setIsRecording(false)
      clearSilenceTimer()

      const transcript = finalTranscriptRef.current.trim()

      // Submit the collected transcript
      if (transcript) {
        onResult(transcript)
      }

      // Reset for next recording session
      setFinalTranscript("")
      setInterimTranscript("")
      finalTranscriptRef.current = ""
    }

    recognitionRef.current = rec

    return () => {
      clearSilenceTimer()
      rec.abort()
    }
  }, [onResult, resetSilenceTimer, clearSilenceTimer])

  const startRecording = useCallback(() => {
    if (!recognitionRef.current) return
    setFinalTranscript("")
    setInterimTranscript("")
    finalTranscriptRef.current = ""
    try {
      recognitionRef.current.start()
      setIsRecording(true)
    } catch (e) {
      console.error("Failed to start speech recognition:", e)
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (!recognitionRef.current) return
    clearSilenceTimer()
    recognitionRef.current.stop()
  }, [clearSilenceTimer])

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }, [isRecording, startRecording, stopRecording])

  // Combined display text: finalized words + current interim
  const currentTranscript = (finalTranscript + " " + interimTranscript).trim()

  return { isRecording, toggleRecording, currentTranscript }
}
