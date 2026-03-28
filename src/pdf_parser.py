import pdfplumber
import os
from preprocessing import clean_text

def extract_pdf_text(pdf_path):
    text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + " "
    return text

def load_pdf_resumes(folder_path="data/resume_pdf"):
    pdf_data = []

    if os.path.exists(folder_path):
        for file in os.listdir(folder_path):
            if file.endswith(".pdf"):
                file_path = os.path.join(folder_path, file)

                raw_text = extract_pdf_text(file_path)

                if raw_text:
                    cleaned_text = clean_text(raw_text)
                    pdf_data.append(cleaned_text)
    else:
        print("PDF folder not found!")

    return pdf_data