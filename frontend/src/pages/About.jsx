import { motion } from 'framer-motion'
import { Shield, Award, Users, TrendingUp } from 'lucide-react'
import useSEO from '../hooks/useSEO'

export default function About() {
  useSEO({
    title: 'About Us | Bharat Properties',
    description: 'Learn about Bharat Properties — our mission, values, and commitment to helping Indian families find verified homes with confidence.',
    url: `${window.location.origin}/about`,
  })

  return (
    <div className="pt-16 min-h-screen bg-[#080a0f]">
      {/* Hero */}
      <div className="relative py-24 text-center overflow-hidden border-b border-[#222939]"
        style={{
          backgroundColor: '#080a0f',
          backgroundImage: 'radial-gradient(600px circle at 50% 20%, rgba(245, 158, 11, 0.12), transparent 65%), linear-gradient(to right, rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.028) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 44px 44px, 44px 44px',
        }}>
        <p className="estate-eyebrow mb-3">Our story</p>
        <motion.h1 initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }}
          className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#f3f5f8] mb-4">
          About <span className="text-[#f59e0b]">Bharat Properties</span>
        </motion.h1>
        <p className="text-[#96a1b4] max-w-xl mx-auto px-4 leading-relaxed">
          Founded in 2015, we are India's most trusted real estate platform connecting millions of buyers, sellers, and renters every day.
        </p>
      </div>

      {/* Mission */}
      <section className="py-16 bg-[#080a0f]">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <p className="estate-eyebrow mb-2">Our Mission</p>
          <h2 className="section-heading mb-5">Making Real Estate Simple, Transparent & Accessible</h2>
          <p className="text-[#96a1b4] max-w-3xl mx-auto leading-relaxed">
            We believe that finding a home should be exciting, not stressful. With cutting-edge technology, verified listings, and a dedicated team, we help every Indian family find their dream property with confidence and ease.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-14 border-y border-[#222939] bg-[#0b0e14]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-5">
          {[
            { icon: Shield, label: 'Trust & Transparency', color: 'text-sky-400' },
            { icon: Award,  label: 'Excellence',           color: 'text-[#f59e0b]' },
            { icon: Users,  label: 'Customer First',       color: 'text-emerald-400' },
            { icon: TrendingUp, label: 'Innovation',       color: 'text-[#fbbf24]' },
          ].map(({ icon: Icon, label, color }, i) => (
            <motion.div key={label} initial={{ opacity:0,y:20 }} whileInView={{ opacity:1,y:0 }} viewport={{ once:true }}
              transition={{ delay: i*0.1 }} className="bg-[#10141d] border border-[#222939] rounded-2xl p-6 text-center">
              <Icon size={30} className={`${color} mx-auto mb-3`} />
              <p className="font-bold text-[#f3f5f8] text-sm">{label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="py-16 bg-[#080a0f]">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <p className="estate-eyebrow mb-2">Our People</p>
          <h2 className="section-heading mb-6">Meet the Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-[#10141d] rounded-2xl p-8 border border-[#222939] hover:border-[#f59e0b]/40 transition-colors"
            >
              <div className="w-16 h-16 bg-[#f59e0b]/15 border border-[#f59e0b]/30 text-[#f59e0b] rounded-xl flex items-center justify-center text-xl font-extrabold mx-auto mb-4">
                TM
              </div>
              <h3 className="text-xl font-extrabold text-[#f3f5f8]">Tanuj Misal</h3>
              <p className="text-[#f59e0b] font-semibold text-sm mb-3">Real Estate & Finance</p>
              <p className="text-[#96a1b4] text-sm leading-relaxed">
                Bringing over 6 years of deep expertise in real estate markets and financial structuring to help you make the best property investments.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-[#10141d] rounded-2xl p-8 border border-[#222939] hover:border-[#f59e0b]/40 transition-colors"
            >
              <div className="w-16 h-16 bg-[#f59e0b]/15 border border-[#f59e0b]/30 text-[#f59e0b] rounded-xl flex items-center justify-center text-xl font-extrabold mx-auto mb-4">
                HG
              </div>
              <h3 className="text-xl font-extrabold text-[#f3f5f8]">Harshvardhan Ghadge</h3>
              <p className="text-[#f59e0b] font-semibold text-sm mb-3">Technology</p>
              <p className="text-[#96a1b4] text-sm leading-relaxed">
                With 2 years of experience building modern technology platforms, driving the digital experience and innovation behind Bharat Properties.
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}
