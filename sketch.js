let particles = [];
let textLayer;
let soundEnabled = false;
let audioContext;
let windNoise;
let windFilter;
let windGain;
let soundToggleButton;
let windEnergy = 0;
let textStr = "山中問答\n白雲深處\n人不知";
let lines;
let maxLineLength;
const poemFont = '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif';
const poemSize = 48;
const columnGap = 130;
const rowGap = 66;
const sampleStep = 1;

function setup() {
    let canvas = createCanvas(800, 600);
    canvas.parent('canvas-container');

    lines = textStr.split('\n');
    maxLineLength = Math.max(...lines.map(l => l.length));

    createTextLayer();
    createTextParticles();
    setupSoundToggle();
}

function setupSoundToggle() {
    soundToggleButton = document.getElementById('sound-toggle');
    if (!soundToggleButton) {
        return;
    }

    soundToggleButton.addEventListener('click', async () => {
        if (!audioContext) {
            createWindSound();
        }

        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }

        soundEnabled = !soundEnabled;
        soundToggleButton.textContent = soundEnabled ? '🔊' : '🔇';
        soundToggleButton.setAttribute('aria-label', soundEnabled ? 'Sound on' : 'Sound off');
        soundToggleButton.setAttribute('aria-pressed', String(soundEnabled));

        if (!soundEnabled) {
            windGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.08);
        }
    });
}

function createWindSound() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    let sampleCount = audioContext.sampleRate * 2;
    let noiseBuffer = audioContext.createBuffer(1, sampleCount, audioContext.sampleRate);
    let samples = noiseBuffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
        samples[i] = random(-1, 1);
    }

    windNoise = audioContext.createBufferSource();
    windNoise.buffer = noiseBuffer;
    windNoise.loop = true;

    windFilter = audioContext.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 650;
    windFilter.Q.value = 0.7;

    windGain = audioContext.createGain();
    windGain.gain.value = 0;

    windNoise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(audioContext.destination);
    windNoise.start();
}

function updateWindSound(energy) {
    if (!soundEnabled || !audioContext || !windGain || !windFilter) {
        return;
    }

    let now = audioContext.currentTime;
    let volume = energy < 0.02 ? 0 : constrain(map(energy, 0.02, 1, 0.004, 0.08), 0, 0.08);
    let cutoff = constrain(map(energy, 0, 1, 500, 2200), 500, 2200);
    windGain.gain.setTargetAtTime(volume, now, 0.08);
    windFilter.frequency.setTargetAtTime(cutoff, now, 0.12);
}

function drawTextToGraphics(graphics) {
    graphics.fill(18, 18, 12);
    graphics.noStroke();
    graphics.textAlign(CENTER, CENTER);
    graphics.textFont(poemFont);
    graphics.textSize(poemSize);
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        let x = getCharX(i);
        for (let j = 0; j < line.length; j++) {
            graphics.text(line[j], x, getCharY(j));
        }
    }
}

function createTextLayer() {
    textLayer = createGraphics(width, height);
    textLayer.pixelDensity(1);
    textLayer.clear();
    drawTextToGraphics(textLayer);
}

function createTextParticles() {
    particles = [];

    let buffer = createGraphics(width, height);
    buffer.pixelDensity(1);
    buffer.background(255);
    drawTextToGraphics(buffer);

    buffer.loadPixels();
    for (let y = 0; y < height; y += sampleStep) {
        for (let x = 0; x < width; x += sampleStep) {
            let index = 4 * (y * width + x);
            let brightness = buffer.pixels[index];
            let alpha = buffer.pixels[index + 3];
            if (alpha > 0 && brightness < 235) {
                particles.push(new Particle(x, y));
            }
        }
    }
}

function getCharX(columnIndex) {
    return width / 2 - (lines.length - 1) * (columnGap / 2) + columnIndex * columnGap;
}

function getCharY(rowIndex) {
    return height / 2 - (maxLineLength - 1) * (rowGap / 2) + rowIndex * rowGap;
}

