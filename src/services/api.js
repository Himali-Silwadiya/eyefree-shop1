// Services layer for API calls and external integrations
// This module will house all async logic for product scanning, 
// voice synthesis, and data fetching.

/**
 * Simulate a product lookup by barcode
 * In production, this would call a real API
 */
export async function lookupProduct(barcode) {
  // Simulated delay
  await new Promise((resolve) => setTimeout(resolve, 1500))

  return {
    name: 'Organic Granola Cereal',
    brand: "Nature's Path",
    price: '$5.49',
    weight: '325g',
    ingredients:
      'Whole grain oats, cane sugar, sunflower oil, oat flour, rice flour, molasses, natural flavor, salt',
    allergens: ['Gluten', 'May contain Tree Nuts'],
    nutrition: {
      calories: '210',
      protein: '5g',
      carbs: '42g',
      fat: '3.5g',
      fiber: '3g',
    },
  }
}

/**
 * Read text aloud using the Web Speech API
 */
export function speakText(text) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }
}

/**
 * Stop any ongoing speech
 */
export function stopSpeech() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}
