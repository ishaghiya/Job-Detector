import axios from 'axios';

const client = axios.create({
  baseURL: '/',
  timeout: 60000,
});

/**
 * Submit resume generation request.
 * @param {Object} formData - The full form data from ResumeContext
 * @returns {Promise<Object>} - { resume_text, match_score, matched_skills, missing_skills, pdf_url }
 */
export const generateResume = async (formData) => {
  const body = new FormData();
  body.append('name', formData.name);
  body.append('email', formData.email);
  body.append('phone', formData.phone);
  body.append('location', formData.location);
  body.append('template_num', String(formData.templateNum));
  body.append('resume_file', formData.resumeFile);

  if (formData.jobFile) {
    body.append('job_file', formData.jobFile);
  }
  if (formData.jobText) {
    body.append('job_text', formData.jobText);
  }

  const response = await client.post('/api/generate', body, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/**
 * Trigger PDF download by navigating to the endpoint.
 */
export const downloadPdf = () => {
  window.open('/api/download-pdf', '_blank');
};
