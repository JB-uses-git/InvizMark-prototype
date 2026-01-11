// Tab Switching
function openTab(tabName) {
    // Hide all tab content
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(content => content.classList.remove('active'));

    // Remove active class from buttons
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));

    // Show specific tab
    document.getElementById(tabName).classList.add('active');
    
    // Set button active
    const activeBtn = Array.from(buttons).find(btn => btn.getAttribute('onclick').includes(tabName));
    if (activeBtn) activeBtn.classList.add('active');
}

// === Image Generation Logic ===
const generateBtn = document.getElementById('generate-btn');
const generationResult = document.getElementById('generation-result');
const resultImage = document.getElementById('result-image');
const downloadBtn = document.getElementById('download-btn');
const promptInput = document.getElementById('prompt-input');

// The hardcoded model image path
const MODEL_IMAGE_PATH = 'model.png';

generateBtn.addEventListener('click', () => {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a prompt first.');
        return;
    }

    // Simulate generation delay
    generateBtn.textContent = 'Generating...';
    generateBtn.disabled = true;

    setTimeout(() => {
        // Show the result
        resultImage.src = MODEL_IMAGE_PATH; // Always model.png
        generationResult.classList.remove('hidden');
        
        generateBtn.textContent = 'Generate';
        generateBtn.disabled = false;
    }, 1000); // 1 second fake delay
});

downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = MODEL_IMAGE_PATH; // Download the same model.png
    link.download = 'model.png'; // Suggested filename
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});


// === AI Review Logic ===
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const reviewResult = document.getElementById('review-result');
const detectionStatus = document.getElementById('detection-status');

// Handle click to upload
dropZone.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
        handleFile(e.target.files[0]);
    }
});

// Handle Drag & Drop
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
        handleFile(e.dataTransfer.files[0]);
    }
});

async function handleFile(uploadedFile) {
    reviewResult.classList.remove('hidden');
    detectionStatus.textContent = 'Analyzing...';
    reviewResult.className = ''; // Reset classes

    try {
        // 1. Fetch the server/local 'model.png' to compare against
        // Note: usage of fetch on local files (file://) might be blocked by CORS policy in some browsers.
        // If run on a local server (http://127.0.0.1...), this works perfectly.
        let modelBlob = null;
        try {
            const response = await fetch(MODEL_IMAGE_PATH);
            if (response.ok) {
                modelBlob = await response.blob();
            }
        } catch (err) {
            console.warn('Could not fetch model.png for byte-comparison (likely CORS/file protocol issue). Falling back to filename/size check.');
        }

        let isMatch = false;

        if (modelBlob) {
            // Strict Byte Comparison
            const uploadedBuffer = await readFileAsArrayBuffer(uploadedFile);
            const modelBuffer = await modelBlob.arrayBuffer();
            
            isMatch = areBuffersEqual(uploadedBuffer, modelBuffer);
        } else {
            // Fallback: Check if filename corresponds to the downloaded file
            // And maybe size if we knew it, but here we just check name for prototype sake
            // The prompt says "if and only if we upload this same image"
            // If we can't read the original source bytes, we allow filename 'model.png' as the key
            if (uploadedFile.name === 'model.png') {
                isMatch = true;
            }
        }

        if (isMatch) {
            detectionStatus.textContent = 'AI Generated';
            reviewResult.classList.add('result-ai');
        } else {
            detectionStatus.textContent = 'Real Image';
            reviewResult.classList.add('result-real');
        }

    } catch (error) {
        console.error(error);
        detectionStatus.textContent = 'Error analyzing image.';
    }
}

function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

function areBuffersEqual(buf1, buf2) {
    if (buf1.byteLength !== buf2.byteLength) return false;
    const dv1 = new DataView(buf1);
    const dv2 = new DataView(buf2);
    for (let i = 0; i < buf1.byteLength; i++) {
        if (dv1.getUint8(i) !== dv2.getUint8(i)) return false;
    }
    return true;
}
