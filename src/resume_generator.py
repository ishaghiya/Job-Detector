import os
import re
from dotenv import load_dotenv
from groq import Groq

# ---------------------------------------------------------
# 1. CONNECT TO GROQ API
# ---------------------------------------------------------
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if GROQ_API_KEY:
    try:
        client = Groq(api_key=GROQ_API_KEY)
    except Exception as e:
        print(f"Failed to initialize Groq client: {e}")
        client = None
else:
    print("Warning: GROQ_API_KEY not found in environment variables.")
    client = None

# Comprehensive Skills List for extraction
SKILLS_LIST = [
    "python", "java", "javascript", "sql", "r", "c++", "html", "css", "machine learning",
    "deep learning", "nlp", "statistics", "tensorflow", "pytorch", "keras",
    "scikit-learn", "data analysis", "data visualization", "pandas", "numpy",
    "matplotlib", "excel", "power bi", "tableau", "mysql", "postgresql", "mongodb",
    "aws", "azure", "docker", "git", "spark", "hadoop", "django", "flask", "fastapi",
    "react", "communication", "leadership", "teamwork", "management",
    "problem solving", "analytical", "research", "reporting", "testing",
    "streamlit", "kafka", "knowledge graphs", "etl pipelines", "api design",
    "random forest", "linear regression", "rag", "feature engineering"
]

# Standard stopwords
STOPWORDS = {
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with",
    "as", "by", "is", "are", "was", "were", "be", "been", "being", "it", "this", "that",
    "these", "those", "from", "which", "who", "whom", "whose", "we", "you", "they",
    "he", "she", "our", "your", "their", "will", "would", "can", "could", "should",
    "have", "has", "had", "do", "does", "did", "not", "no", "yes", "about", "more"
}


# ---------------------------------------------------------
# UNICODE / EMOJI CLEANING UTILITY
# ---------------------------------------------------------
def clean_ai_text(text):
    """
    Strip all non-ASCII and special unicode characters from AI-generated text.
    Called immediately after receiving Groq API response to prevent
    xhtml2pdf charmap encoding errors downstream.
    """
    if not text:
        return ""

    # Replace specific unicode chars BEFORE stripping non-ASCII
    # (so we get meaningful substitutions rather than spaces)
    replacements = {
        '\u2022': '-',   # bullet •
        '\u2023': '-',   # triangular bullet
        '\u25cf': '-',   # black circle
        '\u25a0': '-',   # black square
        '\u00b7': '-',   # middle dot
        '\u2013': '-',   # en dash
        '\u2014': '-',   # em dash
        '\u2019': "'",   # right single quote
        '\u2018': "'",   # left single quote
        '\u201C': '"',   # left double quote
        '\u201D': '"',   # right double quote
        '\u2705': '',    # white check mark
        '\u274C': '',    # cross mark
        '\u2713': '',    # check mark
        '\u2714': '',    # heavy check mark
    }
    for char, replacement in replacements.items():
        text = text.replace(char, replacement)

    # Strip ALL remaining non-ASCII characters
    text = re.sub(r'[^\x00-\x7F]+', ' ', text)

    # Collapse multiple spaces
    text = re.sub(r' {2,}', ' ', text)

    return text.strip()


# ---------------------------------------------------------
# SKILL EXTRACTION
# ---------------------------------------------------------
def extract_skills(text):
    """Extract skills from text based on the predefined SKILLS_LIST."""
    text_lower = text.lower()
    found_skills = []
    for skill in SKILLS_LIST:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            found_skills.append(skill)
    return found_skills


# ---------------------------------------------------------
# ATS SCORING FUNCTION
# ---------------------------------------------------------
def calculate_ats_score(job_text, generated_resume_text):
    """
    Extracts meaningful keywords from the JD, filters stopwords,
    checks their presence in the generated resume, and scales
    the result to a 50-100% range.
    """
    words = re.findall(r'\b[a-zA-Z]{3,}\b', job_text.lower())
    meaningful_jd_keywords = set(w for w in words if w not in STOPWORDS)

    jd_skills = extract_skills(job_text)
    for skill in jd_skills:
        meaningful_jd_keywords.add(skill.lower())

    if not meaningful_jd_keywords:
        return 85

    gen_resume_lower = generated_resume_text.lower()
    match_count = sum(1 for kw in meaningful_jd_keywords if kw in gen_resume_lower)
    match_ratio = match_count / len(meaningful_jd_keywords)

    adjusted_ratio = min(1.0, match_ratio * 1.4)
    score = 50 + (adjusted_ratio * 50)

    return int(round(score))


