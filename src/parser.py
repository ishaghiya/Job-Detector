import re

def parse_resume(text):
    parsed = {}

    # Extract email
    email = re.findall(r'\S+@\S+', text)
    parsed['email'] = email[0] if email else None

    # Extract phone
    phone = re.findall(r'\b\d{10}\b', text)
    parsed['phone'] = phone[0] if phone else None

    # Extract education (basic)
    education_keywords = ["bachelor", "master", "b.tech", "m.tech", "mba"]
    parsed['education'] = [word for word in education_keywords if word in text]

    return parsed