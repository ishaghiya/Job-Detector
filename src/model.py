from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def build_model(resume_texts, job_texts):
    vectorizer = TfidfVectorizer(
        stop_words='english',
        max_features=5000
    )

    corpus = resume_texts + job_texts
    tfidf_matrix = vectorizer.fit_transform(corpus)

    resume_vectors = tfidf_matrix[:len(resume_texts)]
    job_vectors = tfidf_matrix[len(resume_texts):]

    similarity_matrix = cosine_similarity(resume_vectors, job_vectors)

    return similarity_matrix

def get_top_resumes(similarity_matrix, job_index, top_n=5):
    scores = similarity_matrix[:, job_index]
    top_indices = scores.argsort()[::-1][:top_n]

    results = []
    for i in top_indices:
        results.append({
            "resume_index": i,
            "score": round(scores[i]*100, 2)
        })

    return results