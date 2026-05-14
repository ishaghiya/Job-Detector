import { motion } from 'framer-motion';

const steps = [
  { num: 1, label: 'Your Info' },
  { num: 2, label: 'Resume' },
  { num: 3, label: 'Job Description' },
  { num: 4, label: 'Template' },
];

const ProgressBar = ({ currentStep }) => {
  const pct = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="w-full">
      {/* Step labels */}
      <div className="flex justify-between mb-3">
        {steps.map((s) => (
          <div key={s.num} className="flex flex-col items-center gap-1 flex-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                s.num < currentStep
                  ? 'bg-success text-white shadow-lg shadow-emerald-500/30'
                  : s.num === currentStep
                  ? 'bg-primary text-white shadow-lg shadow-indigo-500/40 ring-2 ring-indigo-400/30'
                  : 'bg-white/10 text-white/30'
              }`}
            >
              {s.num < currentStep ? '✓' : s.num}
            </div>
            <span
              className={`text-xs hidden sm:block font-medium transition-colors duration-300 ${
                s.num === currentStep ? 'text-primary' : s.num < currentStep ? 'text-success' : 'text-white/30'
              }`}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Track */}
      <div className="relative h-1 bg-white/10 rounded-full mx-4 overflow-hidden">
        <motion.div
          className="absolute left-0 top-0 h-full bg-gradient-to-r from-primary to-indigo-400 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
