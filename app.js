const form = document.querySelector("#commandForm");
const input = document.querySelector("#commandInput");
const messages = document.querySelector("#messages");
const assistantText = document.querySelector("#assistantText");
const eyebrow = document.querySelector("#eyebrow");
const voiceButtons = [
  document.querySelector("#voiceButton"),
  document.querySelector("#listenButton"),
];

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.intermediate = false;
  recognition.lang = "en-US";

  recognition.onstart = () => setListening(true);
  recognition.onend = () => setListening(false);
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    input.value = transcript;
    submitCommand(transcript);
  };
  recognition.onerror = (event) => {
    setListening(false);
    respond("Voice input is unavailable. Try typing instead.", "MIC OFFLINE");
  };
} else {
  voiceButtons.forEach((button) => {
    button.title = "Voice recognition is not supported by this browser";
  });
}

function setListening(listening) {
  document.body.classList.toggle("listening", listening);
  eyebrow.textContent = listening ? "LISTENING" : "AWAITING COMMAND";
}

function addMessage(text, role) {
  const message = document.createElement("div");
  message.className = `message ${role}`;

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = role === "user" ? "YOU" : "JARVIS";

  const content = document.createElement("span");
  content.textContent = text;

  if (role === "user") {
    message.append(content, label);
  } else {
    message.append(label, content);
  }

  messages.append(message);
  messages.scrollTop = messages.scrollHeight;
}

function respond(text, status = "COMMAND EXECUTED") {
  addMessage(text, "assistant");
  assistantText.textContent = text;
  eyebrow.textContent = status;
}

function getTime() {
  return new Intl.DateTimeFormat([], {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

function getReply(command) {
  const text = command.toLowerCase();

  if (/^(hi|hey|hello)\b/.test(text)) {
    return "Hello. All systems are operational.";
  }
  if (text.includes("time")) {
    return `The current time is ${getTime()}.`;
  }
  if (text.includes("date") || text.includes("day")) {
    return `Today is ${new Intl.DateTimeFormat([], {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(new Date())}.`;
  }
  if (text.includes("weather")) {
    return "I do not have a live weather feed yet. Connect a weather API to enable forecasts.";
  }
  if (text.includes("who are you") || text.includes("your name")) {
    return "I am JARVIS, your personal command interface.";
  }
  if (text.includes("status") || text.includes("systems")) {
    return "Core systems nominal. Interface, network, and local response modules are online.";
  }
  if (text.includes("open") && text.includes("github")) {
    window.open("https://github.com", "_blank", "noopener");
    return "Opening GitHub.";
  }
  if (text.includes("open google")) {
    window.open("https://google.com", "_blank", "noopener");
    return "Opening Google.";
  }
  if (text.includes("search")) {
    const query = text.replace(/^.*?search(?: for)?\s*/, "").trim();
    if (query) {
      window.open(
        `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        "_blank",
        "noopener",
      );
      return `Searching for ${query}.`;
    }
  }
  if (text.includes("thank")) {
    return "You are welcome.";
  }
  if (text.includes("joke")) {
    return "I would tell you a UDP joke, but you might not get it.";
  }

  return "I understand the command, but this module is ready for your next integration.";
}

function submitCommand(command) {
  const cleaned = command.trim();
  if (!cleaned) return;

  addMessage(cleaned, "user");
  input.value = "";
  eyebrow.textContent = "PROCESSING";
  assistantText.textContent = "Processing...";

  window.setTimeout(() => {
    respond(getReply(cleaned));
  }, 420);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitCommand(input.value);
});

voiceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!recognition) {
      respond("Voice recognition is not supported in this browser.", "MIC OFFLINE");
      return;
    }

    try {
      recognition.start();
    } catch {
      setListening(true);
    }
  });
});
