import re

def clean_text(text):
    text = str(text).lower()
    text = re.sub(r'\n', ' ', text)
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def preprocess_jobs(jobs_df):
    jobs_df['jd'] = (
        jobs_df['job_title'] + " " + jobs_df['search_position']
    ).apply(clean_text)
    return jobs_df

def preprocess_resumes(resume_df):
    resume_df['resume_text'] = resume_df['Resume_str'].apply(clean_text)
    return resume_df