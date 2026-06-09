import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Volume2, MessageCircle } from 'lucide-react'
import useVoiceAssistant from '../hooks/useVoiceAssistant'

// =============================================
// Floating Voice Indicator – always-visible UI
// =============================================

export default function VoiceIndicator() {
  const {
    isListening,
    isSpeaking,
    transcript,
    feedback,
    supported,
    toggleListening,
  } = useVoiceAssistant()

  if (!supported) return null

  // Determine ring color
  const ringColor = isSpeaking
    ? 'from-accent-amber to-accent-rose'
    : isListening
    ? 'from-accent-emerald to-accent-cyan'
    : 'from-surface-600 to-surface-700'

  const statusLabel = isSpeaking
    ? 'Speaking...'
    : isListening
    ? 'Listening...'
    : 'Mic Off'

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Transcript / feedback bubble */}
      <AnimatePresence>
        {(transcript || feedback) && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="max-w-xs sm:max-w-sm"
          >
            <div className="glass rounded-2xl p-4 shadow-2xl shadow-black/30">
              {/* Feedback line */}
              {feedback && (
                <div className="flex items-start gap-2 mb-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-primary-400 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-primary-300 font-medium leading-snug">
                    {feedback}
                  </p>
                </div>
              )}
              {/* Live transcript */}
              {transcript && (
                <div className="flex items-start gap-2">
                  <Mic className="w-3.5 h-3.5 text-accent-emerald mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-white font-medium leading-snug">
                    "{transcript}"
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mic button */}
      <div className="relative">
        {/* Pulsing rings when listening */}
        <AnimatePresence>
          {isListening && (
            <>
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                className={`absolute inset-0 rounded-full bg-gradient-to-r ${ringColor}`}
              />
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
                className={`absolute inset-0 rounded-full bg-gradient-to-r ${ringColor}`}
              />
            </>
          )}

          {/* Speaking indicator rings */}
          {isSpeaking && (
            <>
              <motion.div
                initial={{ scale: 1, opacity: 0.3 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'easeOut' }}
                className={`absolute inset-0 rounded-full bg-gradient-to-r ${ringColor}`}
              />
            </>
          )}
        </AnimatePresence>

        {/* Main button */}
        <motion.button
          onClick={toggleListening}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          className={`relative w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 ${
            isSpeaking
              ? 'bg-gradient-to-br from-accent-amber to-accent-rose shadow-accent-amber/30'
              : isListening
              ? 'bg-gradient-to-br from-accent-emerald to-accent-cyan shadow-accent-emerald/30'
              : 'bg-surface-800 border border-surface-700 shadow-black/40 hover:border-surface-600'
          }`}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
        >
          {isSpeaking ? (
            <Volume2 className="w-6 h-6 text-white" />
          ) : isListening ? (
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <Mic className="w-6 h-6 text-white" />
            </motion.div>
          ) : (
            <MicOff className="w-6 h-6 text-surface-400" />
          )}
        </motion.button>

        {/* Status label */}
        <motion.div
          initial={false}
          animate={{ opacity: 1 }}
          className={`absolute -left-2 top-1/2 -translate-y-1/2 -translate-x-full px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap ${
            isSpeaking
              ? 'bg-accent-amber/15 text-accent-amber'
              : isListening
              ? 'bg-accent-emerald/15 text-accent-emerald'
              : 'bg-surface-800 text-surface-500'
          }`}
        >
          {statusLabel}
        </motion.div>
      </div>
    </div>
  )
}
