import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import useAppStore from '../store/useAppStore'

// =============================================
// Voice Assistant Hook – Web Speech API
// Continuous listening + SpeechSynthesis
// =============================================

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

/**
 * Speak text aloud. Returns a promise that resolves when done.
 */
function speak(text) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve()
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = 1.0
    utterance.volume = 1
    utterance.onend = resolve
    utterance.onerror = resolve
    window.speechSynthesis.speak(utterance)
  })
}

export default function useVoiceAssistant() {
  const navigate = useNavigate()
  const location = useLocation()
  const addToShoppingList = useAppStore((s) => s.addToShoppingList)

  // State
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [lastCommand, setLastCommand] = useState('')
  const [feedback, setFeedback] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [supported, setSupported] = useState(true)

  // Refs
  const recognitionRef = useRef(null)
  const isActiveRef = useRef(true)
  const hasGreetedRef = useRef(false)
  const restartTimeoutRef = useRef(null)

  // =============================================
  // Command processor
  // =============================================
  const processCommand = useCallback(
    (text) => {
      const lower = text.toLowerCase().trim()
      setLastCommand(lower)

      // Navigation commands
      if (lower.includes('scan') && (lower.includes('product') || lower.includes('item') || lower === 'scan')) {
        setFeedback('Opening scanner...')
        speak('Opening the product scanner.').then(() => setIsSpeaking(false))
        setIsSpeaking(true)
        navigate('/scan')
        return true
      }

      if (lower.includes('open list') || lower.includes('shopping list') || lower.includes('my list')) {
        setFeedback('Opening shopping list...')
        speak('Opening your shopping list.').then(() => setIsSpeaking(false))
        setIsSpeaking(true)
        navigate('/list')
        return true
      }

      if (lower.includes('dashboard') || lower.includes('go to dashboard') || lower.includes('home page')) {
        setFeedback('Going to dashboard...')
        speak('Going to the dashboard.').then(() => setIsSpeaking(false))
        setIsSpeaking(true)
        navigate('/dashboard')
        return true
      }

      if (lower.includes('go home') || lower.includes('go to home') || lower === 'home') {
        setFeedback('Going home...')
        speak('Going to the home page.').then(() => setIsSpeaking(false))
        setIsSpeaking(true)
        navigate('/')
        return true
      }

      // Add item command: "add item <name>" or "add <name>"
      const addMatch = lower.match(/add\s+(?:item\s+)?(.+)/)
      if (addMatch && addMatch[1]) {
        const itemName = addMatch[1].replace(/to\s+(?:the\s+)?list$/i, '').trim()
        if (itemName.length > 0) {
          const capitalizedName = itemName.charAt(0).toUpperCase() + itemName.slice(1)
          addToShoppingList({ name: capitalizedName, quantity: 1 })
          setFeedback(`Added "${capitalizedName}" to list`)
          speak(`Added ${capitalizedName} to your shopping list.`).then(() => setIsSpeaking(false))
          setIsSpeaking(true)
          return true
        }
      }

      // Help command
      if (lower.includes('help') || lower.includes('what can you do') || lower.includes('commands')) {
        const helpText = 'You can say: Scan product, Open list, Go to dashboard, or Add item followed by the item name.'
        setFeedback(helpText)
        speak(helpText).then(() => setIsSpeaking(false))
        setIsSpeaking(true)
        return true
      }

      return false
    },
    [navigate, addToShoppingList]
  )

  // =============================================
  // Start / Stop listening
  // =============================================
  const startListening = useCallback(() => {
    if (!SpeechRecognition || !recognitionRef.current) return

    try {
      recognitionRef.current.start()
    } catch {
      // Already started — ignore
    }
  }, [])

  const stopListening = useCallback(() => {
    isActiveRef.current = false
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // Ignore
      }
    }
    setIsListening(false)
  }, [])

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening()
    } else {
      isActiveRef.current = true
      startListening()
    }
  }, [isListening, startListening, stopListening])

  // =============================================
  // Initialize SpeechRecognition
  // =============================================
  useEffect(() => {
    if (!SpeechRecognition) {
      setSupported(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTranscript += result[0].transcript
        } else {
          interimTranscript += result[0].transcript
        }
      }

      // Show live transcript (interim or final)
      const display = finalTranscript || interimTranscript
      if (display) {
        setTranscript(display)
      }

      // Process only final results
      if (finalTranscript) {
        processCommand(finalTranscript)
        // Clear after a delay
        setTimeout(() => setTranscript(''), 3000)
      }
    }

    recognition.onerror = (event) => {
      // "no-speech" and "aborted" are expected in continuous mode
      if (event.error === 'no-speech' || event.error === 'aborted') return
      console.warn('Speech recognition error:', event.error)
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
      // Auto-restart for continuous listening
      if (isActiveRef.current) {
        clearTimeout(restartTimeoutRef.current)
        restartTimeoutRef.current = setTimeout(() => {
          if (isActiveRef.current) {
            try {
              recognition.start()
            } catch {
              // Ignore
            }
          }
        }, 300)
      }
    }

    recognitionRef.current = recognition

    // Auto-start listening + welcome greeting
    const initTimer = setTimeout(() => {
      if (!hasGreetedRef.current) {
        hasGreetedRef.current = true
        setIsSpeaking(true)
        setFeedback('Welcome! Say a command or tap the mic.')
        speak('Welcome to EyeFree Shop. Say Scan, or Shopping List, to get started.').then(() => {
          setIsSpeaking(false)
          isActiveRef.current = true
          try {
            recognition.start()
          } catch {
            // Ignore
          }
        })
      }
    }, 800)

    return () => {
      clearTimeout(initTimer)
      clearTimeout(restartTimeoutRef.current)
      isActiveRef.current = false
      try {
        recognition.stop()
      } catch {
        // Ignore
      }
    }
  }, [processCommand])

  return {
    isListening,
    isSpeaking,
    transcript,
    lastCommand,
    feedback,
    supported,
    toggleListening,
    startListening,
    stopListening,
    speak,
    setFeedback,
  }
}
