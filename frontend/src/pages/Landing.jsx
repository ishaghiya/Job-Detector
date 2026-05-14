import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Zap, Target, Shield, ChevronRight, Star, CheckCircle2, ArrowRight } from 'lucide-react';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: 'easeOut' },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const features = [
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'AI-Powered Rewriting',
    desc: 'Groq AI (Llama 3) rewrites your resume to perfectly match each job description in seconds.',
    color: 'text-warning',
    bg: 'bg-warning/10 border-warning/20',
  },
  {
    icon: <Target className="w-6 h-6" />,
    title: 'ATS Score Analysis',
    desc: 'Instant analysis of how well your resume matches ATS keyword requirements with actionable tips.',
    color: 'text-primary',
    bg: 'bg-primary/10 border-primary/20',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Skill Gap Detection',
    desc: "Identifies exactly which skills you're missing and which keywords you already have covered.",
    color: 'text-success',
    bg: 'bg-success/10 border-success/20',
  },
];

const steps = [
  { num: '01', title: 'Enter Your Info', desc: 'Name, email, phone and location — takes 30 seconds.' },
  { num: '02', title: 'Upload Your Resume', desc: "Upload your existing resume PDF. We'll handle the rest." },
  { num: '03', title: 'Paste Job Description', desc: "Copy-paste or upload the job description you're applying for." },
  { num: '04', title: 'Download & Apply', desc: 'Get your ATS-optimized resume PDF in under 10 seconds.' },
];

const testimonials = [
  { name: 'Sarah K.', role: 'Software Engineer', rating: 5, text: 'Got 3 interview calls in one week after using ResumeAI. My ATS score jumped from 52% to 94%!' },
  { name: 'Marcus T.', role: 'Product Manager', rating: 5, text: 'The skill gap analysis is a game changer. I knew exactly what keywords I needed to add.' },
  { name: 'Priya M.', role: 'Data Scientist', rating: 5, text: "Cleaner, faster, and smarter than any other resume builder I've tried. Absolutely recommend." },
];


const Landing = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 text-center overflow-hidden">
        {/* Ambient orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-32 right-1/4 w-72 h-72 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />

        <motion.div variants={stagger} initial="initial" animate="animate" className="max-w-4xl mx-auto relative z-10">
          {/* Badge */}
          <motion.div {...fadeUp} className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-4 py-2 rounded-full mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            Powered by Groq AI (Llama 3) — Free Forever
          </motion.div>

          {/* Headline */}
          <motion.h1 {...fadeUp} className="text-5xl sm:text-6xl md:text-7xl font-bold leading-tight mb-6 text-white">
            Your resume,
            <br />
            <span className="gradient-text">ATS-optimized</span>
            <br />
            in under 3 minutes.
          </motion.h1>

          {/* Subheadline */}
          <motion.p {...fadeUp} className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            ResumeAI uses advanced AI to tailor your resume to any job description, analyze keyword gaps, and maximize your interview callback rate.
          </motion.p>

          {/* CTAs */}
          <motion.div {...fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/wizard/1"
              className="btn-primary text-base px-8 py-4 rounded-xl no-underline group"
            >
              Generate My Resume Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <span className="text-white/30 text-sm">No sign-up required · Instant results</span>
          </motion.div>

          {/* Social proof */}
          <motion.div {...fadeUp} className="mt-12 flex items-center justify-center gap-6 flex-wrap">
            <div className="flex -space-x-2">
              {['S', 'M', 'P', 'A', 'R'].map((l, i) => (
                <div key={i} className={`w-9 h-9 rounded-full border-2 border-neutral-900 flex items-center justify-center text-xs font-bold text-white ${['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-pink-500', 'bg-blue-500'][i]}`}>{l}</div>
              ))}
            </div>
            <div className="text-left">
              <div className="flex text-warning gap-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-white/50 text-sm">Trusted by <span className="text-white font-semibold">1,000+</span> job seekers</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Metrics Banner */}
      <section className="px-6 pb-16">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { value: '94%', label: 'Avg ATS Score', color: 'gradient-text' },
            { value: '10s', label: 'Generation Time', color: 'gradient-text-green' },
            { value: '3×', label: 'More Callbacks', color: 'gradient-text' },
            { value: '100%', label: 'Free to Use', color: 'gradient-text-green' },
          ].map((m) => (
            <motion.div
              key={m.label}
              className="glass-card p-5 text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
            >
              <p className={`text-3xl font-bold mb-1 ${m.color}`}>{m.value}</p>
              <p className="text-white/40 text-sm">{m.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <motion.h2
            className="text-3xl font-bold text-center text-white mb-3"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          >
            Everything you need to land interviews
          </motion.h2>
          <p className="text-white/40 text-center mb-12">Built for the modern job market where ATS filters reject 75% of applicants.</p>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                className={`glass-card-hover p-6 border ${f.bg}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className={`${f.color} mb-4`}>{f.icon}</div>
                <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            className="text-3xl font-bold text-center text-white mb-3"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          >
            How it works
          </motion.h2>
          <p className="text-white/40 text-center mb-12">From zero to interview-ready in under 3 minutes.</p>

          <div className="grid sm:grid-cols-2 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                className="glass-card p-6 flex gap-4"
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <span className="text-4xl font-black gradient-text opacity-40">{s.num}</span>
                <div>
                  <h3 className="text-white font-semibold mb-1">{s.title}</h3>
                  <p className="text-white/40 text-sm">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <motion.h2
            className="text-3xl font-bold text-center text-white mb-12"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          >
            People are getting hired faster
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                className="glass-card p-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex text-warning gap-0.5 mb-3">
                  {[...Array(t.rating)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-white/70 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <p className="text-white font-semibold text-sm">{t.name}</p>
                  <p className="text-white/40 text-xs">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-6 py-20">
        <motion.div
          className="max-w-3xl mx-auto glass-card p-10 text-center relative overflow-hidden"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-indigo-900/10 pointer-events-none" />
          <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-white mb-3">Ready to get more interviews?</h2>
          <p className="text-white/50 mb-8">Join 1,000+ job seekers who optimized their resume with AI. It's free.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/wizard/1" className="btn-primary text-base px-8 py-4 rounded-xl no-underline">
              Start for Free — No Sign Up <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="mt-6 flex items-center justify-center gap-6 flex-wrap text-white/30 text-xs">
            {['✓ Free forever', '✓ No sign up', '✓ Instant results', '✓ PDF download'].map((v) => (
              <span key={v}>{v}</span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-white/5 text-center text-white/20 text-sm">
        <p>© 2025 ResumeAI by Igloo Automations. All rights reserved.</p>
        <p className="mt-1">Your data is never stored after download. Privacy first.</p>
      </footer>
    </div>
  );
};

export default Landing;
