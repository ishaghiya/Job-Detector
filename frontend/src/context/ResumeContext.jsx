import { createContext, useContext, useState } from 'react';

const ResumeContext = createContext(null);

export const ResumeProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    // Step 1: Basic Info
    name: '',
    email: '',
    phone: '',
    location: '',
    // Step 2: Resume Upload
    resumeFile: null,
    // Step 3: Job Description
    jobFile: null,
    jobText: '',
    // Step 4: Template
    templateNum: 1,
  });

  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateFormData = (fields) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  const reset = () => {
    setFormData({ name: '', email: '', phone: '', location: '', resumeFile: null, jobFile: null, jobText: '', templateNum: 1 });
    setResults(null);
    setError(null);
  };

  return (
    <ResumeContext.Provider value={{ formData, updateFormData, results, setResults, isLoading, setIsLoading, error, setError, reset }}>
      {children}
    </ResumeContext.Provider>
  );
};

export const useResume = () => {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error('useResume must be used inside ResumeProvider');
  return ctx;
};
