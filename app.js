// YouTube Video Clipper - Main Application Logic
const { FFmpeg } = FFmpegWASM;
const { fetchFile } = FFmpegUtil;

// Global variables
let ffmpeg = null;
let loadedVideo = null;
let videoFileName = 'input.mp4';
let clipCounter = 1;

// DOM elements
const youtubeUrlInput = document.getElementById('youtube-url');
const loadYoutubeBtn = document.getElementById('load-youtube');
const videoFileInput = document.getElementById('video-file');
const videoPreview = document.getElementById('video-preview');
const previewVideo = document.getElementById('preview-video');
const videoDuration = document.getElementById('video-duration');
const addClipBtn = document.getElementById('add-clip');
const processVideoBtn = document.getElementById('process-video');
const progressSection = document.getElementById('progress-section');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const resultSection = document.getElementById('result-section');
const resultVideo = document.getElementById('result-video');
const downloadVideoBtn = document.getElementById('download-video');

// Initialize FFmpeg
async function loadFFmpeg() {
    if (ffmpeg) return;

    try {
        updateProgress(0, 'Loading FFmpeg...');
        ffmpeg = new FFmpeg();

        ffmpeg.on('log', ({ message }) => {
            console.log(message);
        });

        ffmpeg.on('progress', ({ progress, time }) => {
            const percentage = Math.round(progress * 100);
            updateProgress(percentage, `Processing video... ${percentage}%`);
        });

        const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
        await ffmpeg.load({
            coreURL: `${baseURL}/ffmpeg-core.js`,
            wasmURL: `${baseURL}/ffmpeg-core.wasm`,
        });

        console.log('FFmpeg loaded successfully');
    } catch (error) {
        console.error('Error loading FFmpeg:', error);
        alert('Failed to load FFmpeg. Please refresh the page and try again.');
    }
}

// Update progress bar
function updateProgress(percentage, text) {
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = text;
}

// Show/hide sections
function showProgress() {
    progressSection.classList.remove('hidden');
    resultSection.classList.add('hidden');
}

function showResult() {
    progressSection.classList.add('hidden');
    resultSection.classList.remove('hidden');
}

// Format seconds to HH:MM:SS
function formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Parse HH:MM:SS to seconds
function parseTime(timeStr) {
    const parts = timeStr.split(':');
    if (parts.length !== 3) return null;

    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    const seconds = parseInt(parts[2], 10);

    if (isNaN(hours) || isNaN(minutes) || isNaN(seconds)) return null;

    return hours * 3600 + minutes * 60 + seconds;
}

// Load YouTube video (Note: This uses a third-party API which may have limitations)
async function loadYouTubeVideo() {
    const url = youtubeUrlInput.value.trim();

    if (!url) {
        alert('Please enter a YouTube URL');
        return;
    }

    // Extract video ID
    const videoId = extractYouTubeID(url);
    if (!videoId) {
        alert('Invalid YouTube URL. Please check the URL and try again.');
        return;
    }

    alert('Due to CORS restrictions and YouTube\'s terms of service, downloading videos directly in the browser is not reliable.\n\n' +
          'Please use one of these alternatives:\n' +
          '1. Download the video using yt-dlp or youtube-dl on your computer, then upload it using the file upload option below\n' +
          '2. Use a browser extension to download the video first\n\n' +
          'We recommend option 1 for best results.');
}

// Extract YouTube video ID from URL
function extractYouTubeID(url) {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
}

// Handle file upload
async function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Check if it's a video file
    if (!file.type.startsWith('video/')) {
        alert('Please select a valid video file');
        return;
    }

    // Update file label
    const fileLabel = document.querySelector('.file-text');
    fileLabel.textContent = file.name;

    // Create object URL for preview
    const url = URL.createObjectURL(file);
    previewVideo.src = url;
    videoPreview.classList.remove('hidden');

    // Store the video file
    loadedVideo = file;
    videoFileName = file.name;

    // Update duration when metadata is loaded
    previewVideo.onloadedmetadata = () => {
        videoDuration.textContent = formatTime(previewVideo.duration);
        processVideoBtn.disabled = false;
    };
}

// Add new clip input
function addClip() {
    clipCounter++;
    const clipsContainer = document.getElementById('clips-container');

    const clipItem = document.createElement('div');
    clipItem.className = 'clip-item';
    clipItem.dataset.clipIndex = clipCounter - 1;

    clipItem.innerHTML = `
        <div class="clip-header">
            <span class="clip-number">Clip ${clipCounter}</span>
            <button class="btn-remove" onclick="removeClip(${clipCounter - 1})">✕</button>
        </div>
        <div class="time-inputs">
            <div class="time-input-group">
                <label>Start Time:</label>
                <input
                    type="text"
                    class="time-input"
                    placeholder="00:00:00"
                    pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
                    data-clip-index="${clipCounter - 1}"
                    data-type="start"
                >
            </div>
            <div class="time-input-group">
                <label>End Time:</label>
                <input
                    type="text"
                    class="time-input"
                    placeholder="00:00:10"
                    pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
                    data-clip-index="${clipCounter - 1}"
                    data-type="end"
                >
            </div>
        </div>
    `;

    clipsContainer.appendChild(clipItem);
}

// Remove clip
function removeClip(index) {
    const clips = document.querySelectorAll('.clip-item');
    if (clips.length <= 1) {
        alert('You must have at least one clip');
        return;
    }

    const clipToRemove = document.querySelector(`[data-clip-index="${index}"]`);
    if (clipToRemove) {
        clipToRemove.remove();
        updateClipNumbers();
    }
}

