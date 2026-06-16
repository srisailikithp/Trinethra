// ===== AI Blind Assistant Optimized =====

let video = document.getElementById("video");
let statusText = document.getElementById("status");

let model = null;

// Voice memory
let lastMessage = "";
let lastSpeakTime = 0;
const SPEAK_DELAY = 5000;

// Detection control
let detecting = false;

// Load AI in background
async function loadModel() {

    try {

        statusText.innerHTML = "Loading AI Brain...";

        model = await cocoSsd.load();

        statusText.innerHTML =
        "AI Ready. Press Start Assistant";

    }
    catch(error){

        statusText.innerHTML =
        "AI Load Failed";

        console.error(error);
    }
}

loadModel();


// Start Camera
async function startAI() {

    try {

        statusText.innerHTML =
        "Starting Camera...";

        const stream =
        await navigator.mediaDevices.getUserMedia({

            video: {
                facingMode: "environment",
                width: 640,
                height: 480
            },

            audio: false
        });

        video.srcObject = stream;

        await video.play();

        statusText.innerHTML =
        "Camera Started";

        // Wait for AI if still loading
        const waitForModel = setInterval(() => {

            if(model){

                clearInterval(waitForModel);

                if(!detecting){

                    detecting = true;

                    detectLoop();
                }
            }

        }, 200);

    }
    catch(err){

        statusText.innerHTML =
        "Camera Error: " + err.message;

        console.error(err);
    }
}


// Main Detection Loop
async function detectLoop() {

    if(!model){

        setTimeout(detectLoop, 500);

        return;
    }

    try {

        const predictions =
        await model.detect(video);

        processObjects(predictions);

    }
    catch(error){

        console.error(error);
    }

    // Detect every 500 ms instead of every frame
    setTimeout(detectLoop, 500);
}


// Process Objects
function processObjects(predictions){

    if(predictions.length === 0){

        statusText.innerHTML =
        "Path looks clear";

        return;
    }

    let messages = [];

    predictions.forEach(obj => {

        if(obj.score < 0.60) return;

        let name = obj.class;

        let x = obj.bbox[0];
        let width = obj.bbox[2];

        // Direction
        let direction = "center";

        if(x < video.videoWidth / 3){

            direction = "left";

        }
        else if(x > video.videoWidth * 2 / 3){

            direction = "right";
        }

        // Distance Estimate
        let distance = "far";

        if(width > video.videoWidth * 0.5){

            distance = "very close";

        }
        else if(width > video.videoWidth * 0.25){

            distance = "near";
        }

        // Danger Objects
        const dangerObjects = [

            "car",
            "bus",
            "truck",
            "motorcycle",
            "bicycle",
            "person"
        ];

        let message = "";

        if(dangerObjects.includes(name)){

            message =
            "Warning. " +
            name +
            " " +
            distance +
            " on your " +
            direction;
        }
        else{

            message =
            name +
            " " +
            distance +
            " on your " +
            direction;
        }

        messages.push(message);
    });

    if(messages.length === 0){

        statusText.innerHTML =
        "Path looks clear";

        return;
    }

    const finalMessage =
    messages.join(". ");

    statusText.innerHTML =
    finalMessage;

    speak(finalMessage);
}


// Smart Voice
function speak(text){

    const now = Date.now();

    if(
        text !== lastMessage ||
        now - lastSpeakTime > SPEAK_DELAY
    ){

        speechSynthesis.cancel();

        const voice =
        new SpeechSynthesisUtterance(text);

        voice.lang = "en-US";
        voice.rate = 1;
        voice.pitch = 1;

        speechSynthesis.speak(voice);

        lastMessage = text;
        lastSpeakTime = now;
    }
}