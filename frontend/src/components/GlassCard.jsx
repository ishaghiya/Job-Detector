import { motion } from 'framer-motion';
import { clsx } from 'clsx';

const GlassCard = ({ children, className, hover = false, onClick }) => {
  return (
    <motion.div
      className={clsx(hover ? 'glass-card-hover cursor-pointer' : 'glass-card', 'p-6', className)}
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
