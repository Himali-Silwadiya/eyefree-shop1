import { useState, useRef, useCallback, useEffect } from 'react'
import useCamera from './useCamera'
import { preprocessImage, analyzeImageQuality, captureROI } from '../services/imageProcessing'
import { recognizeMultiFrame } from '../services/ocr'
import { detectBarcodeFromVideo, lookupProductByBarcode } from '../services/barcode'

// =============================================
// useScanner – Master scanning orchestrator
//
// Pipeline: Camera → Quality Check → Barcode → OCR
// Multi-frame capture, preprocessing, best-result selection
// =============================================

// ROI: center focus box (normalized 0-1)
const ROI = { x: 0.15, y: 0.15, width: 0.7, height: 0.7 }
const MULTI_FRAME_COUNT = 5
const MULTI_FRAME_DELAY_MS = 300

// Voice helper
function speak(text) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) { resolve(); return }
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.95; u.pitch = 1; u.volume = 1
    u.onend = resolve; u.onerror = resolve
    window.speechSynthesis.speak(u)
  })
}

export default function useScanner() {
  const camera = useCamera()

  // States
  const [phase, setPhase] = useState('idle')
  // idle | quality-check | barcode-scan | capturing | processing | done | error
  const [progress, setProgress] = useState(0)
  const [product, setProduct] = useState(null)
  const [rawText, setRawText] = useState('')
  const [confidence, setConfidence] = useState(0)
  const [voiceText, setVoiceText] = useState('')
  const [qualityWarning, setQualityWarning] = useState(null) // { type, message }
  const [scanMethod, setScanMethod] = useState(null) // 'barcode' | 'ocr'
  const [framesCaptured, setFramesCaptured] = useState(0)

  const scanAbortRef = useRef(false)

  // =============================================
  // Quality analysis (runs on-demand)
  // =============================================
  const checkQuality = useCallback(() => {
    if (!camera.videoRef.current || !camera.cameraActive) return null
    const quality = analyzeImageQuality(camera.videoRef.current)

    if (quality.isBlurry) {
      setQualityWarning({ type: 'blur', message: 'Image is blurry — hold steady' })
      return quality
    }
    if (quality.isDark) {
      setQualityWarning({ type: 'dark', message: 'Too dark — move to better lighting' })
      return quality
    }
    if (quality.isBright) {
      setQualityWarning({ type: 'bright', message: 'Too bright — reduce glare' })
      return quality
    }

    setQualityWarning(null)
    return quality
  }, [camera.videoRef, camera.cameraActive])

  // =============================================
  // Main scan pipeline
  // =============================================
  const startScan = useCallback(async () => {
    if (!camera.videoRef.current || !camera.cameraActive) return
    scanAbortRef.current = false

    // Step 1: Quality check
    setPhase('quality-check')
    setProgress(0)
    setProduct(null)
    setRawText('')
    setConfidence(0)
    setScanMethod(null)
    setFramesCaptured(0)

    const quality = checkQuality()
    if (quality && (quality.isBlurry || quality.isDark)) {
      const msg = quality.isBlurry
        ? 'Image is blurry. Please hold the product steady.'
        : 'Too dark. Please move to better lighting.'
      setVoiceText(msg)
      speak(msg)
      setPhase('error')
      return
    }

    // Step 2: Try barcode detection
    setPhase('barcode-scan')
    setVoiceText('Scanning for barcode...')

    try {
      const barcode = await detectBarcodeFromVideo(camera.videoRef.current)

      if (barcode && !scanAbortRef.current) {
        setVoiceText(`Barcode found: ${barcode}. Looking up product...`)
        speak(`Barcode found. Looking up product information.`)
        setProgress(40)

        const barcodeProduct = await lookupProductByBarcode(barcode)
        if (barcodeProduct && !scanAbortRef.current) {
          setScanMethod('barcode')
          setProduct(barcodeProduct)
          setConfidence(100)
          setPhase('done')
          setProgress(100)

          const voiceMsg = `Detected: ${barcodeProduct.name}${barcodeProduct.brand ? `, by ${barcodeProduct.brand}` : ''}.`
          setVoiceText(voiceMsg)
          speak(voiceMsg)
          return
        }
      }
    } catch {
      // Barcode detection failed, continue to OCR
    }

    if (scanAbortRef.current) return

    // Step 3: Multi-frame capture
    setPhase('capturing')
    setVoiceText('Scanning product text... Hold steady.')
    speak('Scanning. Please hold the product steady.')

    const frames = []
    for (let i = 0; i < MULTI_FRAME_COUNT; i++) {
      if (scanAbortRef.current) return

      // Capture ROI from video
      const rawFrame = captureROI(camera.videoRef.current, ROI)
      if (rawFrame) {
        // Preprocess each frame
        const processed = await preprocessImage(rawFrame, null) // already cropped
        frames.push(processed)
        setFramesCaptured(i + 1)
        setProgress(10 + Math.round(((i + 1) / MULTI_FRAME_COUNT) * 30))
      }

      // Delay between frames for varied captures
      if (i < MULTI_FRAME_COUNT - 1) {
        await new Promise((r) => setTimeout(r, MULTI_FRAME_DELAY_MS))
      }
    }

    if (frames.length === 0 || scanAbortRef.current) {
      setPhase('error')
      setVoiceText('Could not capture frames. Try again.')
      speak('Could not capture frames. Please try again.')
      return
    }

    // Step 4: Multi-frame OCR
    setPhase('processing')
    setVoiceText('Processing text...')

    try {
      const result = await recognizeMultiFrame(frames, (p) => {
        setProgress(40 + Math.round(p * 0.6))
      })

      if (scanAbortRef.current) return

      setRawText(result.rawText)
      setConfidence(result.confidence)

      if (!result.rawText || result.rawText.trim().length < 5) {
        setPhase('error')
        setVoiceText('No text detected. Move the product closer and try again.')
        speak('No text detected. Please move the product closer and try again.')
        return
      }

      setScanMethod('ocr')
      setProduct(result.product)
      setPhase('done')
      setProgress(100)

      // Voice feedback
      const parts = [`Detected: ${result.product.name}.`]
      if (result.product.expiry !== 'Not found') parts.push(`Expiry: ${result.product.expiry}.`)
      if (result.product.price !== 'Not found') parts.push(`Price: ${result.product.price}.`)
      const voiceMsg = parts.join(' ')
      setVoiceText(voiceMsg)
      speak(voiceMsg)
    } catch (err) {
      console.error('Scan pipeline error:', err)
      setPhase('error')
      setVoiceText('Scan failed. Please try again.')
      speak('Could not detect clearly. Please try again.')
    }
  }, [camera.videoRef, camera.cameraActive, checkQuality])

  // =============================================
  // Reset / Read aloud
  // =============================================
  const resetScan = useCallback(() => {
    scanAbortRef.current = true
    setPhase('idle')
    setProduct(null)
    setRawText('')
    setConfidence(0)
    setProgress(0)
    setScanMethod(null)
    setFramesCaptured(0)
    setQualityWarning(null)
    setVoiceText('Ready to scan again.')
    speak('Ready to scan again.')
  }, [])

  const readAloud = useCallback(() => {
    if (!product) return
    let msg
    if (product.source === 'barcode') {
      msg = `Product: ${product.name}. ${product.brand ? `Brand: ${product.brand}.` : ''}`
      if (product.allergens?.length) msg += ` Allergens: ${product.allergens.join(', ')}.`
    } else {
      msg = `Product: ${product.name}.`
      if (product.expiry !== 'Not found') msg += ` Expiry: ${product.expiry}.`
      if (product.price !== 'Not found') msg += ` Price: ${product.price}.`
    }
    setVoiceText(msg)
    speak(msg)
  }, [product])

  // Auto-voice guidance when camera starts
  useEffect(() => {
    if (camera.cameraActive && phase === 'idle') {
      setVoiceText('Camera ready. Align product inside the box and tap Scan.')
      speak('Camera is ready. Align the product label inside the box and tap Scan.')
    }
  }, [camera.cameraActive, phase])

  return {
    // Camera pass-through
    ...camera,

    // Scanner state
    phase,
    progress,
    product,
    rawText,
    confidence,
    voiceText,
    qualityWarning,
    scanMethod,
    framesCaptured,

    // Actions
    startScan,
    resetScan,
    readAloud,
    checkQuality,

    // Constants
    ROI,
  }
}
