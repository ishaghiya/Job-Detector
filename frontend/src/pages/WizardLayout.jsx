import { Outlet, useParams, useNavigate } from 'react-router-dom';
import ProgressBar from '../components/ProgressBar';
import GlassCard from '../components/GlassCard';
import { motion } from 'framer-motion';

const WizardLayout = () => {
  const { step } = useParams();
  const currentStep = parseInt(step, 10) || 1;

  const stepTitles = {
    1: { title: "Let's get started", subtitle: "Tell us a bit about yourself so we can personalize your resume." },
    2: { title: "Upload your resume", subtitle: "We'll use this as the base and rewrite it to match your target job." },
    3: { title: "The job you want", subtitle: "Paste or upload the job description to tailor your resume perfectly." },
    4: { title: "Pick your template", subtitle: "Choose a professional layout for your ATS-optimized resume." },
  };

  const { title, subtitle } = stepTitles[currentStep] || stepTitles[1];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-32">
      {/* Background accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/8 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        className="w-full max-w-2xl relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Progress */}
        <div className="mb-8 px-2">
          <ProgressBar currentStep={currentStep} />
        </div>

        {/* Card */}
        <GlassCard className="p-8 sm:p-10">
          {/* Step header */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
              Step {currentStep} of 4
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{title}</h1>
            <p className="text-white/40 text-sm leading-relaxed">{subtitle}</p>
          </div>

          {/* Step Content */}
          <Outlet />
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default WizardLayout;
