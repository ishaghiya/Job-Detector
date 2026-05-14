import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const Navbar = () => {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
      style={{ backdropFilter: 'blur(20px)', background: 'rgba(10,10,26,0.7)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <Link to="/" className="flex items-center gap-2.5 no-underline">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-indigo-500/40">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-lg text-white tracking-tight">
          Resume<span className="gradient-text">AI</span>
        </span>
      </Link>

      <div className="flex items-center gap-4">
        {isLanding ? (
          <>
            <span className="hidden sm:block text-xs font-medium text-success bg-success/10 border border-success/20 px-3 py-1 rounded-full">
              ✦ Free AI-Powered
            </span>
            <Link to="/wizard/1" className="btn-primary text-sm px-5 py-2.5 rounded-xl no-underline">
              Get Started →
            </Link>
          </>
        ) : (
          <Link to="/" className="text-sm text-white/50 hover:text-white transition-colors">
            ← Back to Home
          </Link>
        )}
      </div>
    </motion.nav>
  );
};

export default Navbar;
