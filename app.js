// VoiceModulate - Full Working Version
console.log('🎙️ VoiceModulate v2.0 loaded!');

class VoiceModulator {
    constructor() {
        this.audioContext = null;
        this.stream = null;
        this.source = null;
        this.analyser = null;
        this.masterGain = null;

        // Effect nodes
        this.filterLow = null;
        this.filterMid = null;
        this.filterHigh = null;
        this.delayNode = null;
        this.delayFeedback = null;
        this.delayWet = null;
        this.delayDry = null;
        this.convolverNode = null;
        this.reverbWet = null;
        this.reverbDry = null;

        this.isActive = false;

        // Canvas
        this.canvas = document.getElementById('visualizer');
        this.canvasContext = this.canvas.getContext('2d');
        this.animationId = null;

        // UI Elements
        this.toggleButton = document.getElementById('toggleButton');
        this.buttonText = document.getElementById('buttonText');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.controlsSection = document.getElementById('controlsSection');
        this.errorModal = document.getElementById('errorModal');
        this.closeModal = document.getElementById('closeModal');

        // Controls
        this.pitchSlider = document.getElementById('pitchSlider');
        this.reverbSlider = document.getElementById('reverbSlider');
        this.delaySlider = document.getElementById('delaySlider');
        this.volumeSlider = document.getElementById('volumeSlider');

        this.pitchValue = document.getElementById('pitchValue');
        this.reverbValue = document.getElementById('reverbValue');
        this.delayValue = document.getElementById('delayValue');
        this.volumeValue = document.getElementById('volumeValue');

        this.presetButtons = document.querySelectorAll('.preset-button');

        this.init();
    }

