import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ScanLine, ShieldCheck, Mic, Sparkles, ArrowRight, Eye, Accessibility, Volume2 } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import Footer from '../components/Footer'

const features = [
  {
    icon: ScanLine,
    title: 'Smart Scanning',
    description: 'Point your camera at any product to instantly identify it with AI-powered recognition.',
    gradient: 'bg-gradient-to-br from-primary-500 to-primary-700',
  },
  {
    icon: Volume2,
    title: 'Voice Feedback',
    description: 'Get real-time audio descriptions of products, prices, and nutritional information.',
    gradient: 'bg-gradient-to-br from-accent-cyan to-primary-500',
  },
  {
    icon: ShieldCheck,
    title: 'Allergen Alerts',
    description: 'Automatically detect allergens and dietary restrictions to keep you safe.',
    gradient: 'bg-gradient-to-br from-accent-emerald to-accent-cyan',
  },
  {
    icon: Accessibility,
    title: 'Fully Accessible',
    description: 'Built from the ground up with accessibility-first design principles.',
    gradient: 'bg-gradient-to-br from-accent-amber to-accent-rose',
  },
]

const stats = [
  { value: '50K+', label: 'Products Scanned' },
  { value: '10K+', label: 'Active Users' },
  { value: '99.2%', label: 'Accuracy Rate' },
  { value: '4.9★', label: 'User Rating' },
]

export default function LandingPage() {
  return (
    <PageTransition>
      <div className="relative min-h-screen overflow-hidden">
        {/* ==================== HERO SECTION ==================== */}
        <section className="relative min-h-screen flex items-center justify-center bg-grid">
          {/* Ambient glows */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-radial-glow pointer-events-none" />
          <div className="absolute top-32 left-20 w-72 h-72 bg-primary-500/10 rounded-full blur-[120px] animate-pulse-glow pointer-events-none" />
          <div className="absolute top-48 right-20 w-64 h-64 bg-accent-cyan/8 rounded-full blur-[100px] animate-pulse-glow pointer-events-none" style={{ animationDelay: '1.5s' }} />

          {/* Floating orbs */}
          <motion.div
            className="absolute top-40 left-[15%] w-2 h-2 bg-primary-400 rounded-full"
            animate={{ y: [-10, 10, -10], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute top-60 right-[20%] w-1.5 h-1.5 bg-accent-cyan rounded-full"
            animate={{ y: [10, -10, 10], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />
          <motion.div
            className="absolute bottom-40 left-[30%] w-1 h-1 bg-accent-emerald rounded-full"
            animate={{ y: [-8, 8, -8], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          />

          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-32 pb-20">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-light mb-8"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent-amber" />
              <span className="text-xs font-medium text-surface-300">AI-Powered Accessibility</span>
            </motion.div>

            {/* Main heading */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[0.95] mb-6"
            >
              <span className="text-white">Independence</span>
              <br />
              <span className="text-white">in Every </span>
              <span className="gradient-text">Aisle</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="text-lg sm:text-xl text-surface-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              EyeFree Shop empowers visually impaired shoppers with AI-driven product 
              scanning, voice guidance, and smart shopping tools — making grocery 
              shopping truly independent.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                to="/scan"
                id="cta-start-scanning"
                className="group relative inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold shadow-xl shadow-primary-500/25 hover:shadow-primary-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
              >
                <ScanLine className="w-5 h-5" />
                Start Scanning
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl glass text-surface-300 font-medium hover:text-white hover:border-surface-600 transition-all duration-300"
              >
                Explore Dashboard
              </Link>
            </motion.div>

            {/* Stats strip */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto"
            >
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.8 + i * 0.1 }}
                  className="text-center"
                >
                  <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-xs text-surface-500 uppercase tracking-wider">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ==================== FEATURES SECTION ==================== */}
        <section className="relative py-24 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Designed for <span className="gradient-text">Everyone</span>
              </h2>
              <p className="text-surface-400 max-w-xl mx-auto">
                Powerful features that make shopping accessible, safe, and enjoyable for all users.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ y: -6 }}
                  className="group relative p-6 rounded-2xl glass-light overflow-hidden"
                >
                  {/* Hover glow */}
                  <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-primary-500" />

                  <div className={`w-12 h-12 rounded-xl ${feature.gradient} flex items-center justify-center mb-4 shadow-lg`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-surface-400 leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== HOW IT WORKS ==================== */}
        <section className="relative py-24 sm:py-32 border-t border-surface-800/50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                How It <span className="gradient-text-warm">Works</span>
              </h2>
              <p className="text-surface-400 max-w-xl mx-auto">
                Three simple steps to a fully accessible shopping experience.
              </p>
            </motion.div>

            <div className="relative">
              {/* Connection line */}
              <div className="hidden md:block absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-surface-700 to-transparent -translate-y-1/2" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  {
                    step: '01',
                    title: 'Point & Scan',
                    desc: 'Open the scanner and point your device at any product on the shelf.',
                    icon: ScanLine,
                  },
                  {
                    step: '02',
                    title: 'Listen & Learn',
                    desc: 'Hear detailed product info, ingredients, allergens, and pricing.',
                    icon: Mic,
                  },
                  {
                    step: '03',
                    title: 'Shop with Confidence',
                    desc: 'Add items to your list, save favorites, and shop independently.',
                    icon: ShieldCheck,
                  },
                ].map((item, i) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, delay: i * 0.15 }}
                    className="relative flex flex-col items-center text-center"
                  >
                    <div className="relative z-10 w-16 h-16 rounded-2xl bg-surface-900 border border-surface-700/50 flex items-center justify-center mb-5">
                      <item.icon className="w-7 h-7 text-primary-400" />
                      <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary-600 text-[10px] text-white font-bold flex items-center justify-center">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                    <p className="text-sm text-surface-400 leading-relaxed max-w-xs">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== CTA SECTION ==================== */}
        <section className="relative py-24 sm:py-32">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative p-10 sm:p-16 rounded-3xl overflow-hidden"
            >
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary-900/60 via-surface-900 to-primary-800/40 border border-primary-500/10 rounded-3xl" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/15 rounded-full blur-[100px]" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent-cyan/10 rounded-full blur-[80px]" />

              <div className="relative z-10 text-center">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                  Ready to shop independently?
                </h2>
                <p className="text-surface-300 max-w-lg mx-auto mb-8">
                  Join thousands of users who have transformed their shopping experience
                  with EyeFree Shop.
                </p>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-white text-surface-900 font-semibold hover:bg-surface-100 shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                >
                  <Eye className="w-5 h-5" />
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        <Footer />
      </div>
    </PageTransition>
  )
}
