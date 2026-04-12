from jinja2 import Environment, FileSystemLoader
from xhtml2pdf import pisa
import os

# Path to templates folder
TEMPLATES_DIR = os.path.join(os.path.dirname(__file__), "templates")


def parse_resume_sections(resume_text):
    """
    Splits AI generated resume text into sections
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
    Main function:
    Takes resume text → fills HTML template → saves as PDF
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

    # Fill template with data
    html_content = template.render(
        name=candidate_name,
        email=email,
        phone=phone,
        location=location,
        summary=sections["summary"],
        skills=sections["skills"],
        experience=sections["experience"],
        achievements=sections["achievements"],
        education=sections["education"],
        languages=sections["languages"],
        additional=sections["additional"],
        match_score=match_score,
        missing_skills=missing_text
    )

    # Convert HTML → PDF
    with open(output_path, "wb") as pdf_file:
        pisa.CreatePDF(html_content, dest=pdf_file)

    print(f"✅ PDF saved: {output_path}")
    return output_path