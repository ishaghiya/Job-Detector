import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useResume } from '../context/ResumeContext';
import { downloadPdf } from '../services/api';
import Button from '../components/Button';
import GlassCard from '../components/GlassCard';
import { Download, RotateCcw, CheckCircle, XCircle, AlertTriangle, Sparkles } from 'lucide-react';

const ScoreRing = ({ score }) => {
  const pct = Math.min(100, Math.max(0, score));
  const color = pct >= 85 ? '#10B981' : pct >= 60 ? '#F59E0B' : '#EF4444';
  const r = 36;
  const circ = 2 * Math.PI * r;
  const strokeDashoffset = circ - (pct / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="100" height="100" className="-rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <motion.circle
          cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-white">{pct}%</span>
        <span className="text-xs text-white/40">ATS Score</span>
      </div>
    </div>
  );
};

const SkillBadge = ({ skill, variant }) => {
  const styles = {
    matched: 'bg-success/10 border-success/30 text-success',
    missing: 'bg-danger/10 border-danger/30 text-danger',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${styles[variant]}`}>
      {variant === 'matched' ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
      {skill}
    </span>
  );
};

const Results = () => {
  const { results, reset } = useResume();
  const navigate = useNavigate();

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-6">
        <div>
          <p className="text-white/40 mb-4">No results found. Please generate a resume first.</p>
          <Button variant="primary" onClick={() => navigate('/wizard/1')}>Start Over</Button>
        </div>
      </div>
    );
  }

  const { match_score = 0, matched_skills = [], missing_skills = [], resume_text = '' } = results;
  const scoreStatus = match_score >= 85 ? 'great' : match_score >= 60 ? 'moderate' : 'low';

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Success Banner */}
        <motion.div
          className="glass-card p-6 flex flex-col sm:flex-row items-center gap-4 border-success/20 bg-success/5"
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex-shrink-0 w-12 h-12 bg-success/15 rounded-full flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-success" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-white font-bold text-xl">Your ATS-Optimized Resume is Ready!</h2>
            <p className="text-white/50 text-sm mt-0.5">AI has rewritten your resume to match the job description. Download below.</p>
          </div>
          <Button variant="primary" onClick={downloadPdf} size="md">
            <Download className="w-4 h-4" /> Download PDF
          </Button>
        </motion.div>

        {/* Score + Warning */}
        {scoreStatus !== 'great' && (
          <motion.div
            className="glass-card p-4 flex items-center gap-3 border-warning/20 bg-warning/5"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          >
            <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0" />
            <p className="text-warning/80 text-sm">
              {scoreStatus === 'moderate'
                ? 'Your score is decent but could be better. Consider adding the missing skills below.'
                : 'Your score is below 60%. Many ATS systems may filter out this resume. Review missing skills carefully.'}
            </p>
          </motion.div>
        )}

        <div className="grid sm:grid-cols-3 gap-6">
          {/* ATS Score */}
          <motion.div className="glass-card p-6 flex flex-col items-center gap-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <ScoreRing score={match_score} />
            <p className={`text-sm font-semibold ${scoreStatus === 'great' ? 'text-success' : scoreStatus === 'moderate' ? 'text-warning' : 'text-danger'}`}>
              {scoreStatus === 'great' ? '🎉 Excellent Match' : scoreStatus === 'moderate' ? '⚡ Good Progress' : '⚠️ Needs Improvement'}
            </p>
          </motion.div>

          {/* Matched Skills */}
          <motion.div className="glass-card p-6 sm:col-span-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-success" /> Matched Skills ({matched_skills.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {matched_skills.length > 0
                ? matched_skills.map((s) => <SkillBadge key={s} skill={s} variant="matched" />)
                : <p className="text-white/30 text-sm">None detected.</p>
              }
            </div>
          </motion.div>
        </div>

        {/* Missing Skills */}
        {missing_skills.length > 0 && (
          <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-danger" /> Missing Skills ({missing_skills.length})
            </h3>
            <p className="text-white/40 text-xs mb-3">Consider adding these to your resume manually to improve your ATS score further.</p>
            <div className="flex flex-wrap gap-2">
              {missing_skills.map((s) => <SkillBadge key={s} skill={s} variant="missing" />)}
            </div>
          </motion.div>
        )}

        {/* Resume Preview */}
        {resume_text && (
          <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h3 className="text-white font-semibold mb-3">Resume Preview</h3>
            <pre className="text-white/50 text-xs leading-relaxed font-mono whitespace-pre-wrap max-h-64 overflow-y-auto pr-2">
              {resume_text}
            </pre>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div className="flex flex-col sm:flex-row gap-4 justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          <Button variant="primary" onClick={downloadPdf} size="lg">
            <Download className="w-5 h-5" /> Download PDF Resume
          </Button>
          <Button variant="secondary" onClick={() => { reset(); navigate('/wizard/1'); }} size="lg">
            <RotateCcw className="w-4 h-4" /> Start Over
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default Results;
