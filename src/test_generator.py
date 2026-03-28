from dotenv import load_dotenv
load_dotenv()

from resume_generator import generate_ats_resume

# ✅ Notice: skills written naturally in sentences (not comma lists)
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
Experience with data visualization and tableau is preferred.
"""

# Test it
result = generate_ats_resume(test_resume, test_job, "John Doe")

print("\n" + "="*50)
print("✅ GENERATED ATS RESUME")
print("="*50)
print(result["resume_text"])
print("\n" + "="*50)
print("📊 ATS STATS")
print("="*50)
print("Match Score   :", result["match_score"], "%")
print("Matched Skills:", result["matched_skills"])
print("Missing Skills:", result["missing_skills"])