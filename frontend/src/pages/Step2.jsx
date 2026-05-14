import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useResume } from '../context/ResumeContext';
import Button from '../components/Button';
import { UploadCloud, FileCheck2, ArrowLeft, ArrowRight } from 'lucide-react';

const FileDropzone = ({ value, onChange, error, label, hint }) => {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onChange(file);
  };

  return (
    <div>
      <label className="text-sm font-medium text-white/70 block mb-2">{label}</label>
      <div
        className={`flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-300 ${
          dragging ? 'border-primary bg-primary/10' : value ? 'border-success/40 bg-success/5' : error ? 'border-danger/40' : 'border-white/15 hover:border-primary/40 hover:bg-primary/5'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={(e) => { const f = e.target.files[0]; if (f) onChange(f); }} />
        <AnimatePresence mode="wait">
          {value ? (
            <motion.div key="file" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-2">
              <FileCheck2 className="w-10 h-10 text-success" />
              <p className="text-success font-semibold text-sm">{value.name}</p>
              <p className="text-white/30 text-xs">{(value.size / 1024).toFixed(1)} KB · Click to replace</p>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-2">
              <UploadCloud className={`w-10 h-10 ${dragging ? 'text-primary' : 'text-white/30'}`} />
              <p className="text-white/60 font-medium text-sm">Drop your PDF here, or click to browse</p>
              <p className="text-white/25 text-xs">{hint}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {error && <p className="text-xs text-danger mt-1.5">{error}</p>}
    </div>
  );
};

const Step2 = () => {
  const { formData, updateFormData } = useResume();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [file, setFile] = useState(formData.resumeFile || null);

  const handleContinue = () => {
    if (!file) { setError('Please upload your resume PDF.'); return; }
    if (file.type !== 'application/pdf') { setError('Only PDF files are accepted.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('File must be under 5MB.'); return; }
    updateFormData({ resumeFile: file });
    navigate('/wizard/3');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <FileDropzone
        value={file}
        onChange={(f) => { setFile(f); setError(''); }}
        error={error}
        label="Your Current Resume (PDF) *"
        hint="PDF only · Max 5MB · Must have selectable text"
      />
      <div className="mt-4 p-4 rounded-xl bg-warning/5 border border-warning/15 text-warning/80 text-xs leading-relaxed">
        ⚠️ Make sure your PDF has <strong className="text-warning">selectable text</strong> — scanned images won't work.
      </div>
      <div className="flex justify-between mt-8">
        <Button variant="secondary" onClick={() => navigate('/wizard/1')}><ArrowLeft className="w-4 h-4" /> Back</Button>
        <Button variant="primary" onClick={handleContinue}>Continue <ArrowRight className="w-4 h-4" /></Button>
      </div>
    </motion.div>
  );
};

export default Step2;
