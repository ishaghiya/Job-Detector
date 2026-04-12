let currentStep = 1;

// Next / Prev Step Navigation
function nextStep(step) {
    if (validateStep(step)) {
        document.getElementById(`step-${step}`).classList.remove('active');
        document.getElementById(`step-${step+1}`).classList.add('active');
        updateProgressBar(step + 1);
    }
}

function prevStep(step) {
    document.getElementById(`step-${step}`).classList.remove('active');
    document.getElementById(`step-${step-1}`).classList.add('active');
    updateProgressBar(step - 1);
}

function updateProgressBar(step) {
    const steps = document.querySelectorAll('.progress-step');
    steps.forEach((el, idx) => {
        if (idx < step - 1) {
            el.classList.add('completed');
            el.classList.remove('active');
        } else if (idx === step - 1) {
            el.classList.add('active');
            el.classList.remove('completed');
        } else {
            el.classList.remove('active', 'completed');
        }
    });
}

function validateStep(step) {
    if (step === 1) {
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        if (!name || !email) {
            alert("Name and Email are required.");
            return false;
        }
    }
    if (step === 2) {
        const file = document.getElementById('resume_file').files[0];
        if (!file) {
            alert("Please upload your current resume PDF.");
            return false;
        }
    }
    if (step === 3) {
        const file = document.getElementById('job_file').files[0];
        const text = document.getElementById('job_text').value.trim();
        if (!file && !text) {
            alert("Please provide the job description (either PDF or text).");
            return false;
        }
    }
    return true;
}

// Drag and Drop functionality
function setupDragDrop(zoneId, inputId, infoId) {
    const dropZone = document.getElementById(zoneId);
    const inputElement = document.getElementById(inputId);
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length) {
            inputElement.files = files;
            handleFileSelect(inputId.split('_')[0]); // 'resume' or 'job'
        }
    }, false);
}

setupDragDrop('resume-drop', 'resume_file', 'resume-info');
setupDragDrop('job-drop', 'job_file', 'job-info');

function handleFileSelect(type) {
    const fileArea = document.getElementById(`${type}_file`);
    const infoArea = document.getElementById(`${type}-info`);
    if (fileArea.files.length > 0) {
        const file = fileArea.files[0];
        const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
        infoArea.innerHTML = `✓ ${file.name} (${sizeMb} MB)`;
        infoArea.style.display = 'flex';
    }
}

// Template Selection
function selectTemplate(num) {
    document.querySelectorAll('.template-card').forEach(card => card.classList.remove('selected'));
    document.getElementById(`tpl-${num}`).classList.add('selected');
    document.getElementById('template_num').value = num;
}

// API Call Submission
document.getElementById('app-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const generateBtn = document.getElementById('generate-btn');
    const errorAlert = document.getElementById('error-alert');
    errorAlert.style.display = 'none';
    
    const formData = new FormData();
    formData.append('name', document.getElementById('name').value);
    formData.append('email', document.getElementById('email').value);
    formData.append('phone', document.getElementById('phone').value);
    formData.append('location', document.getElementById('location').value);
    formData.append('resume_file', document.getElementById('resume_file').files[0]);
    formData.append('template_num', document.getElementById('template_num').value);
    
    const jobFile = document.getElementById('job_file').files[0];
    if (jobFile) formData.append('job_file', jobFile);
    formData.append('job_text', document.getElementById('job_text').value);

    // Button loading state
    const originalText = generateBtn.innerHTML;
    generateBtn.innerHTML = `<span class="spinner"></span> Generating...`;
    generateBtn.disabled = true;

    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();

        if (!response.ok) {
            let errorMsg = data.error || "Something went wrong. Please try again.";
            throw new Error(errorMsg);
        }
        
        showResults(data);
        
    } catch (error) {
        errorAlert.textContent = `Error: ${error.message}`;
        errorAlert.style.display = 'block';
    } finally {
        generateBtn.innerHTML = originalText;
        generateBtn.disabled = false;
    }
});

// Show Results Page
function showResults(data) {
    document.getElementById('step-4').classList.remove('active');
    document.getElementById('step-results').classList.add('active');
    document.getElementById('progress-container').style.display = 'none';
    
    // Set score
    const score = data.match_score || 0;
    const progressEl = document.getElementById('ats-progress');
    const scoreText = document.getElementById('ats-score-text');
    
    // Color coding
    if (score >= 85) progressEl.style.background = `conic-gradient(var(--success) calc(${score} * 1%), #e2e8f0 0deg)`;
    else if (score >= 70) progressEl.style.background = `conic-gradient(var(--warning) calc(${score} * 1%), #e2e8f0 0deg)`;
    else progressEl.style.background = `conic-gradient(var(--danger) calc(${score} * 1%), #e2e8f0 0deg)`;
    
    progressEl.style.setProperty('--score', score);
    scoreText.textContent = `${score}%`;
    
    // Set metrics
    document.getElementById('matched-count').textContent = data.matched_skills ? data.matched_skills.length : 0;
    document.getElementById('missing-count').textContent = data.missing_skills ? data.missing_skills.length : 0;
    
    // Missing skills logic
    const missing = data.missing_skills || [];
    if (score < 85 && missing.length > 0) {
        document.getElementById('warning-banner').style.display = 'block';
        document.getElementById('missing-skills-text').textContent = missing.join(', ');
    }
    
    // Show preview
    document.getElementById('resume-preview-text').textContent = data.resume_text;
    
    // Download link
    if (data.pdf_url) {
        document.getElementById('download-btn').href = data.pdf_url;
    }
}
