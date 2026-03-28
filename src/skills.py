skills_list = [
    # Programming Languages
    "python", "java", "javascript", "sql", "r", "c++", "c#",
    "html", "css", "php", "swift", "kotlin",

    # Data Science & ML
    "machine learning", "deep learning", "nlp", "statistics",
    "tensorflow", "pytorch", "keras", "scikit-learn",
    "data analysis", "data visualization", "data modeling",
    "predictive analytics", "forecasting", "computer vision",

    # Data Tools & Libraries
    "pandas", "numpy", "matplotlib", "seaborn", "plotly",
    "excel", "power bi", "tableau", "looker",

    # Databases
    "mysql", "postgresql", "mongodb", "sqlite", "oracle",
    "firebase", "redis",

    # Cloud & DevOps
    "aws", "azure", "gcp", "docker", "kubernetes",
    "git", "github", "ci/cd", "linux",

    # Big Data
    "spark", "hadoop", "kafka", "airflow", "databricks",

    # Web & Frameworks
    "django", "flask", "fastapi", "react", "nodejs",

    # Soft Skills  ← THIS IS WHY SCORE WAS 0
    "communication", "leadership", "teamwork", "management",
    "problem solving", "analytical", "presentation",
    "collaboration", "research", "reporting", "testing"
]

# -------------------------------
# BETTER SKILL EXTRACTION
# -------------------------------
def extract_skills(text):
    text = text.lower()
    found = set()

    for skill in skills_list:
        if f" {skill} " in f" {text} ":
            found.add(skill)

    return list(found)

# -------------------------------
# SKILL GAP
# -------------------------------
def skill_gap(resume_skills, job_skills):
    return list(set(job_skills) - set(resume_skills))

# -------------------------------
# SKILL MATCH SCORE
# -------------------------------
def calculate_skill_match(resume_skills, job_skills):
    if len(job_skills) == 0:
        return 0

    common = set(resume_skills).intersection(set(job_skills))
    return len(common) / len(job_skills)

# -------------------------------
# FINAL ANALYSIS
# -------------------------------
def analyze_candidate(similarity_matrix, jobs_df, resumes, job_idx, resume_idx):

    similarity_score = similarity_matrix[resume_idx][job_idx]

    resume_text = resumes[resume_idx]
    job_text = jobs_df['jd'].iloc[job_idx]

    resume_skills = extract_skills(resume_text)
    job_skills = extract_skills(job_text)

    skill_score = calculate_skill_match(resume_skills, job_skills)

    # Hybrid Score
    final_score = (0.7 * similarity_score) + (0.3 * skill_score)

    missing = skill_gap(resume_skills, job_skills)

    return {
        "final_score": round(float(final_score) * 100, 2),
        "similarity_score": round(float(similarity_score) * 100, 2),
        "skill_score": round(float(skill_score) * 100, 2),
        "resume_skills": resume_skills,
        "job_skills": job_skills,
        "missing_skills": missing
    }

# -------------------------------
# RESUME SECTION PARSER
# -------------------------------
def extract_sections(text):
    import re
    text_lower = text.lower()

    sections = {
        "skills": "",
        "experience": "",
        "education": "",
        "projects": ""
    }

    skills_match = re.search(
        r"(skills|technical skills)(.*?)(experience|education|projects|$)",
        text_lower, re.DOTALL
    )
    if skills_match:
        sections["skills"] = skills_match.group(2).strip()

    exp_match = re.search(
        r"(experience|work experience)(.*?)(education|skills|projects|$)",
        text_lower, re.DOTALL
    )
    if exp_match:
        sections["experience"] = exp_match.group(2).strip()

    edu_match = re.search(
        r"(education)(.*?)(experience|skills|projects|$)",
        text_lower, re.DOTALL
    )
    if edu_match:
        sections["education"] = edu_match.group(2).strip()

    proj_match = re.search(
        r"(projects)(.*?)(experience|skills|education|$)",
        text_lower, re.DOTALL
    )
    if proj_match:
        sections["projects"] = proj_match.group(2).strip()

    return sections

# -------------------------------
# PARSE FULL RESUME
# -------------------------------
def parse_resume(text):
    sections = extract_sections(text)
    skills = extract_skills(text)

    return {
        "skills": skills,
        "experience": sections["experience"],
        "education": sections["education"],
        "projects": sections["projects"]
    }