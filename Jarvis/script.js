const micBtn = document.getElementById("micBtn");
const orb = document.getElementById("orb");
const statusEl = document.getElementById("status");
const heardEl = document.getElementById("heard");
const themeBtn = document.getElementById("themeBtn");
let listening = false;
function speak(text) {
  const voice = new SpeechSynthesisUtterance(text);
  speechSynthesis.speak(voice);
}
const jokes = [
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  "I would tell you a UDP joke, but you might not get it.",
  "There are 10 types of people: those who know binary and those who don't."
];
function runCommand(text) {
  text = text.toLowerCase();
  heardEl.textContent = '"' + text + '"';
  if (text.includes("who am i")) {
    document.getElementById("about").scrollIntoView();
    speak("You are Hassaan Kashif, an AI security engineer at Sahl, and a first semester computer science student at PUCIT.");
  } else if (text.includes("dark")) {
    document.body.classList.remove("light");
    speak("Dark mode on");
  } else if (text.includes("light") || text.includes("white")) {
    document.body.classList.add("light");
    speak("Background changed to white");
  } else if (text.includes("projects")) {
    document.getElementById("projects").scrollIntoView();
    speak("Showing projects");
  } else if (text.includes("about")) {
    document.getElementById("about").scrollIntoView();
    speak("Showing about");
  } else if (text.includes("contact")) {
    document.getElementById("contact").scrollIntoView();
    speak("Showing contact");
  } else if (text.includes("home")) {
    document.getElementById("home").scrollIntoView();
    speak("Going home");
  } else if (text.includes("time")) {
    speak("The time is " + new Date().toLocaleTimeString());
  } else if (text.includes("scroll down")) {
    window.scrollBy(0, 400);
  } else if (text.includes("scroll up")) {
    window.scrollBy(0, -400);
  } else if (text.includes("red")) {
    setColor("#ff4d4d", "Color changed to red");
  } else if (text.includes("green")) {
    setColor("#2eff7b", "Color changed to green");
  } else if (text.includes("blue")) {
    setColor("#4d8dff", "Color changed to blue");
  } else if (text.includes("joke")) {
    speak(jokes[Math.floor(Math.random() * jokes.length)]);
  } else if (text.includes("hello")) {
    speak("Hello sir, Jarvis at your service");
  } else {
    speak("Sorry, I did not understand");
  }
}
function setColor(color, message) {
  document.documentElement.style.setProperty("--accent", color);
  speak(message);
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SR ? new SR() : null;
if (recognition) {
  recognition.continuous = true;
  recognition.lang = "en-US";
  recognition.onresult = function (event) {
    const last = event.results[event.results.length - 1];
    runCommand(last[0].transcript);
  };
  recognition.onend = function () {
    if (listening) recognition.start();
  };
} else {
  statusEl.textContent = "Use Google Chrome or Edge for voice support";
}
let stream;
let lastClap = 0;
const CLAP_LEVEL = 90;
async function startClapDetection() {
  stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
  });
  const audioCtx = new AudioContext();
  const analyser = audioCtx.createAnalyser();
  audioCtx.createMediaStreamSource(stream).connect(analyser);
  const data = new Uint8Array(analyser.fftSize);
  function check() {
    if (!listening) return;
    analyser.getByteTimeDomainData(data);
    let peak = 0;
    for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
    if (peak > CLAP_LEVEL && !speechSynthesis.speaking) {
      const now = Date.now();
      if (now - lastClap > 150) {
        if (now - lastClap < 1000) {
          speak("Hello sir, Jarvis at your service");
          lastClap = 0;
        } else {
          lastClap = now;
        }
      }
    }
    requestAnimationFrame(check);
  }
  check();
}
micBtn.onclick = function () {
  if (!listening) {
    listening = true;
    if (recognition) recognition.start();
    startClapDetection();
    micBtn.textContent = "STOP LISTENING";
    statusEl.textContent = "Status: Listening...";
    orb.classList.add("listening");
  } else {
    listening = false;
    if (recognition) recognition.stop();
    if (stream) stream.getTracks().forEach(t => t.stop());
    micBtn.textContent = "START LISTENING";
    statusEl.textContent = "Status: Standing by";
    orb.classList.remove("listening");
  }
};
themeBtn.onclick = function () {
  document.body.classList.toggle("light");
};
