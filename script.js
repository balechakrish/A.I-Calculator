const display = document.getElementById("display");
const buttons = document.querySelectorAll(".buttons button");
const historyList = document.getElementById("historyList");
const voiceBtn = document.getElementById("voiceBtn");

let input = "";
let history = [];
let isActive = false;
let timeout;
let lastSpeech = "";

/* ---------------- CALCULATE ---------------- */
function calculate(expr) {
  try {
    if (!expr) return "";
    if (!/^[0-9+\-*/%.]+$/.test(expr)) return "Error";
    return Function("return " + expr)();
  } catch {
    return "Error";
  }
}

/* ---------------- SPEAK ---------------- */
function speak(text) {
  let speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-IN";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
}

/* ---------------- BUTTON HANDLER ---------------- */
function handleInput(val) {
  highlightButton(val);

  if (val === "AC") input = "";
  else if (val === "DEL") input = input.slice(0, -1);
  else if (val === "=") {
    let result = calculate(input);
    history.push(input + " = " + result);
    updateHistory();
    input = result.toString();
    speak("Answer is " + result);
  } else {
    input += val;
  }

  display.value = input;
}

/* ---------------- BUTTON CLICK ---------------- */
buttons.forEach((btn) => {
  btn.onclick = () => handleInput(btn.textContent);
});

/* ---------------- HISTORY ---------------- */
function updateHistory() {
  historyList.innerHTML = "";
  history
    .slice(-10)
    .reverse()
    .forEach((item) => {
      let li = document.createElement("li");
      li.textContent = item;
      historyList.appendChild(li);
    });
}

/* ---------------- BUTTON ANIMATION ---------------- */
function highlightButton(val) {
  buttons.forEach((btn) => {
    if (btn.textContent === val) {
      btn.classList.add("active-btn");
      setTimeout(() => btn.classList.remove("active-btn"), 300);
    }
  });
}

/* ---------------- VOICE RECOGNITION ---------------- */
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = new SpeechRecognition();

recognition.continuous = true;
recognition.interimResults = false;
recognition.lang = "en-IN";

/* START */
recognition.start();

/* AUTO RESTART */
recognition.onend = () => recognition.start();

/* AUTO SLEEP */
function resetTimer() {
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    isActive = false;
    console.log("Sleeping...");
  }, 10000);
}

/* ---------------- VOICE RESULT ---------------- */
recognition.onresult = (e) => {
  let speech = e.results[e.results.length - 1][0].transcript.toLowerCase();

  console.log("Heard:", speech);

  /* IGNORE DUPLICATES */
  if (speech === lastSpeech) return;
  lastSpeech = speech;

  /* WAKE WORD */
  if (
    speech.includes("hey") &&
    (speech.includes("calc") ||
      speech.includes("calculator") ||
      speech.includes("calculate"))
  ) {
    isActive = true;
    speak("Yes, tell me");
    resetTimer();
    return;
  }

  if (!isActive) return;
  resetTimer();

  /* COMMANDS */
  if (speech.includes("clear")) {
    input = "";
    display.value = "";
    speak("Cleared");
    return;
  }

  if (speech.includes("delete")) {
    input = input.slice(0, -1);
    display.value = input;
    speak("Deleted");
    return;
  }

  /* CONVERT SPEECH TO EXPRESSION */
  let converted = speech
    .replace(/zero/g, "0")
    .replace(/one/g, "1")
    .replace(/two/g, "2")
    .replace(/three/g, "3")
    .replace(/four/g, "4")
    .replace(/five/g, "5")
    .replace(/six/g, "6")
    .replace(/seven/g, "7")
    .replace(/eight/g, "8")
    .replace(/nine/g, "9")

    .replace(/plus/g, "+")
    .replace(/minus/g, "-")
    .replace(/multiply|into/g, "*")
    .replace(/divide|divided by/g, "/")

    .replace(/equals|equal|=/g, "=")
    .replace(/[^0-9+\-*/%=]/g, "");

  console.log("Converted:", converted);

  /* IF USER SAID "=" */
  if (converted.includes("=")) {
    let expr = converted.replace("=", "");

    let result = calculate(expr);

    display.value = result;

    if (result === "Error") {
      speak("Error");
    } else {
      speak("Answer is " + result);
    }

    /* RESET INPUT */
    input = "";
    return;
  }

  /* OTHERWISE SET INPUT (NO DUPLICATION) */
  input = converted;
  display.value = input;
};

/* ---------------- MANUAL BUTTON ---------------- */
voiceBtn.onclick = () => {
  isActive = true;
  speak("Listening");
  resetTimer();
};
