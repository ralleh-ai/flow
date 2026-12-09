const params = new URLSearchParams(location.search);
const layout = params.get("version") === "1" ? "1" : "2";
const root = document.documentElement;
root.dataset.version = layout;
root.dataset.theme = params.get("theme") === "light" ? "light" : "dark";

const shortcuts = [
  { icon: "calendar", title: "Check my calendar", detail: "Find a gap today", prompt: "Where do I have 25 minutes free today?" },
  { icon: "note", title: "Summarize notes", detail: "Get the key decisions", prompt: "Summarize the decisions from my last meeting." },
  { icon: "check", title: "Make a checklist", detail: "Turn this reply into tasks", prompt: "Turn your last reply into a checklist." },
  { icon: "calendar", title: "Find the open items", detail: "List what is still undecided", prompt: "What is still undecided from the last meeting?" },
  { icon: "note", title: "Draft a follow-up", detail: "Start an email reply", prompt: "Draft a follow-up email from the client call." },
  { icon: "check", title: "Ask for a decision", detail: "Draft the question for Maya", prompt: "Maya, can we confirm the launch date today?" },
];
const shortcutPanel = document.getElementById("shortcuts");
const callPrep = document.getElementById("callPrep");
const desktopRail = matchMedia("(min-width: 1000px)");
const shortcutToggle = document.getElementById("shortcutToggle");
const shortcutItems = document.getElementById("shortcutItems");
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const pageStatus = document.getElementById("pageStatus");
const message = document.getElementById("message");
const pageSize = 3;
const pageCount = Math.ceil(shortcuts.length / pageSize);
let page = 0;

// The transcript supplies the checklist labels, including their reading order.
const agendaRows = [...document.querySelectorAll(".agenda li:not(.agenda-total)")];
const taskList = document.getElementById("prepTasks");
for (const [index, row] of agendaRows.entries()) {
  const label = document.createElement("label");
  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = index === 0;
  const caption = document.createElement("span");
  caption.textContent = row.lastChild.textContent.trim();
  label.append(check, caption);
  taskList.append(label);
}

function renderShortcuts() {
  const start = page * pageSize;
  shortcutItems.replaceChildren();
  for (const shortcut of shortcuts.slice(start, start + pageSize)) {
    const button = document.createElement("button");
    button.className = "shortcut-item";
    button.type = "button";
    button.innerHTML = '<span class="item-icon"><svg class="icon" aria-hidden="true"><use></use></svg></span><span class="item-text"><strong></strong><small></small></span><svg class="icon" aria-hidden="true"><use href="#right"/></svg>';
    button.querySelector("use").setAttribute("href", "#" + shortcut.icon);
    button.querySelector("strong").textContent = shortcut.title;
    button.querySelector("small").textContent = shortcut.detail ?? shortcut.prompt;
    button.addEventListener("click", () => {
      const draft = message.value;
      const separator = draft && !/\s$/.test(draft) ? " " : "";
      message.value = draft + separator + shortcut.prompt;
      message.setSelectionRange(message.value.length, message.value.length);
      if (layout === "2") showShortcuts(false);
      message.focus();
    });
    shortcutItems.append(button);
  }
  pageStatus.textContent = `${page + 1} / ${pageCount}`;
  previous.disabled = page === 0;
  next.disabled = page === pageCount - 1;
}

function showShortcuts(open) {
  shortcutPanel.hidden = !open;
  root.toggleAttribute("data-shortcuts-open", open);
  shortcutToggle.setAttribute("aria-expanded", String(open));
  syncPrepAccess();
  if (open) shortcutItems.querySelector("button").focus({ preventScroll: true });
  if (!open) {
    page = 0;
    renderShortcuts();
  }
}

function syncPrepAccess() {
  callPrep.inert = layout === "2" && desktopRail.matches && !shortcutPanel.hidden;
}

function closeShortcuts() {
  showShortcuts(false);
  shortcutToggle.focus();
}

function turnPage(change) {
  page += change;
  renderShortcuts();
  shortcutItems.querySelector("button").focus();
}

shortcutToggle.addEventListener("click", () => showShortcuts(shortcutPanel.hidden));
document.getElementById("closeShortcuts").addEventListener("click", closeShortcuts);
previous.addEventListener("click", () => turnPage(-1));
next.addEventListener("click", () => turnPage(1));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && layout === "2" && !shortcutPanel.hidden) closeShortcuts();
});
renderShortcuts();
if (layout === "2") showShortcuts(params.get("shortcuts") === "open");
desktopRail.addEventListener("change", syncPrepAccess);

