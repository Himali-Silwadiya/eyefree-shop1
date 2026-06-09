import { motion } from 'framer-motion'

export default function FeatureCard({ icon: Icon, title, description, gradient, delay = 0, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className="group relative w-full text-left p-6 rounded-2xl glass-light cursor-pointer overflow-hidden transition-all duration-500 hover:border-primary-500/20"
    >
      {/* Hover glow effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl ${gradient} opacity-20`} />
      </div>

      {/* Icon */}
      <div className={`relative z-10 w-12 h-12 rounded-xl ${gradient} flex items-center justify-center mb-4 shadow-lg`}>
        <Icon className="w-6 h-6 text-white" />
      </div>

      {/* Content */}
      <h3 className="relative z-10 text-lg font-semibold text-white mb-1.5">
        {title}
      </h3>
      <p className="relative z-10 text-sm text-surface-400 leading-relaxed">
        {description}
      </p>

      {/* Bottom accent line */}
      <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${gradient} opacity-0 group-hover:opacity-60 transition-opacity duration-500`} />
    </motion.button>
  )
}
