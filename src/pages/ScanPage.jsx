import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ScanLine, CameraOff, Zap, Volume2, AlertTriangle,
  RotateCcw, FlipHorizontal2, Package, CalendarClock,
  DollarSign, FileText, Eye, Barcode, Layers, ShieldCheck,
  Sun, EyeOff, Focus, CheckCircle2
} from 'lucide-react'
import PageTransition from '../components/PageTransition'
import useScanner from '../hooks/useScanner'

// =============================================
// Scan Page – Multi-layered smart scanner
// =============================================
export default function ScanPage() {
  const scanner = useScanner()
  const {
    videoRef, canvasRef, cameraActive, cameraError,
    startCamera, stopCamera, toggleCamera,
    phase, progress, product, rawText, confidence,
    voiceText, qualityWarning, scanMethod, framesCaptured,
    startScan, resetScan, readAloud, ROI,
  } = scanner

  const [showRaw, setShowRaw] = useState(false)

  // Auto-start camera
  useEffect(() => {
    startCamera()
    return () => stopCamera()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Phase labels for status bar
  const phaseConfig = {
    idle: { label: 'Camera ready — Align product', color: 'emerald', icon: Focus },
    'quality-check': { label: 'Checking image quality...', color: 'amber', icon: Eye },
    'barcode-scan': { label: 'Looking for barcode...', color: 'cyan', icon: Barcode },
    capturing: { label: `Capturing frames (${framesCaptured}/5)...`, color: 'amber', icon: Layers },
    processing: { label: `Processing OCR (${progress}%)...`, color: 'amber', icon: Zap },
    done: { label: scanMethod === 'barcode' ? 'Product found via barcode!' : 'Product identified!', color: 'emerald', icon: CheckCircle2 },
    error: { label: qualityWarning?.message || 'Detection failed — try again', color: 'rose', icon: AlertTriangle },
  }
  const currentPhase = phaseConfig[phase] || phaseConfig.idle

  // Color mapping
  const colorMap = {
    emerald: { badge: 'bg-accent-emerald/10 text-accent-emerald', dot: 'bg-accent-emerald', border: 'border-accent-emerald' },
    amber: { badge: 'bg-accent-amber/10 text-accent-amber', dot: 'bg-accent-amber', border: 'border-accent-amber' },
    cyan: { badge: 'bg-accent-cyan/10 text-accent-cyan', dot: 'bg-accent-cyan', border: 'border-accent-cyan' },
    rose: { badge: 'bg-accent-rose/10 text-accent-rose', dot: 'bg-accent-rose', border: 'border-accent-rose' },
  }
  const colors = colorMap[currentPhase.color]
  const PhaseIcon = currentPhase.icon

  const isScanning = ['quality-check', 'barcode-scan', 'capturing', 'processing'].includes(phase)

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16 bg-grid">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ===== HEADER ===== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-6"
          >
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
              Smart Scanner
            </h1>
            <p className="text-surface-400 text-sm sm:text-base">
              Barcode detection + Multi-frame OCR with image preprocessing
            </p>
          </motion.div>

          {/* ===== CAMERA PREVIEW ===== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative mb-4"
          >
            <div className="relative aspect-[4/3] sm:aspect-video rounded-3xl overflow-hidden glass-light">
              {/* Video feed */}
              <video
                ref={videoRef}
                autoPlay playsInline muted
                className="absolute inset-0 w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* No camera fallback */}
              {!cameraActive && (
                <div className="absolute inset-0 bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900 flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <CameraOff className="w-14 h-14 text-surface-600 mx-auto" />
                    <p className="text-surface-400 text-sm">{cameraError || 'Starting camera...'}</p>
                    {cameraError && (
                      <button onClick={startCamera} className="mt-2 px-4 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-500 transition-colors">
                        Retry
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ===== ROI FOCUS BOX OVERLAY ===== */}
              {cameraActive && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Darkened outer area (4 rectangles around the ROI) */}
                  <div className="absolute inset-0">
                    {/* Top dark strip */}
                    <div
                      className="absolute left-0 right-0 top-0 bg-surface-950/60"
                      style={{ height: `${ROI.y * 100}%` }}
                    />
                    {/* Bottom dark strip */}
                    <div
                      className="absolute left-0 right-0 bottom-0 bg-surface-950/60"
                      style={{ height: `${(1 - ROI.y - ROI.height) * 100}%` }}
                    />
                    {/* Left dark strip */}
                    <div
                      className="absolute left-0 bg-surface-950/60"
                      style={{
                        top: `${ROI.y * 100}%`,
                        height: `${ROI.height * 100}%`,
                        width: `${ROI.x * 100}%`,
                      }}
                    />
                    {/* Right dark strip */}
                    <div
                      className="absolute right-0 bg-surface-950/60"
                      style={{
                        top: `${ROI.y * 100}%`,
                        height: `${ROI.height * 100}%`,
                        width: `${(1 - ROI.x - ROI.width) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Focus box border */}
                  <div
                    className="absolute"
                    style={{
                      left: `${ROI.x * 100}%`,
                      top: `${ROI.y * 100}%`,
                      width: `${ROI.width * 100}%`,
                      height: `${ROI.height * 100}%`,
                    }}
                  >
                    {/* Animated corner markers */}
                    <motion.div
                      animate={isScanning ? { borderColor: ['#818cf8', '#06b6d4', '#818cf8'] } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute top-0 left-0 w-10 h-10 border-t-[3px] border-l-[3px] border-primary-400 rounded-tl-xl"
                    />
                    <motion.div
                      animate={isScanning ? { borderColor: ['#818cf8', '#06b6d4', '#818cf8'] } : {}}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
                      className="absolute top-0 right-0 w-10 h-10 border-t-[3px] border-r-[3px] border-primary-400 rounded-tr-xl"
                    />
                    <motion.div
                      animate={isScanning ? { borderColor: ['#818cf8', '#06b6d4', '#818cf8'] } : {}}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.4 }}
                      className="absolute bottom-0 left-0 w-10 h-10 border-b-[3px] border-l-[3px] border-primary-400 rounded-bl-xl"
                    />
                    <motion.div
                      animate={isScanning ? { borderColor: ['#818cf8', '#06b6d4', '#818cf8'] } : {}}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                      className="absolute bottom-0 right-0 w-10 h-10 border-b-[3px] border-r-[3px] border-primary-400 rounded-br-xl"
                    />

                    {/* Center guide text */}
                    {phase === 'idle' && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.5, 0.9, 0.5] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <span className="text-xs sm:text-sm text-white/70 bg-surface-950/50 backdrop-blur-sm px-3 py-1.5 rounded-lg font-medium">
                          Align product label here
                        </span>
                      </motion.div>
                    )}

                    {/* Scanning sweep line */}
                    <AnimatePresence>
                      {isScanning && (
                        <motion.div
                          initial={{ top: '0%', opacity: 0 }}
                          animate={{ top: ['0%', '100%', '0%'], opacity: [0, 1, 0] }}
                          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-accent-cyan to-transparent"
                        >
                          <div className="absolute left-1/2 -translate-x-1/2 -top-3 w-32 h-6 bg-accent-cyan/20 blur-xl rounded-full" />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Done checkmark */}
                    <AnimatePresence>
                      {phase === 'done' && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', bounce: 0.4 }}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <div className={`w-16 h-16 rounded-full flex items-center justify-center backdrop-blur-sm ${
                            scanMethod === 'barcode' ? 'bg-accent-cyan/20' : 'bg-accent-emerald/20'
                          }`}>
                            {scanMethod === 'barcode' ? (
                              <Barcode className="w-8 h-8 text-accent-cyan" />
                            ) : (
                              <svg className="w-8 h-8 text-accent-emerald" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* ===== QUALITY WARNING BADGE ===== */}
              <AnimatePresence>
                {qualityWarning && phase !== 'done' && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-4 left-4 right-14 flex justify-center"
                  >
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-amber/15 backdrop-blur-md border border-accent-amber/20">
                      {qualityWarning.type === 'blur' ? (
                        <EyeOff className="w-3.5 h-3.5 text-accent-amber" />
                      ) : (
                        <Sun className="w-3.5 h-3.5 text-accent-amber" />
                      )}
                      <span className="text-xs text-accent-amber font-medium">{qualityWarning.message}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ===== STATUS BAR ===== */}
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="flex items-center justify-center">
                  <motion.div
                    key={phase}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md ${colors.badge}`}
                  >
                    {isScanning ? (
                      <PhaseIcon className="w-4 h-4 animate-pulse" />
                    ) : (
                      <PhaseIcon className="w-4 h-4" />
                    )}
                    <span className="text-xs sm:text-sm font-medium">{currentPhase.label}</span>
                  </motion.div>
                </div>
              </div>

              {/* Camera switch button */}
              {cameraActive && (
                <button
                  onClick={toggleCamera}
                  className="absolute top-4 right-4 p-2.5 rounded-xl bg-surface-900/60 backdrop-blur-sm text-surface-300 hover:text-white hover:bg-surface-800/80 transition-all"
                  aria-label="Switch camera"
                >
                  <FlipHorizontal2 className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* ===== PROGRESS BAR ===== */}
            <AnimatePresence>
              {isScanning && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-2"
                >
                  <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-primary-500 via-accent-cyan to-primary-500"
                      animate={{ width: `${Math.max(progress, 5)}%` }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-1.5 px-1">
                    <span className="text-[10px] text-surface-500 uppercase tracking-wider font-medium">
                      {phase === 'barcode-scan' ? 'Barcode' : phase === 'capturing' ? 'Capture' : phase === 'processing' ? 'OCR' : 'Checking'}
                    </span>
                    <span className="text-[10px] text-surface-500 font-mono">{progress}%</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ===== VOICE FEEDBACK ===== */}
          <AnimatePresence>
            {voiceText && (
              <motion.div
                key={voiceText}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5"
              >
                <div className="flex items-start gap-3 p-4 rounded-2xl glass-light max-w-2xl mx-auto">
                  <Volume2 className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-surface-200 leading-relaxed">{voiceText}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ===== ACTION BUTTONS ===== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center gap-3 mb-8 flex-wrap"
          >
            {phase === 'idle' || phase === 'error' ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={startScan}
                disabled={!cameraActive}
                className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold shadow-xl shadow-primary-500/25 hover:shadow-primary-500/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ScanLine className="w-5 h-5" />
                Scan Product
              </motion.button>
            ) : isScanning ? (
              <button
                disabled
                className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-surface-800 text-surface-300 font-semibold cursor-not-allowed"
              >
                <Zap className="w-5 h-5 animate-pulse text-accent-amber" />
                Scanning...
              </button>
            ) : (
              <>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={resetScan}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl glass text-surface-300 font-medium hover:text-white transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Scan Again
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={readAloud}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-500 transition-all"
                >
                  <Volume2 className="w-4 h-4" />
                  Read Aloud
                </motion.button>
              </>
            )}
          </motion.div>

          {/* ===== PRODUCT RESULT CARD ===== */}
          <AnimatePresence>
            {phase === 'done' && product && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="space-y-4"
              >
                {/* Source badge */}
                <div className="flex items-center justify-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                    scanMethod === 'barcode'
                      ? 'bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20'
                      : 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                  }`}>
                    {scanMethod === 'barcode' ? (
                      <><Barcode className="w-3 h-3" /> Barcode Match</>
                    ) : (
                      <><FileText className="w-3 h-3" /> OCR Analysis</>
                    )}
                  </span>
                  {confidence > 0 && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-accent-emerald/10 text-accent-emerald border border-accent-emerald/20">
                      <ShieldCheck className="w-3 h-3" />
                      {confidence}% confidence
                    </span>
                  )}
                </div>

                {/* Main result card */}
                <div className="p-6 rounded-2xl glass-light">
                  <div className="flex items-center gap-2 mb-5">
                    <Eye className="w-5 h-5 text-primary-400" />
                    <h2 className="text-lg font-bold text-white">Detected Product</h2>
                  </div>

                  {/* Barcode result */}
                  {scanMethod === 'barcode' && product.source === 'barcode' ? (
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        {product.imageUrl && (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-20 h-20 rounded-xl object-cover border border-surface-700/30 flex-shrink-0"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white mb-1">{product.name}</h3>
                          {product.brand && (
                            <p className="text-sm text-surface-400">{product.brand}</p>
                          )}
                          {product.categories && (
                            <p className="text-xs text-surface-500 mt-1">{product.categories}</p>
                          )}
                        </div>
                      </div>

                      {/* Nutrition from API */}
                      {product.nutrition && (
                        <div>
                          <h4 className="text-sm font-semibold text-surface-300 mb-3">Nutrition (per 100g)</h4>
                          <div className="grid grid-cols-5 gap-2">
                            {Object.entries(product.nutrition).map(([key, val]) => (
                              <div key={key} className="text-center p-2.5 rounded-xl bg-surface-800/30">
                                <div className="text-sm font-bold text-white">{val}</div>
                                <div className="text-[10px] text-surface-500 uppercase tracking-wider mt-0.5">{key}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Allergens */}
                      {product.allergens?.length > 0 && (
                        <div className="flex items-start gap-3 p-3 rounded-xl bg-accent-amber/5 border border-accent-amber/10">
                          <AlertTriangle className="w-4 h-4 text-accent-amber flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-semibold text-accent-amber mb-1">Allergens</p>
                            <div className="flex flex-wrap gap-1.5">
                              {product.allergens.map((a) => (
                                <span key={a} className="text-[10px] px-2 py-0.5 rounded-full bg-accent-amber/10 text-accent-amber font-medium capitalize">
                                  {a}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Ingredients */}
                      {product.ingredients && (
                        <div>
                          <h4 className="text-sm font-semibold text-surface-300 mb-1">Ingredients</h4>
                          <p className="text-xs text-surface-400 leading-relaxed">{product.ingredients}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* OCR result - 3 tile layout */
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                        {/* Product Name */}
                        <div className="p-4 rounded-xl bg-surface-800/40 border border-surface-700/30">
                          <div className="flex items-center gap-2 mb-2">
                            <Package className="w-4 h-4 text-primary-400" />
                            <span className="text-xs text-surface-500 uppercase tracking-wider font-medium">Product</span>
                          </div>
                          <p className="text-base font-semibold text-white leading-snug">{product.name}</p>
                        </div>

                        {/* Expiry */}
                        <div className={`p-4 rounded-xl border ${
                          product.expiry !== 'Not found'
                            ? 'bg-accent-amber/5 border-accent-amber/15'
                            : 'bg-surface-800/40 border-surface-700/30'
                        }`}>
                          <div className="flex items-center gap-2 mb-2">
                            <CalendarClock className={`w-4 h-4 ${product.expiry !== 'Not found' ? 'text-accent-amber' : 'text-surface-500'}`} />
                            <span className="text-xs text-surface-500 uppercase tracking-wider font-medium">Expiry</span>
                          </div>
                          <p className={`text-base font-semibold leading-snug ${
                            product.expiry !== 'Not found' ? 'text-accent-amber' : 'text-surface-500'
                          }`}>
                            {product.expiry}
                          </p>
                        </div>

                        {/* Price */}
                        <div className={`p-4 rounded-xl border ${
                          product.price !== 'Not found'
                            ? 'bg-accent-emerald/5 border-accent-emerald/15'
                            : 'bg-surface-800/40 border-surface-700/30'
                        }`}>
                          <div className="flex items-center gap-2 mb-2">
                            <DollarSign className={`w-4 h-4 ${product.price !== 'Not found' ? 'text-accent-emerald' : 'text-surface-500'}`} />
                            <span className="text-xs text-surface-500 uppercase tracking-wider font-medium">Price</span>
                          </div>
                          <p className={`text-base font-semibold leading-snug ${
                            product.price !== 'Not found' ? 'text-accent-emerald' : 'text-surface-500'
                          }`}>
                            {product.price}
                          </p>
                        </div>
                      </div>

                      {/* Tip */}
                      <div className="flex items-start gap-3 p-3 rounded-xl bg-primary-500/5 border border-primary-500/10">
                        <AlertTriangle className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-surface-400 leading-relaxed">
                          For best results, hold the product label flat and ensure good lighting. The scanner works best with printed text on clean labels.
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {/* Raw OCR Text (expandable) */}
                {scanMethod === 'ocr' && (
                  <div className="rounded-2xl glass-light overflow-hidden">
                    <button
                      onClick={() => setShowRaw(!showRaw)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-surface-800/20 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-surface-500" />
                        <span className="text-sm font-medium text-surface-300">Raw OCR Text</span>
                      </div>
                      <motion.span animate={{ rotate: showRaw ? 180 : 0 }} className="text-surface-500 text-sm">▼</motion.span>
                    </button>
                    <AnimatePresence>
                      {showRaw && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <pre className="p-4 pt-0 text-xs text-surface-400 font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                            {rawText || 'No text detected'}
                          </pre>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  )
}
