import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ListChecks, Plus, Trash2, Heart, X, ShoppingCart } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import useAppStore from '../store/useAppStore'

export default function ShoppingListPage() {
  const { shoppingList, favorites, addToShoppingList, removeFromShoppingList, toggleShoppingItem, removeFavorite } = useAppStore()
  const [newItem, setNewItem] = useState('')
  const [activeTab, setActiveTab] = useState('list')

  const handleAddItem = (e) => {
    e.preventDefault()
    if (newItem.trim()) {
      addToShoppingList({ name: newItem.trim(), quantity: 1 })
      setNewItem('')
    }
  }

  const completedCount = shoppingList.filter((i) => i.checked).length

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16 bg-grid">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
              My Lists
            </h1>
            <p className="text-surface-400">Organize your shopping items and favorites</p>
          </motion.div>

          {/* Tab Switcher */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex gap-1 p-1 rounded-xl bg-surface-800/50 mb-8 w-fit"
          >
            {[
              { key: 'list', label: 'Shopping List', icon: ShoppingCart, count: shoppingList.length },
              { key: 'favorites', label: 'Favorites', icon: Heart, count: favorites.length },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                  activeTab === tab.key
                    ? 'text-white'
                    : 'text-surface-400 hover:text-surface-200'
                }`}
              >
                {activeTab === tab.key && (
                  <motion.div
                    layoutId="list-tab"
                    className="absolute inset-0 rounded-lg bg-surface-700/60 border border-surface-600/30"
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                  />
                )}
                <tab.icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
                <span className="relative z-10 text-xs px-1.5 py-0.5 rounded-full bg-surface-600/50 text-surface-300">
                  {tab.count}
                </span>
              </button>
            ))}
          </motion.div>

          {/* Shopping List Tab */}
          <AnimatePresence mode="wait">
            {activeTab === 'list' && (
              <motion.div
                key="list"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.3 }}
              >
                {/* Add item */}
                <form onSubmit={handleAddItem} className="flex gap-3 mb-6">
                  <input
                    type="text"
                    placeholder="Add a new item..."
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    className="flex-1 px-5 py-3.5 rounded-xl bg-surface-800/50 border border-surface-700/50 text-white placeholder-surface-500 text-sm outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/25 transition-all"
                  />
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-5 py-3.5 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-500 transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Add</span>
                  </motion.button>
                </form>

                {/* Progress */}
                <div className="mb-6 p-4 rounded-xl glass-light">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-surface-400">Progress</span>
                    <span className="text-sm text-surface-300 font-medium">
                      {completedCount}/{shoppingList.length} items
                    </span>
                  </div>
                  <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-primary-500 to-accent-cyan rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: shoppingList.length > 0 ? `${(completedCount / shoppingList.length) * 100}%` : '0%' }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                {/* Items list */}
                <div className="space-y-2.5">
                  <AnimatePresence>
                    {shoppingList.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.3 }}
                        className="flex items-center gap-3 p-4 rounded-xl glass-light group"
                      >
                        <button
                          onClick={() => toggleShoppingItem(item.id)}
                          className={`w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                            item.checked
                              ? 'bg-accent-emerald border-accent-emerald'
                              : 'border-surface-600 hover:border-primary-400'
                          }`}
                        >
                          {item.checked && (
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                        <span className={`flex-1 text-sm ${item.checked ? 'text-surface-500 line-through' : 'text-white'}`}>
                          {item.name}
                        </span>
                        <span className="text-xs text-surface-500 mr-2">×{item.quantity}</span>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => removeFromShoppingList(item.id)}
                          className="p-1.5 rounded-lg text-surface-600 hover:text-accent-rose hover:bg-accent-rose/10 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {shoppingList.length === 0 && (
                    <div className="text-center py-16">
                      <ListChecks className="w-12 h-12 text-surface-700 mx-auto mb-4" />
                      <p className="text-surface-500">Your shopping list is empty</p>
                      <p className="text-surface-600 text-sm mt-1">Add items above to get started</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Favorites Tab */}
            {activeTab === 'favorites' && (
              <motion.div
                key="favorites"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.3 }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <AnimatePresence>
                    {favorites.map((item, i) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1, transition: { delay: i * 0.06 } }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="relative p-5 rounded-2xl glass-light group"
                      >
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => removeFavorite(item.id)}
                          className="absolute top-3 right-3 p-1.5 rounded-lg text-surface-600 hover:text-accent-rose hover:bg-accent-rose/10 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X className="w-4 h-4" />
                        </motion.button>
                        <div className="w-10 h-10 rounded-xl bg-accent-rose/10 flex items-center justify-center mb-3">
                          <Heart className="w-5 h-5 text-accent-rose" fill="currentColor" />
                        </div>
                        <h3 className="text-sm font-semibold text-white mb-0.5">{item.name}</h3>
                        <p className="text-xs text-surface-500">{item.brand}</p>
                        <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full bg-surface-800 text-surface-400">
                          {item.category}
                        </span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {favorites.length === 0 && (
                  <div className="text-center py-16">
                    <Heart className="w-12 h-12 text-surface-700 mx-auto mb-4" />
                    <p className="text-surface-500">No favorites yet</p>
                    <p className="text-surface-600 text-sm mt-1">Scan products and save your favorites</p>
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
