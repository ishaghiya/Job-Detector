from jinja2 import Environment, FileSystemLoader
from xhtml2pdf import pisa
import os
import re


# ---------------------------------------------------------
# FIX 2: UNICODE / EMOJI CLEANING UTILITY
# ---------------------------------------------------------
def clean_text(text):
    """
    Strip all non-ASCII and problematic unicode characters before
    passing content to xhtml2pdf. This prevents charmap encoding errors.

    Strategy:
      1. Replace known special chars with meaningful ASCII equivalents
      2. Strip ALL remaining non-ASCII with regex
      3. Collapse extra whitespace
    """
    if not text:
        return ""

    # Replace specific chars with ASCII equivalents first
    replacements = {
        '\u2705': '',    # white check mark ✅
        '\u274C': '',    # cross mark ❌
        '\u2713': '',    # check mark
        '\u2714': '',    # heavy check mark
        '\u2019': "'",   # right single quotation mark
        '\u2018': "'",   # left single quotation mark
        '\u201C': '"',   # left double quotation mark
        '\u201D': '"',   # right double quotation mark
        '\u2013': '-',   # en dash
        '\u2014': '-',   # em dash
        '\u2022': '-',   # bullet •
        '\u25cf': '-',   # black circle
        '\u2023': '-',   # triangular bullet
        '\u25a0': '-',   # black square
        '\u00b7': '-',   # middle dot
    }
    for char, replacement in replacements.items():
        text = text.replace(char, replacement)

    # Strip ALL remaining non-ASCII characters
    text = re.sub(r'[^\x00-\x7F]+', ' ', text)

    # Collapse multiple spaces into one
    text = re.sub(r' {2,}', ' ', text)

    return text.strip()


# ---------------------------------------------------------
# TEMPLATE DIRECTORY
# ---------------------------------------------------------
TEMPLATES_DIR = os.path.join(os.path.dirname(__file__), "templates")


# ---------------------------------------------------------
# SECTION PARSER
# ---------------------------------------------------------
def parse_resume_sections(resume_text):
    """
    Splits AI-generated resume text into named sections
    based on well-known header keywords.
    """
    sections = {
        "summary": "",
        "skills": "",
        "experience": "",
        "achievements": "",
        "education": "",
        "languages": "",
        "additional": ""
    }

    lines = resume_text.split("\n")
    current_section = None

    for line in lines:
        line_stripped = line.strip()
        line_lower = line_stripped.lower()

        if not line_stripped:
            continue

        # Detect section headers
        if "professional summary" in line_lower or line_lower == "summary":
            current_section = "summary"
        elif "technical skills" in line_lower or line_lower == "skills":
            current_section = "skills"
        elif "professional experience" in line_lower or line_lower == "experience":
            current_section = "experience"
        elif "key achievements" in line_lower or "achievements" in line_lower:
            current_section = "achievements"
        elif "education" in line_lower:
            current_section = "education"
        elif "languages" in line_lower:
            current_section = "languages"
        elif "additional" in line_lower or "hobbies" in line_lower or "certifications" in line_lower:
            current_section = "additional"
        elif current_section:
            sections[current_section] += line_stripped + "\n"

    return sections


# ---------------------------------------------------------
# MAIN PDF GENERATION FUNCTION
# ---------------------------------------------------------
def generate_pdf(
    resume_text,
    candidate_name,
    email="",
    phone="",
    location="",
    match_score=0,
    missing_skills=None,
    template_num=1,
    output_path="generated_resume.pdf"
):
    """
    Takes resume text, fills an HTML template, and saves as PDF.

    Args:
        resume_text    : AI-generated resume text (plain text, sections labeled)
        candidate_name : Full name of the candidate
        email          : Email address
        phone          : Phone number
        location       : City/location
        match_score    : ATS match percentage (int)
        missing_skills : List of skills not found in resume
        template_num   : 1, 2, or 3
        output_path    : Absolute path to save the generated PDF

    Returns:
        str: output_path of the saved PDF
    """
    # Parse sections from AI text
    sections = parse_resume_sections(resume_text)

    # Prepare missing skills text
    if missing_skills is None:
        missing_skills = []
    missing_text = ", ".join(missing_skills) if missing_skills else "None"

    # Load HTML template
    env = Environment(loader=FileSystemLoader(TEMPLATES_DIR))
    template_file = f"template{template_num}.html"
    template = env.get_template(template_file)

    # FIX 2: Clean ALL text through clean_text() before passing to template
    # This is the critical safety net that prevents xhtml2pdf charmap errors
    html_content = template.render(
        name=clean_text(candidate_name),
        email=clean_text(email),
        phone=clean_text(phone),
        location=clean_text(location),
        summary=clean_text(sections["summary"]),
        skills=clean_text(sections["skills"]),
        experience=clean_text(sections["experience"]),
        achievements=clean_text(sections["achievements"]),
        education=clean_text(sections["education"]),
        languages=clean_text(sections.get("languages", "")),
        additional=clean_text(sections.get("additional", "")),
        match_score=match_score,
        missing_skills=clean_text(missing_text)
    )

    # Convert HTML to PDF
    with open(output_path, "wb") as pdf_file:
        pisa.CreatePDF(html_content, dest=pdf_file)

    print(f"PDF saved: {output_path}")
    return output_path