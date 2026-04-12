import streamlit as st
import pdfplumber
import pandas as pd
import os
from dotenv import load_dotenv

load_dotenv()

from resume_generator import generate_ats_resume
from pdf_generator import generate_pdf

# -------------------------------
# PAGE CONFIG
# -------------------------------
st.set_page_config(
    page_title="ATS Resume Generator",
    page_icon="✨",
    layout="centered"
)

# -------------------------------
# TITLE
# -------------------------------
st.title("✨ AI ATS Resume Generator")
st.markdown("Upload your resume and job description — AI will generate a perfect ATS resume!")
st.markdown("---")

# -------------------------------
# HELPER: Extract PDF Text
# -------------------------------
def extract_pdf_text(uploaded_file):
    text = ""
    with pdfplumber.open(uploaded_file) as pdf:
        for page in pdf.pages:
            if page.extract_text():
                text += page.extract_text()
    return text.strip()

# -------------------------------
# STEP 1: USER DETAILS
# -------------------------------
st.subheader("👤 Step 1: Your Details")

col1, col2 = st.columns(2)

with col1:
    candidate_name = st.text_input("Full Name", "Your Name")
    email = st.text_input("Email", "your@email.com")

with col2:
    phone = st.text_input("Phone", "+91 9876543210")
    location = st.text_input("Location", "City, India")

st.markdown("---")

# -------------------------------
# STEP 2: UPLOAD RESUME PDF
# -------------------------------
st.subheader("📄 Step 2: Upload Your Current Resume")

resume_file = st.file_uploader(
    "Upload your basic resume (PDF)",
    type="pdf",
    key="resume"
)

if resume_file:
    st.success("✅ Resume uploaded!")

st.markdown("---")

# -------------------------------
# STEP 3: UPLOAD JOB DESCRIPTION PDF
# -------------------------------
st.subheader("💼 Step 3: Upload Job Description")

job_file = st.file_uploader(
    "Upload the job description (PDF)",
    type="pdf",
    key="job"
)

if job_file:
    st.success("✅ Job description uploaded!")

st.markdown("---")

# -------------------------------
# STEP 4: CHOOSE TEMPLATE
# -------------------------------
st.subheader("🎨 Step 4: Choose Resume Template")

template_num = st.radio(
    "Select Template",
    [1, 2, 3],
    format_func=lambda x: "🔵 Modern Blue" if x == 1 else ("📄 Classic Clean" if x == 2 else "🎓 ATS Professional (IIM/Consulting)")
)

st.markdown("---")

# -------------------------------
# GENERATE BUTTON
# -------------------------------
if st.button("✨ Generate My ATS Resume", use_container_width=True):

    # Validation
    if not resume_file:
        st.error("❌ Please upload your resume PDF!")

    elif not job_file:
        st.error("❌ Please upload the job description PDF!")

    elif not candidate_name:
        st.error("❌ Please enter your name!")

    else:
        with st.spinner("🤖 AI is reading your resume and job description..."):

            # Extract text from both PDFs
            resume_text = extract_pdf_text(resume_file)
            job_text = extract_pdf_text(job_file)

        if not resume_text:
            st.error("❌ Could not read resume PDF. Make sure it has text (not scanned image).")

        elif not job_text:
            st.error("❌ Could not read job description PDF. Make sure it has text.")

        else:
            with st.spinner("✨ AI is generating your ATS resume..."):

                # Generate AI Resume
                result = generate_ats_resume(
                    resume_text,
                    job_text,
                    candidate_name
                )

                # Generate PDF
                output_path = os.path.join(
                    os.path.dirname(__file__),
                    "generated_resume.pdf"
                )

                generate_pdf(
                    resume_text=result["resume_text"],
                    candidate_name=candidate_name,
                    email=email,
                    phone=phone,
                    location=location,
                    match_score=result["match_score"],
                    missing_skills=result["missing_skills"],
                    template_num=template_num,
                    output_path=output_path
                )

            # -------------------------------
            # SUCCESS
            # -------------------------------
            st.success("🎉 Your ATS Resume is Ready!")
            st.markdown("---")

            # ATS Stats
            st.subheader("📊 ATS Analysis")

            col1, col2, col3 = st.columns(3)
            col1.metric("🎯 Match Score", f"{result['match_score']}%")
            col2.metric("✅ Matched Skills", len(result["matched_skills"]))
            col3.metric("❌ Missing Skills", len(result["missing_skills"]))

            if result["missing_skills"]:
                st.warning(f"⚠️ Skills to add: {', '.join(result['missing_skills'])}")
            else:
                st.success("🎉 Perfect match — no missing skills!")

            st.markdown("---")

            # Resume Preview
            st.subheader("📄 Resume Preview")
            st.text_area(
                "Generated Resume",
                result["resume_text"],
                height=400
            )

            st.markdown("---")

            # Download Button
            st.subheader("⬇️ Download Your Resume")

            with open(output_path, "rb") as pdf_file:
                st.download_button(
                    label="📥 Download PDF Resume",
                    data=pdf_file,
                    file_name=f"{candidate_name.replace(' ','_')}_ATS_Resume.pdf",
                    mime="application/pdf",
                    use_container_width=True
                )