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