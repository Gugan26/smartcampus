import { FaceDetection } from 'https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/face_detection.js';
import { drawDetection } from 'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js';
import { Camera } from 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';

const videoElement = document.getElementById('webcam');
const canvasElement = document.getElementById('overlay');
const ctx = canvasElement.getContext('2d');

const faceDetection = new FaceDetection({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`
});

faceDetection.setOptions({
    model: 'short',
    minDetectionConfidence: 0.6
});

faceDetection.onResults(results => {
    ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    if(results.detections) {
        for(const detection of results.detections) {
            drawDetection(ctx, detection);
            // If face detected, mark attendance
            fetch('/api/attendance/mark', {
                method: 'POST',
                headers: {'Content-Type':'application/json'},
                body: JSON.stringify({
                    studentId: 'student001',
                    timestamp: new Date().toISOString()
                })
            });
        }
    }
});

const camera = new Camera(videoElement, {
    onFrame: async () => await faceDetection.send({image: videoElement}),
    width: 640,
    height: 480
});
camera.start();
