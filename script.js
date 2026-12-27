const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let audioCtx;
let analyzer;
let data;

const boardSize = 8;
const totalSquares = boardSize * boardSize;
const tileValues = new Float32Array(totalSquares);
let hueShift = 0;

audio.src = "music.mp3";

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

file.onchange = () => {
    if (!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
};

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 256;
        analyzer.smoothingTimeConstant = 0.88;

        data = new Uint8Array(analyzer.frequencyBinCount);
    }
    audioCtx.resume();
};

function draw() {
    requestAnimationFrame(draw);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0a0a0f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const boardPixelSize = Math.min(canvas.width, canvas.height) * 0.85;
    const squareSize = boardPixelSize / boardSize;
    const offsetX = (canvas.width - boardPixelSize) / 2;
    const offsetY = (canvas.height - boardPixelSize) / 2;
    const gap = 6;

    const isPlaying = analyzer && data && !audio.paused && !audio.ended;

    if (isPlaying) {
        analyzer.getByteFrequencyData(data);
        hueShift += 0.5;
    }

    const center = (boardSize - 1) / 2;
    const maxDist = Math.hypot(center, center);

    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            const idx = row * boardSize + col;
            const x = offsetX + col * squareSize;
            const y = offsetY + row * squareSize;
            const dist = Math.hypot(row - center, col - center) / maxDist;

            let target = 0;
            if (isPlaying) {
                const bin = Math.floor(dist * (data.length * 0.45));
                target = data[bin] / 255;
            }

            tileValues[idx] += (target - tileValues[idx]) * 0.15;
            const v = tileValues[idx];

            const hue = (dist * 360 + hueShift) % 360;
            const lightness = 10 + v * 52;

            ctx.fillStyle = `hsl(${hue}, 85%, ${lightness}%)`;

            ctx.fillRect(
                x + gap / 2,
                y + gap / 2,
                squareSize - gap,
                squareSize - gap
            );
        }
    }
}

draw();