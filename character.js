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

  // Collect the visible text nodes in document order.
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) =>
      n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  // Swap each text node for: [typed][caret slot][rest (invisible)].
  const parts = nodes.map((node) => {
    // Only type the visible part; surrounding whitespace stays as plain text.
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
  });

  const caret = document.createElement("span");
  caret.className = "tw-caret";
  caret.setAttribute("aria-hidden", "true");

  let p = 0;
  let i = 0;

  function tick() {
    const part = parts[p];
    if (!part) {
      // Finished: leave the caret blinking at the end of the last line.
      return;
    }
    if (i === 0) part.typed.after(caret);

    i++;
    part.typed.textContent = part.text.slice(0, i);
    part.rest.textContent = part.text.slice(i);

    if (i >= part.text.length) {
      p++;
      i = 0;
      // Short pause between lines; longer one after big headings.
      const pause = part.text.length > 12 ? 280 : 120;
      setTimeout(tick, pause);
    } else {
      // Slight jitter so it feels like real typing.
      setTimeout(tick, 22 + Math.random() * 30);
    }
  }

  setTimeout(tick, 300);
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
});