const prepProgress = document.getElementById("prepProgress");
const prepTasks = [...callPrep.querySelectorAll('input[type="checkbox"]')];
function updatePrepProgress() {
  for (const [index, task] of prepTasks.entries()) {
    agendaRows[index].toggleAttribute("data-done", layout === "2" && task.checked);
  }
  const completed = prepTasks.filter(task => task.checked).length;
  prepProgress.value = `${completed} / ${prepTasks.length} done`;
  const agendaProgress = document.getElementById("agendaProgress");
  if (agendaProgress) agendaProgress.value = `${completed} of ${prepTasks.length} done`;
}
callPrep.addEventListener("change", updatePrepProgress);
updatePrepProgress();

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const micButton = document.getElementById("micButton");
const voiceStatus = document.getElementById("voiceStatus");
const inputStatus = document.getElementById("inputStatus");
const transcript = document.getElementById("transcript");
const meter = document.getElementById("inputMeter");
const send = document.querySelector(".send");
const mesh = document.getElementById("mesh");
const namespace = "http://www.w3.org/2000/svg";
const segments = Array.from({ length: 28 }, () => meter.appendChild(document.createElement("span")));
let micOn = false;
let speaking = false;
let thinking = false;
let frame = 0;
let replyEnd;

const rings = [];
for (let index = 0; index < 17; index++) {
  const path = document.createElementNS(namespace, "path");
  path.style.opacity = String(index < 9 ? .53 : .35);
  mesh.append(path);
  rings.push(path);
}

function drawOrb(time) {
  const tilt = .60;
  rings.forEach((ring, index) => {
    const points = [];
    for (let step = 0; step <= 64; step++) {
      const angle = step * Math.PI / 32;
      const latitude = index < 9 ? (index - 4) * .29 : angle;
      const longitude = index < 9 ? angle : (index - 9) * Math.PI / 8;
      const wave = 4 * Math.sin(3 * longitude + 2 * latitude)
        + 3 * Math.cos(5 * latitude - longitude)
        + (speaking ? 9 * Math.sin(5 * longitude - 4 * latitude + time / 105) : 0);
      const radius = 78 + wave;
      const x = radius * Math.cos(latitude) * Math.cos(longitude);
      const y = radius * Math.sin(latitude);
      const z = radius * Math.cos(latitude) * Math.sin(longitude);
      points.push(`${(140 + x).toFixed(1)} ${(118 + y * Math.cos(tilt) - z * Math.sin(tilt)).toFixed(1)}`);
    }
    ring.setAttribute("d", "M" + points.join("L") + "Z");
  });
}

function drawSignals(time = 0) {
  const instant = reduceMotion.matches ? 0 : time;
  const level = micOn ? 13 + Math.round(5 * Math.sin(instant / 180) + 4 * Math.cos(instant / 130)) : 0;
  segments.forEach((segment, index) => segment.classList.toggle("active", index < level));
  drawOrb(instant);
  frame = !reduceMotion.matches && (speaking || micOn) ? requestAnimationFrame(drawSignals) : 0;
}

function syncVoice() {
  voiceStatus.textContent = speaking ? "Speaking" : thinking ? "Thinking" : micOn ? "Listening" : "Ready";
  inputStatus.textContent = micOn ? "Listening" : "Muted";
  micButton.setAttribute("aria-label", micOn ? "Mute microphone" : "Unmute microphone");
  micButton.title = micButton.getAttribute("aria-label");
  micButton.querySelector("use").setAttribute("href", micOn ? "#mic" : "#muted");
  cancelAnimationFrame(frame);
  drawSignals();
}

function replaySignal() {
  clearTimeout(replyEnd);
  speaking = true;
  syncVoice();
  replyEnd = setTimeout(() => {
    speaking = false;
    syncVoice();
  }, 1600);
}

function addMessage(author, text) {
  const bubble = document.createElement("div");
  bubble.className = author === "You" ? "message user" : "message assistant";
  const byline = document.createElement("div");
  byline.className = "byline";
  byline.textContent = author;
  const paragraph = document.createElement("p");
  if (author !== "You") paragraph.className = "bubble";
  paragraph.textContent = text;
  bubble.append(byline, paragraph);
  transcript.append(bubble);
  transcript.scrollTop = transcript.scrollHeight;
}

micButton.addEventListener("click", () => {
  micOn = !micOn;
  syncVoice();
});
document.getElementById("replay").addEventListener("click", replaySignal);
message.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    message.form.requestSubmit();
  }
});
document.getElementById("composer").addEventListener("submit", event => {
  event.preventDefault();
  const text = message.value.trim();
  if (!text || thinking) return;
  addMessage("You", text);
  message.value = "";
  message.focus();
  thinking = true;
  send.disabled = true;
  syncVoice();
  setTimeout(() => {
    const reply = text.toLowerCase().includes("checklist")
      ? "Here's the checklist: read the last meeting notes, check the open decisions, and write down what you need from the client."
      : "Start with the open decisions. Maya will want the launch date settled first.";
    addMessage("Vector", reply);
    thinking = false;
    send.disabled = false;
    replaySignal();
  }, 420);
});
reduceMotion.addEventListener("change", syncVoice);
syncVoice();
