const characters = [
  { name: "character1", frames: 50 },
  { name: "character2", frames: 1 },
  { name: "character3", frames: 1 },
  { name: "character4", frames: 1 }
];

let currentCharacter;
let isMouseAnimActive = false;

function pickCharacter() {
  const img = document.getElementById("heroImage");
  if (!img) {
    console.warn("heroImage not found in DOM");
    return;
  }

  const hasVisited = localStorage.getItem("hasVisited");

  if (!hasVisited) {
    currentCharacter = characters[0];
    localStorage.setItem("hasVisited", "true");
  } else {
    currentCharacter =
      characters[Math.floor(Math.random() * characters.length)];
  }

  if (currentCharacter.name === "character1") {
    isMouseAnimActive = true;
    const img = document.getElementById("heroImage");
    img.src = `assets/${currentCharacter.name}/ezgif-frame-001.png`;
    setupMouseAnimation(currentCharacter);
  } else {
    isMouseAnimActive = false;
    img.src = `assets/${currentCharacter.name}/ezgif-frame-001.png`;
  }

  // The laptop character "types" the hero text.
  if (currentCharacter.name === "character4") {
    typeHeroText();
  }
}

// Untyped characters stay in the layout but invisible, so nothing shifts while typing.
function typeHeroText() {
  const root = document.querySelector("#hero .hero-left");
  if (!root) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Each direct child (greeting, name, title, tags, buttons) is one group;
  // the text pieces inside a group type at the same time.
  const groups = [...root.children]
    .map((el) => textNodesIn(el).map(splitForTyping))
    .filter((parts) => parts.length);

  const MS_PER_CHAR = 45; // average; each letter varies by ±15 ms
  const PAUSE_BETWEEN_GROUPS = 250;
  let g = 0;
  let i = 0;

  // Put the caret on the empty line first, so letter 1 is typed like the others.
  function startGroup() {
    groups[g].forEach((part) => part.typed.classList.add("tw-caret"));
    setTimeout(frame, PAUSE_BETWEEN_GROUPS);
  }

  // One letter per step, never skipping, so every letter visibly appears.
  function frame() {
    const parts = groups[g];
    i++;
    parts.forEach((part) => {
      part.typed.textContent = part.text.slice(0, i);
      part.rest.textContent = part.text.slice(i);
    });

    const longest = Math.max(...parts.map((part) => part.text.length));
    if (i < longest) {
      setTimeout(frame, MS_PER_CHAR - 15 + Math.random() * 30);
      return;
    }

    // Group done: drop its carets, but keep one blinking after the very end.
    const isLast = g === groups.length - 1;
    root.querySelectorAll(".tw-caret").forEach((c, n, all) => {
      if (!(isLast && n === all.length - 1)) c.classList.remove("tw-caret");
    });
    if (isLast) return;
    g++;
    i = 0;
    setTimeout(startGroup, MS_PER_CHAR);
  }

  setTimeout(startGroup, 200);
}

function textNodesIn(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) =>
      n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  return nodes;
}

// Replace a text node with [typed][rest (invisible)]; surrounding whitespace stays plain.
function splitForTyping(node) {
  const [, lead, text, trail] = node.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
  node.before(lead);
  node.after(trail);
  const typed = document.createElement("span");
  const rest = document.createElement("span");
  rest.className = "tw-rest";
  rest.textContent = text;
  const wrap = document.createElement("span");
  wrap.className = "tw";
  wrap.append(typed, rest);
  node.replaceWith(wrap);
  return { text, typed, rest };
}

function getFrame(character, index) {
  const frameNum = String(index + 1).padStart(3, "0");
  return `assets/${character.name}/ezgif-frame-${frameNum}.png`;
}