// Update clip numbers after removal
function updateClipNumbers() {
    const clips = document.querySelectorAll('.clip-item');
    clips.forEach((clip, index) => {
        const clipNumber = clip.querySelector('.clip-number');
        clipNumber.textContent = `Clip ${index + 1}`;
    });
}

// Get all clips with their times
function getClips() {
    const clips = [];
    const clipItems = document.querySelectorAll('.clip-item');

    clipItems.forEach((item, index) => {
        const startInput = item.querySelector('[data-type="start"]');
        const endInput = item.querySelector('[data-type="end"]');

        const startTime = startInput.value.trim();
        const endTime = endInput.value.trim();

        if (startTime && endTime) {
            const startSeconds = parseTime(startTime);
            const endSeconds = parseTime(endTime);

            if (startSeconds !== null && endSeconds !== null) {
                if (endSeconds > startSeconds) {
                    clips.push({
                        index: index,
                        start: startSeconds,
                        end: endSeconds,
                        startTime: startTime,
                        endTime: endTime
                    });
                }
            }
        }
    });

    return clips;
}

// Validate clips
function validateClips(clips) {
    if (clips.length === 0) {
        alert('Please add at least one valid clip with start and end times');
        return false;
    }

    const videoDurationSeconds = previewVideo.duration;

    for (const clip of clips) {
        if (clip.start >= videoDurationSeconds || clip.end > videoDurationSeconds) {
            alert(`Clip ${clip.index + 1}: Times exceed video duration (${formatTime(videoDurationSeconds)})`);
            return false;
        }

        if (clip.end <= clip.start) {
            alert(`Clip ${clip.index + 1}: End time must be after start time`);
            return false;
        }
    }

    return true;
}

// Process video and create highlight reel
async function processVideo() {
    if (!loadedVideo) {
        alert('Please load a video first');
        return;
    }

    const clips = getClips();
    if (!validateClips(clips)) {
        return;
    }

    // Disable button during processing
    processVideoBtn.disabled = true;
    showProgress();

    try {
        // Load FFmpeg if not already loaded
        if (!ffmpeg) {
            await loadFFmpeg();
        }

        updateProgress(10, 'Loading video file...');

        // Write input video to FFmpeg virtual file system
        const videoData = await fetchFile(loadedVideo);
        await ffmpeg.writeFile(videoFileName, videoData);

        updateProgress(20, 'Extracting clips...');

        // Extract each clip
        const clipFiles = [];
        for (let i = 0; i < clips.length; i++) {
            const clip = clips[i];
            const clipFileName = `clip_${i}.mp4`;
            const duration = clip.end - clip.start;

            updateProgress(20 + (i / clips.length) * 40, `Extracting clip ${i + 1} of ${clips.length}...`);

            // Use FFmpeg to extract the clip
            await ffmpeg.exec([
                '-i', videoFileName,
                '-ss', clip.start.toString(),
                '-t', duration.toString(),
                '-c', 'copy',
                '-avoid_negative_ts', 'make_zero',
                clipFileName
            ]);

            clipFiles.push(clipFileName);
        }

        updateProgress(60, 'Combining clips...');

        // Create concat file
        const concatContent = clipFiles.map(f => `file '${f}'`).join('\n');
        await ffmpeg.writeFile('concat.txt', new TextEncoder().encode(concatContent));

        // Concatenate clips
        updateProgress(70, 'Merging clips into final video...');
        await ffmpeg.exec([
            '-f', 'concat',
            '-safe', '0',
            '-i', 'concat.txt',
            '-c', 'copy',
            'output.mp4'
        ]);

        updateProgress(90, 'Preparing download...');

        // Read the output file
        const data = await ffmpeg.readFile('output.mp4');
        const blob = new Blob([data.buffer], { type: 'video/mp4' });
        const url = URL.createObjectURL(blob);

        // Show result
        resultVideo.src = url;
        showResult();

        updateProgress(100, 'Complete!');

        // Setup download button
        downloadVideoBtn.onclick = () => {
            const a = document.createElement('a');
            a.href = url;
            a.download = 'highlight_reel.mp4';
            a.click();
        };

        // Cleanup FFmpeg virtual file system
        await ffmpeg.deleteFile(videoFileName);
        await ffmpeg.deleteFile('concat.txt');
        await ffmpeg.deleteFile('output.mp4');
        for (const clipFile of clipFiles) {
            await ffmpeg.deleteFile(clipFile);
        }

    } catch (error) {
        console.error('Error processing video:', error);
        alert(`Error processing video: ${error.message}\n\nPlease check the console for more details.`);
        progressSection.classList.add('hidden');
    } finally {
        processVideoBtn.disabled = false;
    }
}

// Event listeners
loadYoutubeBtn.addEventListener('click', loadYouTubeVideo);
videoFileInput.addEventListener('change', handleFileUpload);
addClipBtn.addEventListener('click', addClip);
processVideoBtn.addEventListener('click', processVideo);

// Auto-format time inputs
document.addEventListener('input', (e) => {
    if (e.target.classList.contains('time-input')) {
        let value = e.target.value.replace(/[^0-9:]/g, '');

        // Auto-add colons
        if (value.length === 2 && !value.includes(':')) {
            value += ':';
        } else if (value.length === 5 && value.split(':').length === 2) {
            value += ':';
        }

        e.target.value = value;
    }
});

// Initialize
console.log('YouTube Video Clipper loaded');
console.log('Ready to create highlight reels!');
