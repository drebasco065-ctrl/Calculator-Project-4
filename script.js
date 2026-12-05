// ======================================
// LIFETIME CALCULATOR
// ======================================

// Exact timestamp where "Smoke and ashes from these letters I'm burning" starts in your MP3 (1:41.5 = 101.5s)
const START_AT_SECONDS = 101.5;


// ======================================
// ELEMENTS
// ======================================

const calculator = document.getElementById("calculatorScreen");
const musicScreen = document.getElementById("musicScreen");

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");

const audio = document.getElementById("lifetimeAudio");
const lyricLine = document.getElementById("lyricLine");


// ======================================
// CALCULATOR VARIABLES
// ======================================

let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldReset = false;
let prankActivated = false;


// ======================================
// CALCULATOR DISPLAY
// ======================================

function updateDisplay() {
    resultDisplay.textContent = currentInput;
}

function clearCalculator() {
    currentInput = "0";
    previousInput = "";
    operator = null;
    shouldReset = false;

    expressionDisplay.textContent = "Ready";

    updateDisplay();
}

function appendNumber(value) {

    if (shouldReset) {
        currentInput = value === "." ? "0." : value;
        shouldReset = false;
    }

    else if (value === "." && currentInput.includes(".")) {
        return;
    }

    else if (currentInput === "0" && value !== ".") {
        currentInput = value;
    }

    else {
        currentInput += value;
    }

    updateDisplay();
}


// ======================================
// OPERATORS
// ======================================

function chooseOperator(nextOperator) {

    if (operator && !shouldReset) {
        calculate(false);
    }

    previousInput = currentInput;
    operator = nextOperator;

    expressionDisplay.textContent =
        previousInput + " " + operator;

    shouldReset = true;
}

function calculate(triggerPrank = true) {

    if (prankActivated) return;

    if (!operator || previousInput === "") {
        if (triggerPrank) activatePrank();
        return;
    }

    const first = Number(previousInput);
    const second = Number(currentInput);

    let answer;

    switch (operator) {

        case "+":
            answer = first + second;
            break;

        case "−":
            answer = first - second;
            break;

        case "×":
            answer = first * second;
            break;

        case "÷":
            answer = second === 0
                ? NaN
                : first / second;
            break;
    }

    expressionDisplay.textContent =
        `${previousInput} ${operator} ${currentInput} =`;

    currentInput = Number.isFinite(answer)
        ? String(Number(answer.toPrecision(10)))
        : "Error";

    previousInput = "";
    operator = null;
    shouldReset = true;

    updateDisplay();

    if (triggerPrank) {
        activatePrank();
    }
}


// ======================================
// CALCULATOR BUTTONS
// ======================================

document.getElementById("keypad").addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button || prankActivated) return;

    if (button.dataset.value !== undefined) {

        const value = button.dataset.value;

        if (["+", "−", "×", "÷"].includes(value)) {
            chooseOperator(value);
        }

        else {
            appendNumber(value);
        }

    }

    else {

        const action = button.dataset.action;

        if (action === "clear") {
            clearCalculator();
        }

        if (action === "equals") {
            calculate(true);
        }

        if (action === "sign") {
            currentInput = String(Number(currentInput) * -1);
            updateDisplay();
        }

        if (action === "percent") {
            currentInput = String(Number(currentInput) / 100);
            updateDisplay();
        }

    }

});


// ======================================
// EXACT CALIBRATED LYRICS TIMING (FROM 1:41.5 TO END)
// ======================================

