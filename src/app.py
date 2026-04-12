import os
import re
from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
import pdfplumber
from dotenv import load_dotenv

from resume_generator import generate_ats_resume
from pdf_generator import generate_pdf

load_dotenv()

app = Flask(__name__, static_folder='static')
CORS(app)

# Ensure static folder exists
os.makedirs(os.path.join(app.root_path, 'static'), exist_ok=True)


# ==============================================================
# FIX 3: ASCII SANITIZER — last-line defense before PDF generation
# ==============================================================
def sanitize(text):
    """
    Strip all non-ASCII characters from a string.
    Applied to resume_text right before generate_pdf() as a final
    safety net in case any unicode slipped through resume_generator.
    """
    if not text:
        return ""
    return re.sub(r'[^\x00-\x7F]+', ' ', text)


# ==============================================================
# PDF TEXT EXTRACTION — robust with word-level fallback
# ==============================================================
def extract_pdf_text(uploaded_file):
    """
    Robust PDF text extraction.
    1. Try page.extract_text() per page
    2. Fall back to page.extract_words() if extraction returns empty
    3. Return "" if total text < 50 chars (indicates scanned/image PDF)
    """
    text = ""

    try:
        with pdfplumber.open(uploaded_file) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text and page_text.strip():
                    text += page_text + "\n"
                else:
                    words = page.extract_words()
                    if words:
                        text += " ".join([w['text'] for w in words]) + "\n"

    except Exception as e:
        print(f"[PDF Extraction Error] {e}")
        return ""

    text = text.strip()

    if len(text) < 50:
        return ""

    return text


# ==============================================================
# ROUTES — Serve static frontend files
# ==============================================================
@app.route("/")
def index():
    return app.send_static_file('index.html')


@app.route("/<path:path>")
def serve_static(path):
    return send_from_directory('static', path)


# ==============================================================
# API — Generate ATS Resume + PDF
# ==============================================================
@app.route("/api/generate", methods=['POST'])
def handle_generate():
    """
    POST multipart/form-data:
      name, email, phone, location  (strings)
      resume_file                   (required PDF)
      job_file                      (optional PDF)
      job_text                      (optional pasted text fallback)
      template_num                  (int, default 1)

    Returns JSON:
      { resume_text, match_score, matched_skills, missing_skills, pdf_url }
    """
    try:
        # ── Form fields ──────────────────────────────────────
        name         = request.form.get('name', '').strip() or 'Candidate'
        email        = request.form.get('email', '').strip()
        phone        = request.form.get('phone', '').strip()
        location     = request.form.get('location', '').strip()
        template_num = int(request.form.get('template_num', 1))

        # ── Resume PDF (required) ────────────────────────────
        if 'resume_file' not in request.files or request.files['resume_file'].filename == '':
            return jsonify({
                "error": "Resume PDF is required. Please upload your current resume."
            }), 400

        resume_text = extract_pdf_text(request.files['resume_file'])

        if not resume_text or len(resume_text) < 50:
            return jsonify({
                "error": (
                    "Could not extract text from the resume PDF. "
                    "Make sure your PDF has selectable text, not a scanned image."
                )
            }), 400

        # ── Job Description: PDF first, then pasted text ─────
        job_text = ""

        if 'job_file' in request.files and request.files['job_file'].filename != '':
            job_text = extract_pdf_text(request.files['job_file'])
            if not job_text:
                print("[Warning] JD PDF unreadable — falling back to pasted text.")

        if not job_text:
            job_text = request.form.get('job_text', '').strip()

        if not job_text or len(job_text) < 50:
            return jsonify({
                "error": (
                    "Could not read the job description. "
                    "Please paste the job description text directly in the text box."
                )
            }), 400

        # ── AI Resume Generation ─────────────────────────────
        result = generate_ats_resume(
            resume_text,
            job_text,
            candidate_name=name,
            use_ai=True
        )

        # ── FIX 3: Sanitize resume text before PDF generation ──
        # Triple-layer safety: resume_generator cleaned it, now sanitize again
        clean_resume_text = sanitize(result.get("resume_text", ""))

        # ── PDF Generation ───────────────────────────────────
        output_pdf_path = os.path.join(app.root_path, "generated_resume.pdf")

        generate_pdf(
            resume_text=clean_resume_text,
            candidate_name=name,
            email=email,
            phone=phone,
            location=location,
            match_score=result.get("match_score", 0),
            missing_skills=result.get("missing_skills", []),
            template_num=template_num,
            output_path=output_pdf_path
        )

        return jsonify({
            "resume_text":    clean_resume_text,
            "match_score":    result.get("match_score", 0),
            "matched_skills": result.get("matched_skills", []),
            "missing_skills": result.get("missing_skills", []),
            "pdf_url":        "/api/download-pdf"
        })

    except Exception as e:
        print(f"[Server Error] {e}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500


# ==============================================================
# API — Download Generated PDF
# ==============================================================
@app.route("/api/download-pdf", methods=['GET'])
def download_pdf():
    """Return the most recently generated PDF as a download."""
    try:
        pdf_path = os.path.join(app.root_path, "generated_resume.pdf")
        if os.path.exists(pdf_path):
            return send_file(
                pdf_path,
                as_attachment=True,
                download_name="ATS_Optimized_Resume.pdf"
            )
        return jsonify({"error": "No PDF found. Please generate a resume first."}), 404

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==============================================================
# ENTRY POINT
# ==============================================================
if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5000)