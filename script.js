const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// Set sizes properly
video.style.width = "100vw";
video.style.height = "100vh";

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// MediaPipe Hands
const hands = new Hands({
  locateFile: file =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 2,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

// Distance function
function getDistance(p1, p2) {
  return Math.sqrt(
    (p2.x - p1.x) ** 2 +
    (p2.y - p1.y) ** 2
  );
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

  for (let i = 0; i < 6; i++) {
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

// Results
hands.onResults(results => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw video on canvas (IMPORTANT FIX)
  ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

  if (!results.multiHandLandmarks) return;

  results.multiHandLandmarks.forEach((landmarks, i) => {
    let thumb = landmarks[4];
    let index = landmarks[8];

    let distance = getDistance(thumb, index);
    let size = distance * 800;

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

// Camera
const camera = new Camera(video, {
  onFrame: async () => {
    await hands.send({ image: video });
  },
  width: 640,
  height: 480
});

camera.start();