const lyrics = [
    // PRE-CHORUS (1:41.5 - 2:00.8)
    { time: 101.5, text: "Smoke and ashes from these letters I'm burning" },
    { time: 106.2, text: "No fairy-tale ending if there was no beginning" },
    { time: 111.0, text: "Is it even worth it to reminisce?" },
    { time: 115.6, text: "How do you grieve for a love that did not even exist?" },

    // CHORUS (2:00.8 - 2:24)
    { time: 120.8, text: "Was there a lifetime waiting for us" },
    { time: 125.6, text: "In a world where I was yours?" },
    { time: 130.6, text: "Was it the wrong time? What if we tried" },
    { time: 135.4, text: "Giving in a little more" },
    { time: 139.8, text: "To the warmth we had before?" },

    // INSTRUMENTAL SOLO (2:25 - 2:53)
    { time: 145.5, text: "" },

    // BRIDGE (2:53.5 - 3:14)
    { time: 173.5, text: "Was it too bold of me to assume" },
    { time: 178.4, text: "You would catch me? Was it just an illusion?" },
    { time: 183.4, text: "Say the word, I'll drive in reverse" },
    { time: 188.4, text: "I would spend a lifetime waiting for you" },

    // INTERLUDE (3:16 - 3:38)
    { time: 196.0, text: "Never mind you were never mine" },
    { time: 203.2, text: "Glimpse of me and you" },
    { time: 207.8, text: "Oh, you were a good dream" },

    // FINAL CHORUS (3:38.5 - 4:18)
    { time: 213.5, text: "Was there a lifetime waiting for us" },
    { time: 218.2, text: "In a world where I was yours?" },
    { time: 223.2, text: "Was it the wrong time? What if we tried" },
    { time: 228.0, text: "Giving in a little more" },
    { time: 233.2, text: "I'd spend a lifetime waiting in vain" },
    { time: 238.0, text: "Just to go back to the way we were before" },
    { time: 243.0, text: "Was it the wrong time? What if we tried" },
    { time: 247.8, text: "Giving in a little more" },
    { time: 252.2, text: "To the warmth we had before?" },

    // OUTRO (4:18.5 - END)
    { time: 258.5, text: "Is there a lifetime waiting for us?" },
    { time: 268.2, text: "All this time I have been yours" },
    { time: 277.0, text: "" }
];

let currentLyricIndex = -1;
let fadeTimeout = null;


// ======================================
// DISPLAY SYNCHRONIZED LYRICS
// ======================================

function updateLyrics() {

    const current = audio.currentTime;

    let activeIndex = -1;

    for (let i = 0; i < lyrics.length; i++) {

        if (current >= lyrics[i].time) {
            activeIndex = i;
        }

    }

    if (activeIndex === -1 || activeIndex === currentLyricIndex) {
        return;
    }

    currentLyricIndex = activeIndex;

    const lyric = lyrics[activeIndex];

    if (fadeTimeout) {
        clearTimeout(fadeTimeout);
    }

    lyricLine.classList.add("fade");

    fadeTimeout = setTimeout(() => {

        lyricLine.textContent = lyric.text;
        lyricLine.classList.remove("fade");

    }, 350);

}


// ======================================
// MUSIC SYNC
// ======================================

audio.addEventListener("timeupdate", () => {
    updateLyrics();
});


// ======================================
// START MUSIC (WAITS FOR METADATA SO SEEKING WORKS RELIABLY)
// ======================================

function seekAndPlay() {
    audio.currentTime = START_AT_SECONDS;

    const playRequest = audio.play();

    if (playRequest !== undefined) {
        playRequest.catch(() => {
            musicScreen.addEventListener("click", () => {
                if (audio.paused) {
                    audio.currentTime = START_AT_SECONDS;
                    audio.play();
                }
            }, { once: true });
        });
    }
}

function activatePrank() {

    if (prankActivated) return;

    prankActivated = true;

    calculator.classList.add("hidden");
    musicScreen.classList.add("active");

    lyricLine.textContent = lyrics[0].text;
    currentLyricIndex = 0;

    if (audio.readyState >= 1) {
        seekAndPlay();
    } else {
        audio.addEventListener("loadedmetadata", seekAndPlay, { once: true });
        audio.load();
    }

}


// ======================================
// KEYBOARD SUPPORT
// ======================================

document.addEventListener("keydown", (event) => {

    if (prankActivated) return;

    if (/^[0-9.]$/.test(event.key)) {
        appendNumber(event.key);
    }

    else if (event.key === "Enter" || event.key === "=") {
        calculate(true);
    }

    else if (event.key === "Escape") {
        clearCalculator();
    }

    else if (event.key === "+") {
        chooseOperator("+");
    }

    else if (event.key === "-") {
        chooseOperator("−");
    }

    else if (event.key === "*") {
        chooseOperator("×");
    }

    else if (event.key === "/") {
        event.preventDefault();
        chooseOperator("÷");
    }

});
