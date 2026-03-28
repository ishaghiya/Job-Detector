from skills import extract_skills
from groq import Groq
from dotenv import load_dotenv
import os

# -------------------------------
# LOAD API KEY SAFELY
# -------------------------------
load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    print("⚠️ WARNING: Groq API key not found in .env file!")

client = Groq(api_key=GROQ_API_KEY)


# ================================
# V1: RULE BASED (Fallback)
# ================================
def generate_ats_resume_basic(resume_text, job_text, candidate_name="Candidate"):

    resume_skills = extract_skills(resume_text)
    job_skills = extract_skills(job_text)

    matched_skills = [s for s in resume_skills if s in job_skills]
    missing_skills = [s for s in job_skills if s not in resume_skills]
    all_skills = list(set(resume_skills + job_skills))

    summary = f"""
Results-driven professional with experience in {', '.join(matched_skills[:5]) if matched_skills else 'relevant technologies'}.
Seeking to leverage expertise in {', '.join(job_skills[:3]) if job_skills else 'this domain'}.
    """.strip()

    skills_section = ", ".join(all_skills) if all_skills else "See resume for details"

    words = resume_text.split()
    experience_chunk = " ".join(words[50:200]) if len(words) > 100 else resume_text

    match_score = round(len(matched_skills)/len(job_skills)*100) if job_skills else 0

    ats_resume = f"""
{'='*50}
{candidate_name.upper()}
{'='*50}

PROFESSIONAL SUMMARY
{'-'*30}
{summary}

TECHNICAL SKILLS
{'-'*30}
{skills_section}

PROFESSIONAL EXPERIENCE
{'-'*30}
{experience_chunk}

KEY ACHIEVEMENTS
{'-'*30}
- Proficiency in {', '.join(matched_skills[:3]) if matched_skills else 'core technologies'}
- Delivered projects using {', '.join(job_skills[:2]) if job_skills else 'industry tools'}
- Strong problem solving and communication skills

EDUCATION
{'-'*30}
(Add your education details here)

{'='*50}
ATS REPORT
{'='*50}
Matched Keywords : {len(matched_skills)}
Missing Keywords : {len(missing_skills)}
Missing Skills   : {', '.join(missing_skills) if missing_skills else 'None - Perfect Match!'}
Match Score      : {match_score}%
    """.strip()

    return {
        "resume_text": ats_resume,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_score": match_score
    }


# ================================
# V2: GROQ AI VERSION (Main)
# ================================
def generate_ats_resume_ai(resume_text, job_text, candidate_name="Candidate"):

    # Run basic version to get skill stats
    basic_result = generate_ats_resume_basic(resume_text, job_text, candidate_name)

    prompt = f"""
You are an expert resume writer and ATS optimization specialist.

Candidate Name: {candidate_name}

Your task:
- Rewrite the resume below to be ATS friendly
- Naturally add keywords from the job description
- Keep it professional and concise
- Use EXACTLY this structure:

PROFESSIONAL SUMMARY
(2-3 powerful lines)

TECHNICAL SKILLS
(comma separated list of all relevant skills)

PROFESSIONAL EXPERIENCE
(rewrite experience clearly with action verbs)

KEY ACHIEVEMENTS
(3-4 strong bullet points)

EDUCATION
(keep as is or improve formatting)

---
Basic Resume:
{resume_text[:2000]}

---
Job Description:
{job_text[:800]}

Write the complete optimized resume now. Only output the resume, nothing else.
    """

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",   # ✅ Updated model
            messages=[
                {
                    "role": "system",
                    "content": "You are a professional resume writer. Always write clean, ATS-friendly resumes. Only output the resume content, no extra explanation."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=1500
        )

        ai_resume = response.choices[0].message.content

        return {
            "resume_text": ai_resume,
            "matched_skills": basic_result["matched_skills"],
            "missing_skills": basic_result["missing_skills"],
            "match_score": basic_result["match_score"]
        }

    except Exception as e:
        print(f"⚠️ Groq AI failed: {e}")
        print("Falling back to rule-based version...")
        return basic_result


# ================================
# MAIN FUNCTION (Call This)
# ================================
def generate_ats_resume(resume_text, job_text, candidate_name="Candidate", use_ai=True):
    """
    Main function to call from app.py
    use_ai=True  → Groq AI (recommended)
    use_ai=False → Rule based only
    """
    if use_ai:
        return generate_ats_resume_ai(resume_text, job_text, candidate_name)
    else:
        return generate_ats_resume_basic(resume_text, job_text, candidate_name)