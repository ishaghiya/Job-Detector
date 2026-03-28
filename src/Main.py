from data_loader import load_data
from preprocessing import preprocess_jobs, preprocess_resumes
from pdf_parser import load_pdf_resumes
from model import build_model, get_top_resumes
from skills import analyze_candidate
from resume_parser import extract_sections
from parser import parse_resume
from resume_generator import generate_ats_resume
# -------------------------------
# LOAD DATA
# -------------------------------
jobs_df, resume_df = load_data()

# -------------------------------
# PREPROCESS
# -------------------------------
jobs_df = preprocess_jobs(jobs_df)
resume_df = preprocess_resumes(resume_df)

# -------------------------------
# COMBINE RESUMES
# -------------------------------
resume_texts = resume_df['resume_text'].tolist()
pdf_resumes = load_pdf_resumes()

all_resumes = resume_texts + pdf_resumes
job_texts = jobs_df['jd'].tolist()
parsed_resume = parse_resume(all_resumes[10])

print(parsed_resume)

print("Total resumes:", len(all_resumes))
print("Total jobs:", len(job_texts))

# -------------------------------
# BUILD MODEL
# -------------------------------
similarity_matrix = build_model(all_resumes, job_texts)

print("Similarity Matrix Shape:", similarity_matrix.shape)

# -------------------------------
# SELECT JOB
# -------------------------------
job_index = 0
job_title = jobs_df['job_title'].iloc[job_index]

print(f"\nTop matches for job: {job_title}\n")

# -------------------------------
# GET TOP MATCHES
# -------------------------------
results = get_top_resumes(similarity_matrix, job_index, top_n=5)

for r in results:
    print(r)

# -------------------------------
# ANALYZE TOP CANDIDATES
# -------------------------------
print("\n--- Candidate Analysis ---")

for r in results:
    idx = int(r["resume_index"])  # fix numpy int issue

    analysis = analyze_candidate(
        similarity_matrix,
        jobs_df,
        all_resumes,
        job_idx=job_index,
        resume_idx=idx
    )

    print("\n--- Candidate ---")
    print("Resume Index:", idx)
    print("Final Score:", analysis["final_score"])
    print("Similarity Score:", analysis["similarity_score"])
    print("Skill Score:", analysis["skill_score"])
    print("Missing Skills:", analysis["missing_skills"])

# -------------------------------
# OPTIONAL: BEST CANDIDATE
# -------------------------------
best_idx = int(results[0]["resume_index"])

best_analysis = analyze_candidate(
    similarity_matrix,
    jobs_df,
    all_resumes,
    job_idx=job_index,
    resume_idx=best_idx
)

print("\n🔥 BEST CANDIDATE 🔥")
print(best_analysis)

sample_resume = all_resumes[0]

parsed = extract_sections(sample_resume)

print("\nParsed Resume:\n")
print(parsed)
