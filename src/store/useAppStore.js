import { create } from 'zustand'

const useAppStore = create((set, get) => ({
  // Navigation
  activeTab: 'home',
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Shopping List
  shoppingList: [
    { id: 1, name: 'Organic Milk', quantity: 2, checked: false },
    { id: 2, name: 'Whole Wheat Bread', quantity: 1, checked: false },
    { id: 3, name: 'Fresh Bananas', quantity: 6, checked: true },
    { id: 4, name: 'Greek Yogurt', quantity: 3, checked: false },
  ],
  addToShoppingList: (item) =>
    set((state) => ({
      shoppingList: [
        ...state.shoppingList,
        { ...item, id: Date.now(), checked: false },
      ],
    })),
  removeFromShoppingList: (id) =>
    set((state) => ({
      shoppingList: state.shoppingList.filter((item) => item.id !== id),
    })),
  toggleShoppingItem: (id) =>
    set((state) => ({
      shoppingList: state.shoppingList.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    })),

  // Favorites
  favorites: [
    { id: 1, name: 'Almond Butter', brand: 'Trader Joe\'s', category: 'Pantry' },
    { id: 2, name: 'Oat Milk', brand: 'Oatly', category: 'Dairy Alternative' },
    { id: 3, name: 'Dark Chocolate', brand: 'Lindt', category: 'Snacks' },
  ],
  addFavorite: (item) =>
    set((state) => ({
      favorites: [...state.favorites, { ...item, id: Date.now() }],
    })),
  removeFavorite: (id) =>
    set((state) => ({
      favorites: state.favorites.filter((item) => item.id !== id),
    })),

  // Scan History
  scanHistory: [
    { id: 1, name: 'Organic Cereal', scannedAt: '2 min ago', allergens: ['Gluten'] },
    { id: 2, name: 'Soy Sauce', scannedAt: '15 min ago', allergens: ['Soy', 'Wheat'] },
    { id: 3, name: 'Peanut Butter', scannedAt: '1 hr ago', allergens: ['Peanuts'] },
  ],

  // Settings
  settings: {
    voiceFeedback: true,
    highContrast: false,
    fontSize: 'medium',
    hapticFeedback: true,
  },
  updateSetting: (key, value) =>
    set((state) => ({
      settings: { ...state.settings, [key]: value },
    })),
}))

export default useAppStore
