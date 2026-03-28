import re

def extract_sections(text):
    text = text.lower()

    sections = {
        "skills": [],
        "experience": [],
        "education": [],
        "projects": [],
    }

    # Skills
    skills_match = re.search(r"skills|technical skills|technical expertise", text)
    if skills_match:
        sections["skills"] = text[skills_match.end():].split("\n")[:10]

    # Experience
    exp_match = re.search(r"experience|work experience|professional experience", text)
    if exp_match:
        sections["experience"] = text[exp_match.end():].split("\n")[:10]

    # Education
    edu_match = re.search(r"education|academic background", text)
    if edu_match:
        sections["education"] = text[edu_match.end():].split("\n")[:10]

    # Projects
    proj_match = re.search(r"projects|personal projects", text)
    if proj_match:
        sections["projects"] = text[proj_match.end():].split("\n")[:10]

    return sections