// Why this used to be slow: every mousemove pointed <img> at a frame the
// browser had never downloaded (~550 KB PNG each), so each move started a new
// network request + decode, and fast moves cancelled them before they landed.
// Now every frame is preloaded and decoded up front, and the <img> is only
// swapped once per animation frame, to a frame that is already in memory.
function setupMouseAnimation(character) {
  const img = document.getElementById("heroImage");

  // Preload + decode all frames. Keeping the Image objects referenced keeps
  // them in the decoded-image cache, so swapping src is instant.
  const frames = [];
  const loaded = new Array(character.frames).fill(false);
  loaded[0] = true; // frame 1 is already on the <img>
  for (let i = 0; i < character.frames; i++) {
    const frameImg = new Image();
    frameImg.src = getFrame(character, i);
    frameImg
      .decode()
      .then(() => {
        loaded[i] = true;
        scheduleRender(); // a frame we were waiting on may now be ready
      })
      .catch(() => {});
    frames.push(frameImg);
  }

  let targetFrame = 0;
  let shownFrame = 0;
  let rafId = null;

  // Nearest frame to the target that has finished loading.
  function nearestLoaded(index) {
    for (let d = 0; d < character.frames; d++) {
      if (loaded[index - d]) return index - d;
      if (loaded[index + d]) return index + d;
    }
    return shownFrame;
  }

  function render() {
    rafId = null;
    if (!isMouseAnimActive) return;
    const frame = nearestLoaded(targetFrame);
    if (frame !== shownFrame) {
      img.src = frames[frame].src;
      shownFrame = frame;
    }
  }

  function scheduleRender() {
    if (rafId === null) rafId = requestAnimationFrame(render);
  }

  document.addEventListener(
    "mousemove",
    (e) => {
      if (!isMouseAnimActive) return;
      const percent = e.clientX / window.innerWidth;
      targetFrame = Math.min(
        character.frames - 1,
        Math.floor(percent * character.frames)
      );
      scheduleRender();
    },
    { passive: true }
  );
}

window.addEventListener("DOMContentLoaded", async () => {
  await loadSection("hero", "sections/hero.html");
  pickCharacter();
  setupSpeechBubble();
});
// Clicking the character shows a speech bubble with a fun fact.
// Jokes live in jokes.json: [question, punchline] pairs, or plain strings.
let FUN_FACTS = [];

const BUBBLE_CSS = `
.hero-right{position:relative}
.hero-character{cursor:pointer}
.speech-bubble{position:absolute;bottom:calc(100% + 4px);left:50%;width:max-content;max-width:300px;padding:14px 18px;
  background:#fff;color:var(--text);border:2px solid var(--purple);border-radius:16px;
  font-family:'JetBrains Mono',monospace;font-size:14px;line-height:1.5;
  box-shadow:0 6px 20px rgba(0,0,0,.08);pointer-events:none;
  opacity:0;transform:translate(-50%,8px) scale(.95);transition:opacity .2s,transform .2s}
.speech-bubble.show{opacity:1;transform:translate(-50%,0) scale(1)}
.speech-bubble::after{content:"";position:absolute;bottom:-9px;left:50%;width:14px;height:14px;
  background:#fff;border-right:2px solid var(--purple);border-bottom:2px solid var(--purple);
  transform:translateX(-50%) rotate(45deg)}
`;

async function setupSpeechBubble() {
  FUN_FACTS = await (await fetch("jokes.json")).json();
  const img = document.getElementById("heroImage");
  if (!img) return;

  const style = document.createElement("style");
  style.textContent = BUBBLE_CSS;
  document.head.append(style);

  const bubble = document.createElement("div");
  bubble.className = "speech-bubble";
  bubble.setAttribute("role", "status");
  img.after(bubble);

  img.setAttribute("tabindex", "0");
  img.title = "Click me!";

  let next = Math.floor(Math.random() * FUN_FACTS.length);
  let hideTimer;

  let pendingReveal = null;
  let moveStart = null;

  // The punchline waits until the mouse moves a little after the click.
  document.addEventListener("mousemove", (e) => {
    if (!pendingReveal) return;
    if (!moveStart) moveStart = [e.clientX, e.clientY];
    if (Math.hypot(e.clientX - moveStart[0], e.clientY - moveStart[1]) > 15) pendingReveal();
  });

  function speak(e) {
    const fact = FUN_FACTS[next];
    next = (next + 1) % FUN_FACTS.length;
    clearTimeout(hideTimer);
    bubble.classList.add("show");
    pendingReveal = null;

    if (Array.isArray(fact)) {
      const [question, punchline] = fact;
      bubble.textContent = question;
      moveStart = e && e.clientX !== undefined ? [e.clientX, e.clientY] : null;
      const reveal = () => {
        if (pendingReveal !== reveal) return;
        pendingReveal = null;
        bubble.innerHTML = "";
        const q = document.createElement("div");
        q.textContent = question;
        const a = document.createElement("strong");
        a.textContent = punchline;
        a.style.cssText = "display:block;margin-top:6px;color:var(--purple)";
        bubble.append(q, a);
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => bubble.classList.remove("show"), 4000);
      };
      pendingReveal = reveal;
      // Fallback for keyboard and touch users, who don't move a mouse.
      hideTimer = setTimeout(reveal, 5000);
    } else {
      bubble.textContent = fact;
      hideTimer = setTimeout(() => bubble.classList.remove("show"), 3500);
    }
  }

  img.addEventListener("click", (e) => speak(e));
  img.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      speak();
    }
  });
}