# ---------------------------------------------------------
# RULE-BASED FALLBACK (no API needed)
# ---------------------------------------------------------
def rule_based_fallback(resume_text, job_text, candidate_name):
    """Works without API. Builds a structured resume from matched skills."""
    resume_skills = extract_skills(resume_text)
    job_skills = extract_skills(job_text)

    matched_skills = [s for s in resume_skills if s in job_skills]
    missing_skills = [s for s in job_skills if s not in resume_skills]

    combined_skills = []
    for s in job_skills:
        if s not in combined_skills:
            combined_skills.append(s)
    for s in resume_skills:
        if s not in combined_skills:
            combined_skills.append(s)

    skills_str = ", ".join(combined_skills) if combined_skills else "See original resume for skills details"
    match_score = calculate_ats_score(job_text, resume_text)

    summary = (
        f"Results-driven professional with expertise in "
        f"{', '.join(matched_skills[:5]) if matched_skills else 'relevant technologies'}. "
        f"Seeking to leverage background to directly contribute to team goals."
    )

    words = resume_text.split()
    experience_chunk = " ".join(words[20:150]) if len(words) > 20 else resume_text

    ats_resume = f"""PROFESSIONAL SUMMARY
{summary}

TECHNICAL SKILLS
{skills_str}

PROFESSIONAL EXPERIENCE
{experience_chunk}

KEY ACHIEVEMENTS
- Proven track record utilizing {', '.join(job_skills[:3]) if job_skills else 'industry standard tools'}
- Delivered high quality results focusing on {', '.join(matched_skills[:2]) if matched_skills else 'core competencies'}

EDUCATION
(Please refer to the original resume for education details)""".strip()

    return {
        "resume_text": clean_ai_text(ats_resume),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_score": match_score
    }


# ---------------------------------------------------------
# AI RESUME GENERATION (Groq / Llama 3)
# ---------------------------------------------------------
def generate_ats_resume_ai(resume_text, job_text, candidate_name):
    """Uses the Groq API with Llama-3.3-70b-versatile to generate an ATS resume."""
    if not client:
        return rule_based_fallback(resume_text, job_text, candidate_name)

    job_skills = extract_skills(job_text)
    jd_skills_str = ", ".join(job_skills)

    prompt = f"""
You are an expert ATS resume writer. I am giving you a candidate's original resume and a job description.

YOUR STRICT RULES:
1. ONLY USE REAL FACTS from the original resume. NEVER invent fake companies, degrees, locations, or dates.
2. INJECT JD KEYWORDS naturally throughout. Repeat important JD keywords 3-4 times across sections.
3. BULLET POINTS: Every bullet must contain at least 1 JD keyword and an action verb.
4. PROFESSIONAL SUMMARY: Must contain a minimum of 5 JD keywords.
5. TECHNICAL SKILLS: List all of these JD skills first ({jd_skills_str}), then candidate skills. Minimum 15 skills total.
6. Target an 85%+ ATS keyword match score.

OUTPUT EXACTLY AND ONLY WITH THESE 5 HEADERS (no markdown, no extra explanation):
PROFESSIONAL SUMMARY
TECHNICAL SKILLS
PROFESSIONAL EXPERIENCE
KEY ACHIEVEMENTS
EDUCATION

---
ORIGINAL RESUME:
{resume_text}

---
JOB DESCRIPTION:
{job_text}
"""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    # FIX 1: Explicitly instruct the model to use only plain ASCII
                    "content": (
                        "You are a professional resume writer. Write clean ATS-friendly resumes. "
                        "NEVER use emoji, bullet symbols, checkmarks, or any special unicode characters. "
                        "Use only plain ASCII text. Use a plain dash (-) for all bullet points. "
                        "Never use: checkmarks, cross marks, bullet dots, curly quotes, em dashes, "
                        "en dashes, or any non-ASCII symbol whatsoever."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.3,
            max_tokens=3000
        )

        ai_resume = response.choices[0].message.content

        # FIX 1: Immediately clean the AI response before any further processing
        ai_resume = clean_ai_text(ai_resume)

        # Calculate matching stats
        resume_skills = extract_skills(resume_text)
        matched_skills = [s for s in resume_skills if s in job_skills]
        missing_skills = [s for s in job_skills if s not in resume_skills]
        match_score = calculate_ats_score(job_text, ai_resume)

        return {
            "resume_text": ai_resume,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "match_score": match_score
        }

    except Exception as e:
        print(f"Groq API Error: {e}")
        return rule_based_fallback(resume_text, job_text, candidate_name)


# ---------------------------------------------------------
# MAIN FUNCTION (call this from app.py)
# ---------------------------------------------------------
def generate_ats_resume(resume_text, job_text, candidate_name="Candidate", use_ai=True):
    """
    Main entry point.
    Returns: { resume_text, matched_skills, missing_skills, match_score }
    """
    if use_ai:
        return generate_ats_resume_ai(resume_text, job_text, candidate_name)
    else:
        return rule_based_fallback(resume_text, job_text, candidate_name)