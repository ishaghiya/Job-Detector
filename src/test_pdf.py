from dotenv import load_dotenv
load_dotenv()

from resume_generator import generate_ats_resume
from pdf_generator import generate_pdf

# Generate AI resume
test_resume = """
John Doe is a python developer with 2 years of experience.
He has worked with sql and data analysis on daily basis.
He knows machine learning and has built models using tensorflow.
He uses pandas and numpy for data processing.
He has good communication and leadership skills.
He worked at ABC company as data analyst.
He built dashboards using excel and power bi.
Education: B.Tech Computer Science 2022
"""

test_job = """
We are looking for a Data Scientist who knows python and sql.
Candidate must have experience in machine learning and deep learning.
Knowledge of tensorflow and statistics is required.
Good communication skills are must.
"""

# Step 1: Generate AI resume
result = generate_ats_resume(test_resume, test_job, "John Doe")

print("✅ Resume Generated!")
print("Match Score:", result["match_score"], "%")

# Step 2: Generate PDF (Template 1)
pdf_path = generate_pdf(
    resume_text=result["resume_text"],
    candidate_name="John Doe",
    email="john@email.com",
    phone="+91 9876543210",
    location="Mumbai, India",
    match_score=result["match_score"],
    missing_skills=result["missing_skills"],
    template_num=1,
    output_path="test_resume.pdf"
)

print(f"✅ PDF Created: {pdf_path}")