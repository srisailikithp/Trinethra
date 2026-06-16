Script.js
// ===== AI Blind Assistant Advanced Version =====

let video = document.getElementById("video");
let statusText = document.getElementById("status");

let model;

// Voice memory
let lastMessage = "";
let lastSpeakTime = 0;
const SPEAK_DELAY = 4000;


// Load AI
async function loadModel(){

    statusText.innerHTML = "Loading AI Brain...";

    model = await cocoSsd.load();

    statusText.innerHTML =
    "AI Ready. Press Start Assistant";
}

loadModel();


// Start Camera
async function startAI(){

    try {

        const stream =
        await navigator.mediaDevices.getUserMedia({
            video:{
                facingMode:"environment"
            }
        });

        video.srcObject = stream;

        video.onloadedmetadata = ()=>{
            detectLoop();
        };

    }
    catch(err){
        statusText.innerHTML =
        "Camera Error: " + err.message;
    }
}


// Main AI Loop
async function detectLoop(){

    const predictions =
    await model.detect(video);


    if(predictions.length > 0){

        let messages = [];


        predictions.forEach(obj=>{


            let name = obj.class;

            let x = obj.bbox[0];
            let width = obj.bbox[2];


            // ===== Direction =====

            let direction = "center";


            if(x < video.videoWidth/3){
                direction = "left";
            }

            else if(
                x > video.videoWidth*2/3
            ){
                direction = "right";
            }



            // ===== Distance Estimate =====

            let distance = "far";


            if(width > video.videoWidth * 0.5){
                distance = "very close";
            }
            else if(width > video.videoWidth * 0.25){
                distance = "near";
            }



            // ===== Danger Objects =====

            let dangerObjects = [
                "car",
                "bus",
                "truck",
                "motorcycle",
                "bicycle"
            ];


            let message;


            if(dangerObjects.includes(name)){

                message =
                "Warning! " +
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


        let finalMessage =
        messages.join(". ");


        statusText.innerHTML =
        finalMessage;


        speak(finalMessage);


    }

    else{

        statusText.innerHTML =
        "Path looks clear";
    }



    requestAnimationFrame(
        detectLoop
    );
}


// Smart Voice System

function speak(text){


    let now = Date.now();


    if(
        text !== lastMessage ||
        now - lastSpeakTime > SPEAK_DELAY
    ){


        speechSynthesis.cancel();


        let voice =
        new SpeechSynthesisUtterance(text);


        voice.rate = 1;
        voice.pitch = 1;
        voice.lang = "en-US";


        speechSynthesis.speak(voice);


        lastMessage = text;
        lastSpeakTime = now;

    }

}