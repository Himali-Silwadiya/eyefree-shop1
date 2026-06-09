// =============================================
// Barcode + Product Lookup Service
// Uses native BarcodeDetector API + Open Food Facts
// =============================================

/**
 * Detect barcodes from a video element using the native BarcodeDetector API.
 * Falls back gracefully if not supported.
 * @param {HTMLVideoElement} video
 * @returns {Promise<string|null>} barcode string or null
 */
export async function detectBarcodeFromVideo(video) {
  try {
    if ('BarcodeDetector' in window) {
      const detector = new BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'],
      })
      const barcodes = await detector.detect(video)
      if (barcodes.length > 0) {
        return barcodes[0].rawValue
      }
    }
  } catch {
    // BarcodeDetector not supported or failed
  }

  // Fallback: try from canvas snapshot
  try {
    if ('BarcodeDetector' in window) {
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'))
      if (blob) {
        const bitmap = await createImageBitmap(blob)
        const detector = new BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'],
        })
        const barcodes = await detector.detect(bitmap)
        if (barcodes.length > 0) {
          return barcodes[0].rawValue
        }
      }
    }
  } catch {
    // Fallback also failed
  }

  return null
}

/**
 * Look up product info from Open Food Facts API.
 * Returns structured product info or null.
 */
export async function lookupProductByBarcode(barcode) {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    const res = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
      { signal: controller.signal }
    )
    clearTimeout(timeout)

    if (!res.ok) return null

    const data = await res.json()
    if (data.status !== 1 || !data.product) return null

    const p = data.product
    return {
      name: p.product_name || p.generic_name || 'Unknown Product',
      brand: p.brands || '',
      categories: p.categories || '',
      ingredients: p.ingredients_text || '',
      allergens: p.allergens_tags?.map((a) => a.replace('en:', '').replace('-', ' ')) || [],
      nutrition: {
        calories: p.nutriments?.['energy-kcal_100g'] ? `${p.nutriments['energy-kcal_100g']} kcal` : 'N/A',
        fat: p.nutriments?.fat_100g ? `${p.nutriments.fat_100g}g` : 'N/A',
        carbs: p.nutriments?.carbohydrates_100g ? `${p.nutriments.carbohydrates_100g}g` : 'N/A',
        protein: p.nutriments?.proteins_100g ? `${p.nutriments.proteins_100g}g` : 'N/A',
        sugar: p.nutriments?.sugars_100g ? `${p.nutriments.sugars_100g}g` : 'N/A',
      },
      imageUrl: p.image_front_url || p.image_url || null,
      barcode,
      source: 'barcode',
    }
  } catch (err) {
    console.warn('Open Food Facts lookup failed:', err.message)
    return null
  }
}
