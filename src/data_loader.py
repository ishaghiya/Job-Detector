import pandas as pd

def load_data():
    jobs_df = pd.read_csv("data/jobs.csv")
    resume_df = pd.read_csv("data/resume.csv")
    return jobs_df, resume_df