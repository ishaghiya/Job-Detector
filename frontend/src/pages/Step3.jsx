import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useResume } from '../context/ResumeContext';
import Button from '../components/Button';
import { UploadCloud, FileCheck2, ArrowLeft, ArrowRight, FileText } from 'lucide-react';

const Step3 = () => {
  const { formData, updateFormData } = useResume();
  const navigate = useNavigate();
  const [mode, setMode] = useState(formData.jobFile ? 'file' : 'text');
  const [jobFile, setJobFile] = useState(formData.jobFile || null);
  const [jobText, setJobText] = useState(formData.jobText || '');
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) setJobFile(file);
  };

  const handleContinue = () => {
    if (mode === 'file' && !jobFile) { setError('Please upload a job description PDF.'); return; }
    if (mode === 'text' && jobText.trim().length < 50) { setError('Please paste at least 50 characters of the job description.'); return; }
    updateFormData({ jobFile: mode === 'file' ? jobFile : null, jobText: mode === 'text' ? jobText : '' });
    navigate('/wizard/4');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      {/* Mode toggle */}
      <div className="flex gap-2 mb-6 p-1 bg-white/5 rounded-xl">
        {[
          { key: 'text', label: 'Paste Text', icon: <FileText className="w-4 h-4" /> },
          { key: 'file', label: 'Upload PDF', icon: <UploadCloud className="w-4 h-4" /> },
        ].map((m) => (
          <button
            key={m.key}
            onClick={() => { setMode(m.key); setError(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              mode === m.key ? 'bg-primary text-white shadow-lg shadow-indigo-500/30' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {m.icon} {m.label}
          </button>
        ))}
      </div>

      {mode === 'text' ? (
        <div>
          <label className="text-sm font-medium text-white/70 block mb-2">Job Description *</label>
          <textarea
            value={jobText}
            onChange={(e) => { setJobText(e.target.value); setError(''); }}
            placeholder="Paste the full job description here. The more detail, the better the match…"
            className="input-field resize-none h-52 font-sans"
            style={{ fontFamily: 'Inter, sans-serif' }}
          />
          <div className="flex justify-between text-xs mt-1">
            <span className={jobText.trim().length < 50 ? 'text-white/30' : 'text-success'}>{jobText.trim().length} characters</span>
            <span className="text-white/20">Minimum 50 characters</span>
          </div>
        </div>
      ) : (
        <div>
          <label className="text-sm font-medium text-white/70 block mb-2">Job Description PDF</label>
          <div
            className={`flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-300 ${
              dragging ? 'border-primary bg-primary/10' : jobFile ? 'border-success/40 bg-success/5' : 'border-white/15 hover:border-primary/40'
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={(e) => { if (e.target.files[0]) { setJobFile(e.target.files[0]); setError(''); }}} />
            {jobFile ? (
              <>
                <FileCheck2 className="w-10 h-10 text-success" />
                <p className="text-success font-semibold text-sm">{jobFile.name}</p>
              </>
            ) : (
              <>
                <UploadCloud className="w-10 h-10 text-white/30" />
                <p className="text-white/60 text-sm">Drop job description PDF here, or click to browse</p>
              </>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs text-danger mt-3 font-medium">{error}</p>}

      <div className="flex justify-between mt-8">
        <Button variant="secondary" onClick={() => navigate('/wizard/2')}><ArrowLeft className="w-4 h-4" /> Back</Button>
        <Button variant="primary" onClick={handleContinue}>Continue <ArrowRight className="w-4 h-4" /></Button>
      </div>
    </motion.div>
  );
};

export default Step3;
