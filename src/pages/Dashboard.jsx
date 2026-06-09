import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ScanLine, ListChecks, Heart, Settings, Clock, TrendingUp, ShoppingCart, Bell } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import FeatureCard from '../components/FeatureCard'
import useAppStore from '../store/useAppStore'

const quickActions = [
  {
    icon: ScanLine,
    title: 'Scan Product',
    description: 'Identify products instantly with your camera',
    gradient: 'bg-gradient-to-br from-primary-500 to-primary-700',
    path: '/scan',
  },
  {
    icon: ListChecks,
    title: 'Shopping List',
    description: 'Manage and track your shopping items',
    gradient: 'bg-gradient-to-br from-accent-cyan to-primary-500',
    path: '/list',
  },
  {
    icon: Heart,
    title: 'Favorites',
    description: 'Quick access to your preferred products',
    gradient: 'bg-gradient-to-br from-accent-rose to-primary-500',
    path: '/list',
  },
  {
    icon: Settings,
    title: 'Settings',
    description: 'Customize your accessibility preferences',
    gradient: 'bg-gradient-to-br from-accent-amber to-accent-rose',
    path: '/list',
  },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { shoppingList, favorites, scanHistory } = useAppStore()

  const uncheckedItems = shoppingList.filter((item) => !item.checked).length

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16 bg-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-10"
          >
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                  Welcome back 👋
                </h1>
                <p className="text-surface-400">Your accessible shopping hub at a glance.</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative p-3 rounded-xl glass-light text-surface-400 hover:text-white transition-colors"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-accent-rose rounded-full" />
              </motion.button>
            </div>
          </motion.div>

          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Items to Buy', value: uncheckedItems, icon: ShoppingCart, color: 'text-primary-400' },
              { label: 'Favorites', value: favorites.length, icon: Heart, color: 'text-accent-rose' },
              { label: 'Scanned Today', value: scanHistory.length, icon: ScanLine, color: 'text-accent-cyan' },
              { label: 'Accuracy', value: '99.2%', icon: TrendingUp, color: 'text-accent-emerald' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + i * 0.08 }}
                className="relative p-5 rounded-2xl glass-light group overflow-hidden"
              >
                <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-primary-500/5 group-hover:bg-primary-500/10 transition-colors duration-500" />
                <stat.icon className={`w-5 h-5 ${stat.color} mb-3`} />
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-surface-500 mt-0.5">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mb-10"
          >
            <h2 className="text-xl font-semibold text-white mb-5">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action, i) => (
                <FeatureCard
                  key={action.title}
                  icon={action.icon}
                  title={action.title}
                  description={action.description}
                  gradient={action.gradient}
                  delay={0.1 + i * 0.08}
                  onClick={() => navigate(action.path)}
                />
              ))}
            </div>
          </motion.div>

          {/* Recent Activity + Shopping List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Scans */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="p-6 rounded-2xl glass-light"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-surface-400" />
                  Recent Scans
                </h3>
                <span className="text-xs text-surface-500">Today</span>
              </div>
              <div className="space-y-3">
                {scanHistory.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.6 + i * 0.08 }}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface-800/30 hover:bg-surface-800/50 transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center">
                        <ScanLine className="w-4 h-4 text-primary-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{item.name}</p>
                        <p className="text-xs text-surface-500">{item.scannedAt}</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {item.allergens.map((a) => (
                        <span
                          key={a}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-accent-amber/10 text-accent-amber font-medium"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Shopping List Preview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="p-6 rounded-2xl glass-light"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-surface-400" />
                  Shopping List
                </h3>
                <button
                  onClick={() => navigate('/list')}
                  className="text-xs text-primary-400 hover:text-primary-300 font-medium transition-colors"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-2.5">
                {shoppingList.slice(0, 4).map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.7 + i * 0.08 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/30 hover:bg-surface-800/50 transition-colors"
                  >
                    <button
                      onClick={() => useAppStore.getState().toggleShoppingItem(item.id)}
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
                    <span className={`text-sm flex-1 ${item.checked ? 'text-surface-500 line-through' : 'text-white'}`}>
                      {item.name}
                    </span>
                    <span className="text-xs text-surface-500">×{item.quantity}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
