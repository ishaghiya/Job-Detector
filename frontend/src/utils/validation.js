import { z } from 'zod';

export const step1Schema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  location: z.string().min(2, 'Please enter your location (e.g. New York, NY)'),
});

export const step2Schema = z.object({
  resumeFile: z
    .instanceof(File, { message: 'Please upload your resume PDF' })
    .refine((f) => f.size <= 5 * 1024 * 1024, 'File must be under 5MB')
    .refine((f) => f.type === 'application/pdf', 'Only PDF files are accepted'),
});

export const step3Schema = z
  .object({
    jobFile: z.instanceof(File).optional().nullable(),
    jobText: z.string().optional(),
  })
  .refine(
    (data) => (data.jobFile && data.jobFile.size > 0) || (data.jobText && data.jobText.trim().length >= 50),
    { message: 'Please upload a job description PDF or paste at least 50 characters of text', path: ['jobText'] }
  );
