// =============================================
// Image Preprocessing Pipeline
// Canvas-based image enhancement for OCR accuracy
// =============================================

/**
 * Full preprocessing pipeline for OCR accuracy.
 * Steps: crop ROI → grayscale → contrast → threshold → sharpen
 * @param {string} imageDataUrl - Full frame data URL
 * @param {object} roi - { x, y, width, height } relative to video (0-1 normalized)
 * @returns {Promise<string>} Processed image data URL
 */
export function preprocessImage(imageDataUrl, roi = null) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      // Step 1: Crop to ROI
      let sx = 0, sy = 0, sw = img.width, sh = img.height
      if (roi) {
        sx = Math.round(img.width * roi.x)
        sy = Math.round(img.height * roi.y)
        sw = Math.round(img.width * roi.width)
        sh = Math.round(img.height * roi.height)
      }

      // Scale up small crops for better OCR
      const scale = Math.max(1, Math.min(3, 1500 / Math.max(sw, sh)))
      canvas.width = Math.round(sw * scale)
      canvas.height = Math.round(sh * scale)

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)

      // Step 2: Get pixel data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data

      // Step 3: Convert to grayscale
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
        data[i] = gray
        data[i + 1] = gray
        data[i + 2] = gray
      }

      // Step 4: Increase contrast (stretch histogram)
      let min = 255, max = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] < min) min = data[i]
        if (data[i] > max) max = data[i]
      }
      const range = max - min || 1
      for (let i = 0; i < data.length; i += 4) {
        const stretched = ((data[i] - min) / range) * 255
        data[i] = stretched
        data[i + 1] = stretched
        data[i + 2] = stretched
      }

      // Step 5: Adaptive threshold (Otsu-like)
      const histogram = new Array(256).fill(0)
      for (let i = 0; i < data.length; i += 4) {
        histogram[Math.round(data[i])]++
      }
      const totalPixels = data.length / 4
      let sum = 0
      for (let i = 0; i < 256; i++) sum += i * histogram[i]

      let sumB = 0, wB = 0, wF = 0, maxVariance = 0, threshold = 128
      for (let t = 0; t < 256; t++) {
        wB += histogram[t]
        if (wB === 0) continue
        wF = totalPixels - wB
        if (wF === 0) break
        sumB += t * histogram[t]
        const mB = sumB / wB
        const mF = (sum - sumB) / wF
        const variance = wB * wF * (mB - mF) * (mB - mF)
        if (variance > maxVariance) {
          maxVariance = variance
          threshold = t
        }
      }

      // Apply threshold
      for (let i = 0; i < data.length; i += 4) {
        const val = data[i] > threshold ? 255 : 0
        data[i] = val
        data[i + 1] = val
        data[i + 2] = val
      }

      ctx.putImageData(imageData, 0, 0)

      // Step 6: Sharpen using convolution
      sharpen(ctx, canvas.width, canvas.height)

      resolve(canvas.toDataURL('image/png'))
    }
    img.src = imageDataUrl
  })
}

/**
 * Simple 3x3 sharpening kernel convolution.
 */
function sharpen(ctx, w, h) {
  const src = ctx.getImageData(0, 0, w, h)
  const dst = ctx.createImageData(w, h)
  const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0]
  const sd = src.data, dd = dst.data

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      for (let c = 0; c < 3; c++) {
        let val = 0
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const idx = ((y + ky) * w + (x + kx)) * 4 + c
            val += sd[idx] * kernel[(ky + 1) * 3 + (kx + 1)]
          }
        }
        dd[(y * w + x) * 4 + c] = Math.min(255, Math.max(0, val))
      }
      dd[(y * w + x) * 4 + 3] = 255
    }
  }
  ctx.putImageData(dst, 0, 0)
}

// =============================================
// Image Quality Analysis
// =============================================

/**
 * Analyze image quality: blur detection + brightness.
 * Uses Laplacian variance for blur and average luminance for brightness.
 * @param {HTMLVideoElement} video
 * @returns {{ isBlurry: boolean, isDark: boolean, isBright: boolean, blurScore: number, brightness: number }}
 */
export function analyzeImageQuality(video) {
  const canvas = document.createElement('canvas')
  const size = 200 // Analyze at small size for speed
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, 0, 0, size, size)

  const imageData = ctx.getImageData(0, 0, size, size)
  const data = imageData.data

  // Convert to grayscale array
  const gray = []
  let totalBrightness = 0
  for (let i = 0; i < data.length; i += 4) {
    const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    gray.push(g)
    totalBrightness += g
  }

  // Average brightness (0-255)
  const avgBrightness = totalBrightness / gray.length

  // Laplacian variance for blur detection
  // Higher variance = sharper image
  let laplacianSum = 0
  let count = 0
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = y * size + x
      const lap = -4 * gray[idx]
        + gray[idx - 1] + gray[idx + 1]
        + gray[idx - size] + gray[idx + size]
      laplacianSum += lap * lap
      count++
    }
  }
  const blurScore = laplacianSum / count

  return {
    isBlurry: blurScore < 50,          // Threshold tuned for real-world
    isDark: avgBrightness < 40,
    isBright: avgBrightness > 230,
    blurScore: Math.round(blurScore),
    brightness: Math.round(avgBrightness),
  }
}

/**
 * Capture just the ROI region from a video element.
 * @param {HTMLVideoElement} video
 * @param {object} roi - { x, y, width, height } normalized (0-1)
 * @returns {string} Data URL of the cropped region
 */
export function captureROI(video, roi) {
  const vw = video.videoWidth || 640
  const vh = video.videoHeight || 480
  const canvas = document.createElement('canvas')

  const sx = Math.round(vw * roi.x)
  const sy = Math.round(vh * roi.y)
  const sw = Math.round(vw * roi.width)
  const sh = Math.round(vh * roi.height)

  canvas.width = sw
  canvas.height = sh
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh)

  return canvas.toDataURL('image/png')
}
