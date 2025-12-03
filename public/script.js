const form = document.getElementById("prompt-form");
const promptInput = document.getElementById("prompt");
const outputEl = document.getElementById("output");
const statusPill = document.getElementById("status-pill");
const logList = document.getElementById("log-list");
const submitBtn = document.getElementById("submit-btn");
const demoFill = document.getElementById("demo-fill");
const progressWrap = document.getElementById("progress-wrap");
const timerEl = document.getElementById("timer");

const samplePrompt =
  "Full gut remodel of a 1950s bungalow kitchen: remove existing cabinets, add new shaker cabinets, 2x pantries, island with sink and dishwasher, relocate range with proper ventilation, add 6\" can lights and undercabinet lighting, new 3cm quartz countertops and full-height backsplash, refinish oak floors, upgrade to 200A panel if required. Need timeline and trades, keep one sink functional during work.";

let timerInterval = null;
let timerStart = null;

const log = (message, type = "info") => {
  const li = document.createElement("li");
  li.className = "log-item";

  const tag = document.createElement("span");
  tag.className = "log-tag";
  tag.textContent = type === "error" ? "Error" : type === "success" ? "Done" : "Info";

  const text = document.createElement("p");
  text.className = "log-message";
  text.textContent = message;

  const time = document.createElement("span");
  time.className = "log-time";
  time.textContent = new Date().toLocaleTimeString();

  li.appendChild(tag);
  li.appendChild(text);
  li.appendChild(time);
  logList.prepend(li);
};

const setStatus = (text, tone = "idle") => {
  statusPill.textContent = text;
  statusPill.style.color = tone === "error" ? "var(--danger)" : "var(--accent)";
};

const startTimer = () => {
  timerStart = Date.now();
  timerEl.textContent = "00:00";
  timerInterval = setInterval(() => {
    const elapsedMs = Date.now() - timerStart;
    const totalSeconds = Math.floor(elapsedMs / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    timerEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, 500);
};

const stopTimer = () => {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
  timerEl.textContent = "00:00";
};

const setLoading = (isLoading) => {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "Generating..." : "Generate plan";
  if (isLoading) {
    setStatus("Working...", "info");
  }
  progressWrap.classList.toggle("hidden", !isLoading);
  progressWrap.setAttribute("aria-hidden", (!isLoading).toString());
  if (isLoading) {
    startTimer();
  } else {
    stopTimer();
  }
};

const renderOutput = (content) => {
  outputEl.textContent = content || "No response yet.";
};

const callTaskForge = async (prompt) => {
  setLoading(true);
  log("Submitting request to TaskForge...");
  renderOutput("...");

  try {
    const response = await fetch("/api/taskforge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    if (!response.ok) {
      const errorText = data?.error || "Unexpected error.";
      log(errorText, "error");
      setStatus("Failed", "error");
      renderOutput(JSON.stringify(data, null, 2));
      return;
    }

    log("Plan generated successfully.", "success");
    setStatus("Complete", "success");
    renderOutput(typeof data.output === "string" ? data.output : JSON.stringify(data, null, 2));
  } catch (error) {
    log(error.message || "Network error", "error");
    setStatus("Failed", "error");
    renderOutput(error.message || "Unknown error");
  } finally {
    setLoading(false);
  }
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) {
    log("Please enter a project description before submitting.", "error");
    return;
  }
  callTaskForge(prompt);
});

demoFill.addEventListener("click", () => {
  promptInput.value = samplePrompt;
  promptInput.focus();
  promptInput.setSelectionRange(promptInput.value.length, promptInput.value.length);
  log("Sample prompt loaded.");
});
