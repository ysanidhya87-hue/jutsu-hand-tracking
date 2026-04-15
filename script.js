const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Start camera
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
  });

// MediaPipe setup
const hands = new Hands({
  locateFile: file =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 2,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

// Distance function
function getDistance(p1, p2) {
  return Math.sqrt(
    Math.pow(p2.x - p1.x, 2) +
    Math.pow(p2.y - p1.y, 2)
  );
}

// Smooth value (important for stability)
let prevSize = 0;
function smoothSize(newSize) {
  let smooth = prevSize * 0.7 + newSize * 0.3;
  prevSize = smooth;
  return smooth;
}

// Draw Rasengan
function drawRasengan(x, y, size) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.strokeStyle = "blue";
  ctx.lineWidth = 4;
  ctx.shadowBlur = 20;
  ctx.shadowColor = "cyan";
  ctx.stroke();
}

// Draw Chidori
function drawChidori(x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y);

  for (let i = 0; i < 5; i++) {
    ctx.lineTo(
      x + (Math.random() - 0.5) * size,
      y + (Math.random() - 0.5) * size
    );
  }

  ctx.strokeStyle = "cyan";
  ctx.lineWidth = 2;
  ctx.shadowBlur = 15;
  ctx.shadowColor = "white";
  ctx.stroke();
}

// Process results
hands.onResults(results => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!results.multiHandLandmarks) return;

  results.multiHandLandmarks.forEach((landmarks, i) => {
    let thumb = landmarks[4];
    let index = landmarks[8];

    let distance = getDistance(thumb, index);

    let rawSize = distance * 600;
    let size = smoothSize(rawSize);

    let x = index.x * canvas.width;
    let y = index.y * canvas.height;

    let handType = results.multiHandedness[i].label;

    if (handType === "Right") {
      drawRasengan(x, y, size);
    } else {
      drawChidori(x, y, size);
    }
  });
});

// Camera utils
const camera = new Camera(video, {
  onFrame: async () => {
    await hands.send({ image: video });
  },
  width: 640,
  height: 480
});

camera.start();