class Particle {
    constructor(x, y) {
        this.baseX = x;
        this.baseY = y;
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.seed = random(1000);
    }

    update() {
        // 戻る力
        let homeDx = this.baseX - this.x;
        let homeDy = this.baseY - this.y;
        this.vx += homeDx * 0.006;
        this.vy += homeDy * 0.006;

        // 摩擦
        this.vx *= 0.94;
        this.vy *= 0.94;

        // マウスの近くでは、円形の反発ではなく通り抜ける風にする
        let windX = mouseX - pmouseX;
        let windY = mouseY - pmouseY;
        let mouseSpeedSq = windX * windX + windY * windY;
        let localWindEnergy = 0;
        let mouseDx = this.x - mouseX;
        let mouseDy = this.y - mouseY;
        let mouseDistSq = mouseDx * mouseDx + mouseDy * mouseDy;
        if (mouseSpeedSq > 0.16 && mouseDistSq < 30000) {
            let mouseSpeed = sqrt(mouseSpeedSq);
            let mouseDist = sqrt(mouseDistSq);
            let windScale = constrain(mouseSpeed / 18, 0.25, 1.3);
            let force = sq(1 - mouseDist / 173) * windScale;
            let swirl = noise(this.seed, frameCount * 0.018) - 0.5;
            let directionX = windX / mouseSpeed;
            let directionY = windY / mouseSpeed;
            let sideX = -directionY;
            let sideY = directionX;
            let gust = 2.2 + noise(this.seed + 40, frameCount * 0.01) * 2.0;
            this.vx += force * (directionX * gust + sideX * swirl * 1.6);
            this.vy += force * (directionY * gust + sideY * swirl * 1.6);
            localWindEnergy = max(localWindEnergy, force);
        }

        // スペースキー風
        if (keyIsPressed && key === ' ') {
            let gust = noise(this.seed + frameCount * 0.02);
            this.vx += 2.6 + gust * 2.8;
            this.vy += (noise(this.seed + 90, frameCount * 0.025) - 0.5) * 2.0;
            localWindEnergy = max(localWindEnergy, 0.8);
        }

        if (keyIsPressed && key === ' ') {
            let drift = noise(this.seed + 200, frameCount * 0.01) - 0.5;
            this.vy += drift * 0.04;
        }

        this.x += this.vx;
        this.y += this.vy;

        if (abs(homeDx) < 0.15 && abs(homeDy) < 0.15 && abs(this.vx) < 0.03 && abs(this.vy) < 0.03) {
            this.x = this.baseX;
            this.y = this.baseY;
            this.vx = 0;
            this.vy = 0;
        }

        return localWindEnergy;
    }

    getDisturbanceSq() {
        let dx = this.baseX - this.x;
        let dy = this.baseY - this.y;
        return dx * dx + dy * dy;
    }

    display() {
        let dustAmountSq = this.getDisturbanceSq();
        if (dustAmountSq < 6) {
            return;
        }

        let alpha = constrain(map(dustAmountSq, 0, 6400, 245, 80), 80, 245);
        let size = constrain(map(dustAmountSq, 0, 6400, 1.7, 0.9), 0.9, 1.7);
        fill(18, 18, 12, alpha);
        noStroke();
        rect(this.x, this.y, size, size);
    }
}

function draw() {
    background(245, 245, 220); // 生成り
    rectMode(CENTER);

    let totalDisturbanceSq = 0;
    let frameWindEnergy = 0;
    for (let p of particles) {
        frameWindEnergy = max(frameWindEnergy, p.update());
        totalDisturbanceSq += min(p.getDisturbanceSq(), 400);
    }
    windEnergy = lerp(windEnergy, frameWindEnergy, 0.12);
    updateWindSound(windEnergy);

    let averageDisturbanceSq = totalDisturbanceSq / particles.length;
    let textAlpha = constrain(map(averageDisturbanceSq, 0, 32, 245, 0), 0, 245);
    if (textAlpha > 1) {
        tint(255, textAlpha);
        image(textLayer, 0, 0);
        noTint();
    }

    for (let p of particles) {
        p.display();
    }
}
