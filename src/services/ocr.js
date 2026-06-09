import Tesseract from 'tesseract.js'

// =============================================
// Enhanced OCR Service
// Multi-frame, confidence-scored, cleaned output
// =============================================

let workerReady = false
let scheduler = null

/**
 * Initialize Tesseract worker pool (call early).
 */
export async function initOCR() {
  if (workerReady) return
  try {
    scheduler = Tesseract.createScheduler()
    const worker = await Tesseract.createWorker('eng', 1, {
      logger: () => {},
    })
    scheduler.addWorker(worker)
    workerReady = true
  } catch {
    // Fallback to direct recognize
    workerReady = false
  }
}

/**
 * Run OCR on a single preprocessed image.
 * Returns { text, confidence, words }
 */
export async function recognizeSingle(imageSource, onProgress) {
  const result = await Tesseract.recognize(imageSource, 'eng', {
    logger: (info) => {
      if (info.status === 'recognizing text' && onProgress) {
        onProgress(Math.round(info.progress * 100))
      }
    },
  })

  return {
    text: result.data.text,
    confidence: result.data.confidence,
    words: result.data.words || [],
  }
}

/**
 * Multi-frame OCR: run OCR on multiple preprocessed frames,
 * then select the best result by longest clean text + confidence.
 * @param {string[]} frames - Array of preprocessed image data URLs
 * @param {function} onProgress - Progress callback (0-100)
 * @returns {{ rawText: string, product: object, confidence: number }}
 */
export async function recognizeMultiFrame(frames, onProgress) {
  const results = []
  const total = frames.length

  for (let i = 0; i < total; i++) {
    try {
      const result = await recognizeSingle(frames[i], (p) => {
        if (onProgress) {
          const baseProgress = (i / total) * 100
          const frameProgress = (p / total)
          onProgress(Math.round(baseProgress + frameProgress))
        }
      })
      results.push(result)
    } catch {
      // Skip failed frames
    }
  }

  if (results.length === 0) {
    return {
      rawText: '',
      product: { name: 'Unknown Product', expiry: 'Not found', price: 'Not found', rawLines: [] },
      confidence: 0,
    }
  }

  // Score each result: weight clean text length + confidence
  const scored = results.map((r) => {
    const cleanText = cleanOCRText(r.text)
    const textScore = cleanText.length
    const confScore = r.confidence || 0
    return {
      ...r,
      text: cleanText,
      score: textScore * 0.6 + confScore * 0.4,
    }
  })

  // Select best
  scored.sort((a, b) => b.score - a.score)
  const best = scored[0]

  if (onProgress) onProgress(100)

  const product = extractProductInfo(best.text)

  return {
    rawText: best.text,
    product,
    confidence: Math.round(best.confidence || 0),
  }
}

// =============================================
// Text Cleaning
// =============================================

/**
 * Clean raw OCR text: remove noise, normalize whitespace.
 */
function cleanOCRText(text) {
  if (!text) return ''

  return text
    // Remove isolated single special chars
    .replace(/(?:^|(?<=\s))[^a-zA-Z0-9₹$€£¥%.,/:;\-\s](?=\s|$)/g, '')
    // Normalize multiple spaces
    .replace(/[ \t]+/g, ' ')
    // Remove lines that are just dots, dashes or special chars
    .replace(/^[.\-_=*#|~]+$/gm, '')
    // Normalize newlines
    .replace(/\n{3,}/g, '\n\n')
    // Trim each line
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .join('\n')
    .trim()
}

// =============================================
// Product Info Extraction (enhanced)
// =============================================

function extractProductInfo(text) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 1)

  // --- Price ---
  const pricePatterns = [
    /(?:₹|Rs\.?|INR)\s*(\d+[\.,]?\d*)/i,
    /(?:USD|\$)\s*(\d+[\.,]?\d*)/i,
    /(?:MRP|M\.?R\.?P|Price|Cost|Rate|Amt)\s*[:.=]?\s*(?:₹|Rs\.?|\$)?\s*(\d+[\.,]?\d*)/i,
    /(?:₹|Rs\.?)\s*(\d+)/i,
    /(\d+\.\d{2})/,
  ]
  let price = null
  for (const pattern of pricePatterns) {
    const match = text.match(pattern)
    if (match) {
      price = match[0].trim()
      break
    }
  }

  // --- Expiry Date ---
  const expiryPatterns = [
    /(?:exp(?:iry)?\.?|best\s+before|b\.?\s*b\.?|use\s+by|valid\s+(?:till|until|upto)|consume\s+before|best\s+by)\s*[:.=]?\s*(\d{1,2}\s*[\s\/\-\.]\s*\d{1,2}\s*[\s\/\-\.]\s*\d{2,4})/i,
    /(?:exp(?:iry)?\.?|best\s+before|b\.?\s*b\.?|use\s+by)\s*[:.=]?\s*(\d{1,2}\s*[\s\/\-\.]\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s*[\s\/\-\.]?\s*\d{2,4})/i,
    /(?:exp(?:iry)?\.?|best\s+before|b\.?\s*b\.?|use\s+by)\s*[:.=]?\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s*[\s\/\-\.]?\s*\d{2,4})/i,
    /(?:exp(?:iry)?\.?|best\s+before|b\.?\s*b\.?|use\s+by)\s*[:.=]?\s*(\d{1,2}\s*[\s\/\-\.]\s*\d{2,4})/i,
    /(\d{1,2}[\s\/\-]\d{1,2}[\s\/\-]\d{2,4})/,
  ]
  let expiry = null
  for (const pattern of expiryPatterns) {
    const match = text.match(pattern)
    if (match) {
      expiry = (match[1] || match[0]).trim()
      break
    }
  }

  // --- Product Name ---
  // Strategy: find the most prominent text line
  // Skip metadata lines, use longest meaningful line
  const skipPatterns = /^(?:ingredients?|nutrition|net\s+(?:wt|weight|qty)|mfg|manufactured|packed|batch|lot|lic|fssai|gstin|gst|contents?|storage|stored|keep|allergi|contain|may\s+contain|warning|caution|directions?|serving|size|per\s+serv|energy|fat|protein|carb|sugar|sodium|fibre|fiber|calcium|iron|vitamin)/i

  let productName = null
  let bestNameScore = 0

  for (const line of lines) {
    if (line.length < 3) continue
    if (/^\d+[\.,]?\d*$/.test(line)) continue
    if (skipPatterns.test(line)) continue
    if (price && line.includes(price)) continue
    if (expiry && line.includes(expiry)) continue

    // Score: prefer lines with proper words, reasonable length
    const wordCount = line.split(/\s+/).length
    const hasLetters = /[a-zA-Z]{2,}/.test(line)
    if (!hasLetters) continue

    const score = Math.min(line.length, 60) + wordCount * 5
    if (score > bestNameScore) {
      bestNameScore = score
      productName = line
    }
  }

  return {
    name: productName || 'Unknown Product',
    expiry: expiry || 'Not found',
    price: price || 'Not found',
    rawLines: lines,
  }
}