    init() {
        this.toggleButton.addEventListener('click', () => this.toggleMicrophone());
        this.closeModal.addEventListener('click', () => this.hideErrorModal());

        this.pitchSlider.addEventListener('input', (e) => this.updatePitch(parseFloat(e.target.value)));
        this.reverbSlider.addEventListener('input', (e) => this.updateReverb(parseFloat(e.target.value)));
        this.delaySlider.addEventListener('input', (e) => this.updateDelay(parseFloat(e.target.value)));
        this.volumeSlider.addEventListener('input', (e) => this.updateVolume(parseFloat(e.target.value)));

        this.presetButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.applyPreset(e.target.dataset.preset);
            });
        });

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width * window.devicePixelRatio;
        this.canvas.height = rect.height * window.devicePixelRatio;
        this.canvasContext.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    async toggleMicrophone() {
        if (!this.isActive) {
            await this.startMicrophone();
        } else {
            this.stopMicrophone();
        }
    }

    async startMicrophone() {
        try {
            console.log('🎤 Starting microphone...');

            this.stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });

            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            console.log('📊 Audio context:', this.audioContext.state, this.audioContext.sampleRate + 'Hz');

            // Create source
            this.source = this.audioContext.createMediaStreamSource(this.stream);

            // Analyser for visualization
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;

            // === PITCH SHIFT (using 3-band EQ formant shifting) ===
            this.filterLow = this.audioContext.createBiquadFilter();
            this.filterLow.type = 'lowshelf';
            this.filterLow.frequency.value = 320;
            this.filterLow.gain.value = 0;

            this.filterMid = this.audioContext.createBiquadFilter();
            this.filterMid.type = 'peaking';
            this.filterMid.frequency.value = 1000;
            this.filterMid.Q.value = 0.5;
            this.filterMid.gain.value = 0;

            this.filterHigh = this.audioContext.createBiquadFilter();
            this.filterHigh.type = 'highshelf';
            this.filterHigh.frequency.value = 3200;
            this.filterHigh.gain.value = 0;

            // === DELAY/ECHO ===
            this.delayNode = this.audioContext.createDelay(5.0);
            this.delayNode.delayTime.value = 0.4;

            this.delayFeedback = this.audioContext.createGain();
            this.delayFeedback.gain.value = 0;

            this.delayWet = this.audioContext.createGain();
            this.delayWet.gain.value = 0;

            this.delayDry = this.audioContext.createGain();
            this.delayDry.gain.value = 1;

            // === REVERB ===
            this.convolverNode = this.audioContext.createConvolver();
            await this.createImpulseResponse();

            this.reverbWet = this.audioContext.createGain();
            this.reverbWet.gain.value = 0;

            this.reverbDry = this.audioContext.createGain();
            this.reverbDry.gain.value = 1;

            // === MASTER VOLUME ===
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = this.volumeSlider.value / 100;

            // === AUDIO GRAPH ===
            // Input chain: source -> analyser -> filters
            this.source.connect(this.analyser);
            this.analyser.connect(this.filterLow);
            this.filterLow.connect(this.filterMid);
            this.filterMid.connect(this.filterHigh);

            // After filters, split to reverb dry/wet
            const reverbSplitter = this.audioContext.createGain();
            this.filterHigh.connect(reverbSplitter);

            // Reverb path
            reverbSplitter.connect(this.convolverNode);
            this.convolverNode.connect(this.reverbWet);

            // Reverb dry path
            reverbSplitter.connect(this.reverbDry);

            // Merge reverb
            const reverbMerger = this.audioContext.createGain();
            this.reverbWet.connect(reverbMerger);
            this.reverbDry.connect(reverbMerger);

            // Split to delay dry/wet
            const delaySplitter = this.audioContext.createGain();
            reverbMerger.connect(delaySplitter);

            // Delay path with feedback
            delaySplitter.connect(this.delayNode);
            this.delayNode.connect(this.delayFeedback);
            this.delayFeedback.connect(this.delayNode); // feedback loop
            this.delayNode.connect(this.delayWet);

            // Delay dry path
            delaySplitter.connect(this.delayDry);

            // Merge delay and connect to output
            const delayMerger = this.audioContext.createGain();
            this.delayWet.connect(delayMerger);
            this.delayDry.connect(delayMerger);

            // Final output
            delayMerger.connect(this.masterGain);
            this.masterGain.connect(this.audioContext.destination);

            console.log('✅ Audio graph connected!');

            // Update UI
            this.isActive = true;
            this.toggleButton.classList.add('active');
            this.buttonText.textContent = 'Stop Microphone';
            this.statusIndicator.querySelector('.status-text').textContent = 'Microphone Active';
            this.statusIndicator.classList.add('active');
            this.controlsSection.classList.add('active');

            this.visualize();

            // Apply current settings
            this.updatePitch(parseFloat(this.pitchSlider.value));
            this.updateReverb(parseFloat(this.reverbSlider.value));
            this.updateDelay(parseFloat(this.delaySlider.value));

            console.log('🎵 Voice modulator ready! Try the Cave preset for obvious effects.');

        } catch (error) {
            console.error('❌ Error:', error);
            this.showErrorModal(error.message);
        }
    }

    stopMicrophone() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }

        if (this.audioContext) {
            this.audioContext.close();
        }

        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        this.isActive = false;
        this.toggleButton.classList.remove('active');
        this.buttonText.textContent = 'Start Microphone';
        this.statusIndicator.querySelector('.status-text').textContent = 'Tap to start';
        this.statusIndicator.classList.remove('active');
        this.controlsSection.classList.remove('active');

        const rect = this.canvas.getBoundingClientRect();
        this.canvasContext.clearRect(0, 0, rect.width, rect.height);

        console.log('🛑 Stopped');
    }

    async createImpulseResponse() {
        const rate = this.audioContext.sampleRate;
        const length = rate * 2;
        const impulse = this.audioContext.createBuffer(2, length, rate);

        for (let channel = 0; channel < 2; channel++) {
            const data = impulse.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (rate * 0.5));
            }
        }

        this.convolverNode.buffer = impulse;
    }

    updatePitch(semitones) {
        this.pitchValue.textContent = semitones > 0 ? `+${semitones}` : semitones;

        if (!this.filterLow) return;

        // Formant shifting to simulate pitch change
        // Higher semitones = boost highs, cut lows (chipmunk)
        // Lower semitones = boost lows, cut highs (deep voice)

        const amount = semitones * 2; // Make it more dramatic

        if (semitones > 0) {
            // Higher pitch
            this.filterLow.gain.value = -amount;
            this.filterMid.gain.value = amount * 0.5;
            this.filterHigh.gain.value = amount;
        } else if (semitones < 0) {
            // Lower pitch
            this.filterLow.gain.value = -amount;
            this.filterMid.gain.value = amount * 0.5;
            this.filterHigh.gain.value = amount;
        } else {
            // Reset
            this.filterLow.gain.value = 0;
            this.filterMid.gain.value = 0;
            this.filterHigh.gain.value = 0;
        }

        console.log(`🎵 Pitch: ${semitones} (Low:${this.filterLow.gain.value.toFixed(1)}dB High:${this.filterHigh.gain.value.toFixed(1)}dB)`);
    }

    updateReverb(percent) {
        this.reverbValue.textContent = `${percent}%`;

        if (!this.reverbWet) return;

        const wet = percent / 100;
        const dry = 1 - (wet * 0.6); // Keep some dry signal

        this.reverbWet.gain.value = wet;
        this.reverbDry.gain.value = dry;

        console.log(`🔊 Reverb: ${percent}% (wet:${wet.toFixed(2)} dry:${dry.toFixed(2)})`);
    }

    updateDelay(percent) {
        this.delayValue.textContent = `${percent}%`;

        if (!this.delayWet) return;

        const wet = percent / 100;
        const dry = 1;
        const feedback = wet * 0.6; // Max 60% to avoid runaway

        this.delayWet.gain.value = wet;
        this.delayDry.gain.value = dry;
        this.delayFeedback.gain.value = feedback;

        console.log(`🔁 Delay: ${percent}% (wet:${wet.toFixed(2)} feedback:${feedback.toFixed(2)})`);
    }

    updateVolume(percent) {
        this.volumeValue.textContent = `${percent}%`;

        if (!this.masterGain) return;

        this.masterGain.gain.value = percent / 100;
        console.log(`🔊 Volume: ${percent}%`);
    }

    applyPreset(preset) {
        const presets = {
            robot: { pitch: 0, reverb: 50, delay: 40, volume: 80 },
            deep: { pitch: -8, reverb: 20, delay: 15, volume: 90 },
            chipmunk: { pitch: 8, reverb: 10, delay: 10, volume: 75 },
            cave: { pitch: -2, reverb: 85, delay: 70, volume: 75 },
            radio: { pitch: 3, reverb: 20, delay: 25, volume: 80 },
            reset: { pitch: 0, reverb: 0, delay: 0, volume: 80 }
        };

        const config = presets[preset];
        if (!config) return;

        this.pitchSlider.value = config.pitch;
        this.reverbSlider.value = config.reverb;
        this.delaySlider.value = config.delay;
        this.volumeSlider.value = config.volume;

        this.updatePitch(config.pitch);
        this.updateReverb(config.reverb);
        this.updateDelay(config.delay);
        this.updateVolume(config.volume);

        console.log(`🎛️ Preset: ${preset}`);
    }

    visualize() {
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        const rect = this.canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        const draw = () => {
            this.animationId = requestAnimationFrame(draw);
            this.analyser.getByteTimeDomainData(dataArray);

            const gradient = this.canvasContext.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, '#1a1a2e');
            gradient.addColorStop(1, '#0f0f1e');
            this.canvasContext.fillStyle = gradient;
            this.canvasContext.fillRect(0, 0, width, height);

            this.canvasContext.lineWidth = 3;
            this.canvasContext.strokeStyle = '#6c5ce7';
            this.canvasContext.beginPath();

            const sliceWidth = width / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * height / 2;

                if (i === 0) {
                    this.canvasContext.moveTo(x, y);
                } else {
                    this.canvasContext.lineTo(x, y);
                }
                x += sliceWidth;
            }

            this.canvasContext.lineTo(width, height / 2);
            this.canvasContext.stroke();

            this.canvasContext.shadowBlur = 20;
            this.canvasContext.shadowColor = '#6c5ce7';
            this.canvasContext.stroke();
            this.canvasContext.shadowBlur = 0;

            this.analyser.getByteFrequencyData(dataArray);
            const barWidth = (width / bufferLength) * 2.5;
            let barHeight;
            x = 0;

            for (let i = 0; i < bufferLength; i++) {
                barHeight = (dataArray[i] / 255) * height * 0.8;
                const grad = this.canvasContext.createLinearGradient(0, height, 0, height - barHeight);
                grad.addColorStop(0, '#6c5ce7');
                grad.addColorStop(1, '#a29bfe');
                this.canvasContext.fillStyle = grad;
                this.canvasContext.fillRect(x, height - barHeight, barWidth, barHeight);
                x += barWidth + 1;
            }
        };

        draw();
    }

    showErrorModal(message) {
        const errorMessage = document.getElementById('errorMessage');
        if (message.includes('Permission denied') || message.includes('NotAllowedError')) {
            errorMessage.textContent = 'Microphone access denied. Please allow permissions and try again.';
        } else if (message.includes('NotFoundError')) {
            errorMessage.textContent = 'No microphone found. Please connect a microphone.';
        } else {
            errorMessage.textContent = `Error: ${message}`;
        }
        this.errorModal.classList.add('show');
    }

    hideErrorModal() {
        this.errorModal.classList.remove('show');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('📱 Initializing VoiceModulator...');
    new VoiceModulator();
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}
