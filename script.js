const startButton = document.getElementById('startButton');
const stopButton = document.getElementById('stopButton');
const clearButton = document.getElementById('clearButton');
const statusEl = document.getElementById('status');
const transcriptEl = document.getElementById('transcript');
const audioInput = document.getElementById('audioInput');
const audioPreview = document.getElementById('audioPreview');
const audioStatus = document.getElementById('audioStatus');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
let isListening = false;
let fullTranscript = '';

if (!SpeechRecognition || !window.isSecureContext) {
  statusEl.textContent = 'Speech recognition unavailable. Use Chrome/Edge on HTTPS or localhost and allow microphone access.';
  statusEl.style.color = '#ff9f74';
  startButton.disabled = true;
  stopButton.disabled = true;
} else {
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  recognition.addEventListener('result', event => {
    const transcript = Array.from(event.results)
      .slice(event.resultIndex)
      .map(result => result[0].transcript.trim())
      .join(' ');

    if (transcript) {
      fullTranscript += transcript + ' ';
      transcriptEl.textContent = fullTranscript.trim();
      statusEl.textContent = 'Captured exact speech segment.';
      statusEl.style.color = '#8ef4a1';
    }
  });

  recognition.addEventListener('speechstart', () => {
    statusEl.textContent = 'Listening... Speak clearly into your microphone.';
    statusEl.style.color = '#a8d8ff';
  });

  recognition.addEventListener('speechend', () => {
    statusEl.textContent = 'Speech ended. Waiting for more audio or press stop.';
    statusEl.style.color = '#f0f6ff';
  });

  recognition.addEventListener('end', () => {
    if (isListening) {
      recognition.start();
    }
   });

  recognition.addEventListener('error', event => {
    statusEl.textContent = `Recognition error: ${event.error}`;
    statusEl.style.color = '#ff9f74';
  });
}

audioInput.addEventListener('change', () => {
  const file = audioInput.files && audioInput.files[0];
  if (!file) {
    audioStatus.textContent = 'No audio selected.';
    return;
  }

  if (!file.type.startsWith('audio/')) {
    audioStatus.textContent = 'Please upload a valid audio file.';
    return;
  }

  const objectUrl = URL.createObjectURL(file);
  audioPreview.src = objectUrl;
  audioPreview.hidden = false;
  audioStatus.textContent = `Loaded audio: ${file.name}. Play it to review the recording.`;
});

startButton.addEventListener('click', () => {
  if (!recognition) return;
  try {
    recognition.start();
    isListening = true;
    startButton.disabled = true;
    stopButton.disabled = false;
    statusEl.textContent = 'Waiting for microphone input...';
    statusEl.style.color = '#a8d8ff';
  } catch (error) {
    statusEl.textContent = 'Unable to start recognition. Ensure microphone access is allowed.';
    statusEl.style.color = '#ff9f74';
  }
});

stopButton.addEventListener('click', () => {
  if (!recognition) return;
  recognition.stop();
  isListening = false;
  startButton.disabled = false;
  stopButton.disabled = true;
  statusEl.textContent = 'Stopped listening.';
  statusEl.style.color = '#f0f6ff';
});

clearButton.addEventListener('click', () => {
  fullTranscript = '';
  transcriptEl.textContent = '';
  statusEl.textContent = 'Transcript cleared. Ready.';
  statusEl.style.color = '#f0f6ff';
});
