import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useResume } from '../context/ResumeContext';
import { generateResume } from '../services/api';
import Button from '../components/Button';
import { ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';

const templates = [
  { num: 1, name: 'Standard ATS', desc: 'Arial font, centered header, clean lines', color: 'from-indigo-500/20 to-indigo-900/20', accent: 'border-indigo-400/30' },
  { num: 2, name: 'Modern ATS', desc: 'Helvetica font, left-aligned, spacious', color: 'from-emerald-500/20 to-emerald-900/20', accent: 'border-emerald-400/30' },
  { num: 3, name: 'Executive ATS', desc: 'Times New Roman, serif, underlined header', color: 'from-amber-500/20 to-amber-900/20', accent: 'border-amber-400/30' },
  { num: 4, name: 'Minimal ATS', desc: 'Garamond font, ultra-clean, text-focused', color: 'from-pink-500/20 to-pink-900/20', accent: 'border-pink-400/30' },
];

const Step4 = () => {
  const { formData, updateFormData, setResults, setIsLoading, setError } = useResume();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(formData.templateNum || 1);
  const [loading, setLoading] = useState(false);
  const [genError, setGenError] = useState('');

  const handleGenerate = async () => {
    const finalData = { ...formData, templateNum: selected };
    updateFormData({ templateNum: selected });

    setLoading(true);
    setGenError('');
    setIsLoading(true);

    try {
      const result = await generateResume(finalData);
      setResults(result);
      navigate('/results');
    } catch (err) {
      const msg = err?.response?.data?.error || 'Something went wrong. Please try again.';
      setGenError(msg);
    } finally {
      setLoading(false);
      setIsLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="grid grid-cols-2 gap-4 mb-6">
        {templates.map((t) => (
          <motion.div
            key={t.num}
            onClick={() => setSelected(t.num)}
            className={`relative p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 bg-gradient-to-br ${t.color} ${
              selected === t.num ? `${t.accent} shadow-lg` : 'border-white/10 hover:border-white/20'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {selected === t.num && (
              <CheckCircle2 className="w-5 h-5 text-success absolute top-3 right-3" />
            )}
            {/* Template Preview Lines */}
            <div className="space-y-1.5 mb-3 opacity-60">
              <div className="h-2 bg-white/30 rounded-full w-3/4" />
              <div className="h-1 bg-white/15 rounded-full w-full" />
              <div className="h-1 bg-white/15 rounded-full w-5/6" />
              <div className="h-1 bg-white/15 rounded-full w-4/6" />
            </div>
            <p className="text-white font-semibold text-sm">{t.name}</p>
            <p className="text-white/40 text-xs mt-0.5">{t.desc}</p>
          </motion.div>
        ))}
      </div>

      {genError && (
        <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm mb-4">
          ⚠️ {genError}
        </div>
      )}

      <div className="flex justify-between mt-4">
        <Button variant="secondary" onClick={() => navigate('/wizard/3')} disabled={loading}>
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Button variant="primary" onClick={handleGenerate} loading={loading} disabled={loading}>
          <Sparkles className="w-4 h-4" />
          {loading ? 'Generating…' : 'Generate My Resume'}
        </Button>
      </div>
    </motion.div>
  );
};

export default Step4;
