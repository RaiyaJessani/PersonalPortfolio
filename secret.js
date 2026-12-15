// Easter egg: typing ↑↑↓↓←→←→RJ opens a terminal version of the portfolio.
const SECRET_CODE = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "r", "j",
];

console.log(
  "%c👾 Psst. Old-school gamers know the code.%c\n↑ ↑ ↓ ↓ ← → ← → R J",
  "color:#6c3ef4;font:600 14px 'JetBrains Mono',monospace",
  "color:#6c3ef4;font:700 18px 'JetBrains Mono',monospace;letter-spacing:4px"
);

(function injectSecretStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .secret-hint{opacity:.25;letter-spacing:.2em;user-select:all}
    .secret-hint:hover{opacity:.7}
    body.secret-glitch{animation:secret-glitch .45s steps(2) 1}
    @keyframes secret-glitch{
      0%{filter:none;transform:none}
      25%{filter:hue-rotate(90deg) contrast(1.6);transform:translate(-3px,1px)}
      50%{filter:invert(1);transform:translate(3px,-1px)}
      75%{filter:hue-rotate(-90deg) saturate(3);transform:translate(-2px,0)}
      100%{filter:none;transform:none}}
    .term{position:fixed;inset:0;z-index:9999;background:#07040d;color:#e6d9ff;
      font:14px/1.55 'JetBrains Mono',monospace;display:flex;flex-direction:column;
      opacity:0;transition:opacity .25s}
    .term.show{opacity:1}
    .term::after{content:"";position:absolute;inset:0;pointer-events:none;
      background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)}
    .term-bar{display:flex;align-items:center;gap:8px;padding:10px 16px;border-bottom:1px solid #2d1b4d;color:#9a85c4;font-size:12px}
    .term-dot{width:11px;height:11px;border-radius:50%;background:#2d1b4d;border:0;padding:0;cursor:pointer}
    .term-dot.close{background:#ff5f57}
    .term-title{flex:1;text-align:center}
    .term-body{flex:1;overflow-y:auto;padding:18px 22px}
    .term-line{white-space:pre-wrap;word-break:break-word}
    .term-p{color:#b388ff}
    .term-accent{color:#ff79c6;font-weight:700;text-shadow:0 0 8px rgba(255,121,198,.6)}
    .term-h{color:#b388ff;font-weight:700}
    .term-m{color:#9a85c4}
    .term-ok{color:#7ee787}
    .term-err{color:#ff7b72}
    .term a{color:#d1b8ff}
    .term-line:empty::before{content:"\\00a0"}
    .term-vim-tilde{color:#4b3a6b}
    .term-vim-status{background:#2d1b4d;color:#d1b8ff;padding:0 6px}
    .term-btn{background:transparent;border:1px solid #b388ff;color:#b388ff;font:inherit;padding:4px 12px;cursor:pointer;margin:2px 0}
    .term-btn:hover{background:#b388ff;color:#07040d}
    .term-input-row{display:flex;gap:8px}
    .term-input{flex:1;background:transparent;border:0;outline:0;color:#e6d9ff;font:inherit;caret-color:#b388ff;padding:0}
  `;
  document.head.append(style);
})();

const txt = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
const all = (sel) => [...document.querySelectorAll(sel)];
const escapeHtml = (t) => t.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

// Fake filesystem: file name -> command that shows it.
const FILES = {
  "about.txt": "about",
  "contact.vcf": "contact",
  "resume.pdf": "resume",
};

// Shows what a file command can open, so the fake filesystem is discoverable.
const hintLine = (cmd) => [`try: ${Object.keys(FILES).map((f) => `${cmd} ${f}`).join("   ")}`, "term-m"];

// Each command returns lines: strings, or [text, className] pairs.
const TERMINAL_COMMANDS = {
  help: {
    about: "list commands",
    run: () => [
      ["Available commands:", "term-h"],
      "  " + Object.entries(TERMINAL_COMMANDS)
        .filter(([name, c]) => c.about && name !== "more")
        .map(([name]) => name)
        .concat("more")
        .join("  "),
      "",
      ["Type 'more' to see more commands.", "term-m"],
      ["Tip: ↑/↓ for history, Tab to autocomplete, Esc to leave.", "term-m"],
    ],
  },
  more: {
    about: "see more commands",
    // "more more", "more all", "more *", "more -a" … reveal the hidden ones too.
    run: (args) => {
      const names = (flag) => "  " + Object.entries(TERMINAL_COMMANDS).filter(([, c]) => c[flag]).map(([n]) => n).join("  ");
      if (!args.length) {
        return [
          ["More commands:", "term-h"],
          names("extra"),
          "",
          ["Some commands are still hidden. Keep exploring 👀", "term-m"],
        ];
      }
      return [
        ["More commands:", "term-h"],
        names("extra"),
        "",
        ["Hidden commands (you found them 🕶️):", "term-h"],
        names("hidden"),
      ];
    },
  },
  whoami: {
    about: "who are you?",
    run: () => [
      ["🐒 A wise old baboon drops down from the tree, cackling. Hee hee hee!", "term-m"],
      "Asante sana, squash banana!",
      "Whoami? Whoami?! Ha! The question is: who are you?",
      "",
      ["*bonk* 🪵", "term-err"],
      "",
      {
        button: "Ow! What was that for?",
        then: [
          "",
          "Doesn't matter! It's in the past!",
          "",
          "Oh yes, the past can hurt. But the way I see it, you can either run from it or learn from it. 🐒",
          "",
          "Everybody is somebody. Even a nobody.",
          "Remember who you are.",
        ],
      },
    ],
  },
  about: {
    about: "life outside the terminal",
    run: () => [
      ["When I'm not hunting vulnerabilities, you'll find me…", "term-accent"],
      "  Playing soccer; keep-ups are my warm-up, and the field is where I reset ⚽",
      "  Out for a run, clearing my head one kilometre at a time 🏃‍♀️",
      "  Café-hopping in search of the perfect latte ☕",
      "  Yapping for hours with my besties 💬",
      "  Locked in at the library with a big to-do list 📚",
    ],
  },
  contact: {
    about: "get in touch",
    run: () => [
      { html: `  email     <a href="mailto:rijessan@uwaterloo.ca">rijessan@uwaterloo.ca</a>` },
      { html: `  linkedin  <a href="https://linkedin.com/in/raiya-jessani" target="_blank" rel="noopener">linkedin.com/in/raiya-jessani</a>` },
      { html: `  github    <a href="https://github.com/RaiyaJessani" target="_blank" rel="noopener">github.com/RaiyaJessani</a>` },
    ],
  },
  resume: {
    about: "open my CV",
    run: () => {
      window.open("assets/Raiya_Jessani_Resume.pdf", "_blank", "noopener");
      return [["Opening Raiya_Jessani_Resume.pdf…", "term-ok"]];
    },
  },
  ls: {
    extra: true,
    run: () => [Object.keys(FILES).join("  ")],
  },
  cd: {
    extra: true,
    run: ([target]) => {
      if (!target) return [["/home/raiya/portfolio", "term-m"], hintLine("cd")];
      if (target === "~" || target === "/" || target === "..") return [["/home/raiya/portfolio", "term-m"]];
      const cmd = FILES[target] || FILES[target + "/"];
      return cmd ? TERMINAL_COMMANDS[cmd].run([]) : [[`cd: no such directory: ${target}`, "term-err"], hintLine("cd")];
    },
  },
  cat: {
    extra: true,
    run: ([file]) => {
      if (!file) return [hintLine("cat")];
      const cmd = FILES[file] || FILES[file + "/"];
      return cmd ? TERMINAL_COMMANDS[cmd].run([]) : [[`cat: ${file}: No such file`, "term-err"], hintLine("cat")];
    },
  },
  grep: {
    extra: true,
    run: (args) => {
      const term = args.join(" ").toLowerCase();
      if (!term) return [["usage: grep <word>   (e.g. grep aws)", "term-m"]];
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const wholeWord = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "iu");
      // Searches the real page sections, so results stay in sync with the site.
      const sources = {
        experience: () =>
          all("#experience .tl-item").flatMap((item) => [
            `${txt(item.querySelector(".tl-role"))} · ${txt(item.querySelector(".tl-company"))}`,
            ...[...item.querySelectorAll(".tl-bullets li")].map(txt),
          ]),
        skills: () =>
          all("#skills .skill-group-label").map(
            (label) => `${txt(label)}: ${[...label.parentElement.querySelectorAll(".chip")].map(txt).join(", ")}`
          ),
        certs: () => all("#certs .cert-card").map((c) => `${txt(c.querySelector(".cert-name"))} · ${txt(c.querySelector(".cert-detail"))}`),
        work: () =>
          all("#projects .project-card").flatMap((card) => [
            `${txt(card.querySelector(".project-name"))} · ${[...card.querySelectorAll(".tech-tag")].map(txt).join(", ")}`,
            txt(card.querySelector(".project-desc")),
          ]),
      };
      const hits = Object.entries(sources).flatMap(([name, lines]) =>
        lines()
          .filter((l) => wholeWord.test(l))
          .map((l) => [`${name}: `, l])
      ).map(([label, l]) => ({ html: `<span class="term-accent">${label}</span>${escapeHtml(l)}` }));
      return hits.length ? hits : [[`no matches for "${term}"`, "term-m"]];
    },
  },
  uname: { extra: true, run: () => ['RaiyaOS 5.0 "Caffeinated"'] },
  history: {
    extra: true,
    run: (args, ctx) => ctx.history.map((h, n) => `  ${String(n + 1).padStart(3)}  ${h}`),
  },
  top: {
    extra: true,
    run: () => [
      ["  PID  PROCESS              CPU   MEM", "term-h"],
      "  101  learning.exe         99%   64%",
      "  202  aws-console          72%   40%",
      "  303  threat-hunting       58%   33%",
      "  404  coffee               87%   12%",
      "  505  soccer               15%    5%",
      "  606  sleep                 2%    1%",
      "",
      ["⚠ Memory usage: 155%. Brain is running on vibes.", "term-err"],
    ],
  },
  ping: {
    extra: true,
    run: ([host = "raiya"]) => [
      `PING ${host}: 56 data bytes`,
      ["Request timeout for icmp_seq 0", "term-err"],
      ["Request timeout: Raiya is in a meeting. Again. 🗓️", "term-err"],
      ["--- 1 packet transmitted, 0 received ---", "term-m"],
      "Sorry, she can't come hang out tonight. Why? She's on call. 📟",
    ],
  },
  ssh: {
    extra: true,
    run: ([target = "raiya"]) => [
      `Connecting to ${target}…`,
      ["Connected to raiya ✓", "term-ok"],
      "Last login: 3:07am from bed.",
      ["47 unread Slack notifications.", "term-m"],
      ["128 open browser tabs (all \"important\").", "term-m"],
      ["12 half-finished side projects.", "term-m"],
      ["1 cold coffee, abandoned at 9:14am. ☕", "term-m"],
      ["0 hours of sleep scheduled. Uptime: 19h 42m.", "term-m"],
      ["Disk usage: 92% locked in, 8% song lyrics stuck on repeat.", "term-m"],
    ],
  },
  nmap: {
    extra: true,
    run: ([host = "raiya"]) => [
      ["WARNING: You are scanning a security engineer. She has been notified. 👀", "term-err"],
      ["(she thinks it's adorable)", "term-m"],
      "",
      `Starting Nmap scan on ${host}…`,
      ["PORT      STATE     SERVICE", "term-h"],
      "22/tcp    open      curiosity",
      "80/tcp    open      snacks",
      "443/tcp   open      aws-brain",
      "3000/tcp  filtered  patience-for-jira",
      "8080/tcp  closed    sleep",
      "",
      "OS detection: 98% composed, 2% on fire 🔥",
      ["Vulnerabilities found: 0. Known weakness: dessert. 🍰", "term-ok"],
    ],
  },
  git: {
    extra: true,
    run: ([sub]) => {
      if (sub !== "log") return [["usage: git log", "term-m"]];
      return all("#experience .tl-item").flatMap((item, n) => [
        [`commit ${(0xa1b2c3 + n * 0x1f3d).toString(16)}${n === 0 ? " (HEAD -> main)" : ""}`, "term-p"],
        ["Date:   " + txt(item.querySelector(".tl-date")), "term-m"],
        `    ${txt(item.querySelector(".tl-role"))} @ ${txt(item.querySelector(".tl-company")).split("·")[0].trim()}`,
        "",
      ]);
    },
  },
  date: {
    hidden: true,
    run: () => {
      const days = Math.ceil((new Date("2027-12-20T00:00:00") - new Date()) / 864e5);
      return [new Date().toString(), [`Graduating in ${days} days 🎓`, "term-ok"]];
    },
  },
  hack: {
    hidden: true,
    run: (args, ctx) => {
      const steps = ["Bypassing firewall…", "Decrypting mainframe…", "Downloading the internet…"].map((t) => t.padEnd(26));
      ctx.busy(true);
      let s = 0, pct = 0, line = ctx.print("");
      const timer = setInterval(() => {
        pct = Math.min(100, pct + 4 + Math.floor(Math.random() * 12));
        const filled = Math.round(pct / 10);
        line.textContent = `${steps[s]} [${"█".repeat(filled)}${"░".repeat(10 - filled)}] ${pct}%`;
        ctx.scroll();
        if (pct < 100) return;
        s++, pct = 0;
        if (s < steps.length) return (line = ctx.print(""));
        clearInterval(timer);
        setTimeout(() => {
          ctx.print(["ACCESS GRANTED", "term-ok"]);
          ctx.scroll();
        }, 500);
        setTimeout(() => {
          ctx.print(["…just kidding. Ethical hackers ask first. 😇", "term-m"]);
          ctx.busy(false);
          ctx.scroll();
        }, 1000);
      }, 70);
      return [];
    },
  },
  coffee: {
    hidden: true,
    run: () => [["☕ Brewing…", "term-m"], ["Done. Productivity +200%. Sleep −400%.", "term-ok"]],
  },
  vim: {
    hidden: true,
    run: (args, ctx) => {
      ctx.setMode("vim");
      return [
        ...Array(8).fill(["~", "term-vim-tilde"]),
        { html: '<span class="term-vim-status">"untitled" [New File]</span>' },
        ["You are now in vim. Good luck getting out. 🙃", "term-err"],
      ];
    },
  },
  ":q": { run: () => "exit" },
  sudo: {
    extra: true,
    run: (args, ctx) =>
      args.join(" ") === "hire-raiya"
        ? (ctx.askPassword("[sudo] password for recruiter:", (password) =>
            password.toLowerCase().replace(/\s+/g, "") === "kaidensayshi"
            ? [["I am the nicest sister ever! 💜", "term-ok"]]
            : [
            ["Access granted. Wow, great password. Very secure. 10/10.", "term-ok"],
            "",
            ["YES YOU SHOULD! Top 3 reasons:", "term-h"],
            '  1. Writes commit messages longer than "fix stuff."',
            "  2. She closes her browser tabs. Eventually. Some of them.",
            "  3. Laughs at your jokes during code review. Even the bad ones.",
            "",
            ["ERROR: offer_letter.pdf not found. Please supply one via 'contact' 💜", "term-err"],
          ]), [])
        : [["raiya is not in the sudoers file. This incident will be reported.", "term-err"], ["(hint: sudo hire-raiya)", "term-m"]],
  },
  rm: {
    extra: true,
    run: (args) =>
      args.some((a) => /^-(-?force|f|rf|fr)$/i.test(a))
        ? [["rm: forcing deletion of /home/raiya/portfolio…", "term-err"], { action: meltdown }]
        : [["Permission denied: this site is indestructible! 💪", "term-err"]],
  },
  clear: { about: "clear the screen", run: () => "clear" },
  exit: { about: "back to the normal site", run: () => "exit" },
};

// rm -force: the page "melts down", then the tab closes after 5 seconds.
function meltdown() {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes melt-shake{0%,100%{transform:translate(0,0) rotate(0)}20%{transform:translate(-8px,4px) rotate(-1deg)}
      40%{transform:translate(9px,-6px) rotate(1.5deg)}60%{transform:translate(-6px,-3px) rotate(-2deg)}80%{transform:translate(7px,5px) rotate(1deg)}}
    @keyframes melt-colors{0%{filter:hue-rotate(0) invert(0)}50%{filter:hue-rotate(180deg) invert(1) saturate(4)}100%{filter:hue-rotate(360deg) invert(0)}}
    .melting{animation:melt-shake .12s infinite, melt-colors .6s infinite;overflow:hidden!important}
    .melt-msg{position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;flex-direction:column;
      font:700 28px 'JetBrains Mono',monospace;color:#ff7b72;text-shadow:0 0 12px #ff7b72;pointer-events:none;text-align:center}
    .melt-dead{position:fixed;inset:0;z-index:10002;background:#000;color:#9a85c4;display:flex;align-items:center;
      justify-content:center;flex-direction:column;gap:12px;font:14px 'JetBrains Mono',monospace;text-align:center}`;
  document.head.append(style);
  document.body.classList.add("melting");
  const msg = document.createElement("div");
  msg.className = "melt-msg";
  document.body.append(msg);
  let left = 5;
  const tick = () => {
    msg.innerHTML = `⚠ SYSTEM MELTDOWN ⚠<br><span style="font-size:16px">closing tab in ${left}…</span>`;
    if (left-- > 0) return setTimeout(tick, 1000);
    window.close();
    // Browsers only let a page close tabs it opened itself, so fall back to a "dead" screen.
    setTimeout(() => {
      document.body.classList.remove("melting");
      msg.remove();
      const dead = document.createElement("div");
      dead.className = "melt-dead";
      dead.innerHTML = `<div style="font-size:48px">💀</div><div>The portfolio has been deleted.</div>
        <div style="opacity:.6">(Just kidding. It's indestructible.)</div>
        <button style="margin-top:12px;background:none;border:1px solid #9a85c4;color:#9a85c4;padding:8px 16px;font:inherit;cursor:pointer">Restore from backup</button>`;
      dead.querySelector("button").onclick = () => location.reload();
      document.body.append(dead);
    }, 200);
  };
  tick();
}

function openTerminal() {
  if (document.querySelector(".term")) return;
  document.body.classList.remove("secret-glitch");
  void document.body.offsetWidth; // restart the glitch animation
  document.body.classList.add("secret-glitch");

  const term = document.createElement("div");
  term.className = "term";
  term.setAttribute("role", "dialog");
  term.setAttribute("aria-label", "Terminal version of the portfolio");
  term.innerHTML = `
    <div class="term-bar">
      <button class="term-dot close" aria-label="Close terminal"></button>
      <span class="term-dot"></span><span class="term-dot"></span>
      <span class="term-title">raiya@portfolio: ~</span>
    </div>
    <div class="term-body">
      <div class="term-out"></div>
      <label class="term-input-row"><span class="term-p term-prompt">raiya@portfolio:~$</span>
        <input class="term-input" autocomplete="off" spellcheck="false" aria-label="Command" />
      </label>
    </div>`;
  document.body.append(term);
  const body = term.querySelector(".term-body");
  const out = term.querySelector(".term-out");
  const input = term.querySelector(".term-input");
  const history = [];
  let historyIndex = 0;
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  function print(line) {
    const div = document.createElement("div");
    div.className = "term-line";
    if (Array.isArray(line)) {
      div.textContent = line[0];
      div.classList.add(line[1]);
    } else if (line && line.html) {
      div.innerHTML = line.html;
    } else if (line && line.button) {
      const btn = document.createElement("button");
      btn.className = "term-btn";
      btn.textContent = line.button;
      btn.addEventListener("click", () => {
        // The clicked reply becomes part of the conversation, then the scene continues.
        div.textContent = line.button;
        div.classList.add("term-p");
        let next = div;
        line.then.forEach((l) => {
          const printed = print(l);
          if (printed) next.after(printed), (next = printed);
        });
        body.scrollTop = body.scrollHeight;
        input.focus();
      }, { once: true });
      div.append(btn);
    } else if (line && line.action) {
      setTimeout(line.action, 900);
      return null;
    } else {
      div.textContent = line;
    }
    out.append(div);
    return div;
  }

  function close() {
    term.classList.remove("show");
    document.body.style.overflow = prevOverflow;
    setTimeout(() => term.remove(), 250);
  }

  let mode = null;
  let busy = false;
  const VIM_ERRORS = [
    "E492: Not an editor command",
    "E37: No write since last change (add ! to override)",
    "-- INSERT --  (you are now typing into the void)",
    "E21: Cannot make changes, 'modifiable' is off",
    "Type  :qa!  and press <Enter> to abandon all changes and exit Vim",
    "E348: No string under cursor. Also no hope.",
  ];
  let vimTries = 0;

  const promptEl = term.querySelector(".term-prompt");

  // Swap the prompt for a hidden password field until the visitor presses Enter.
  function askPassword(label, onDone) {
    mode = { password: true, label, onDone };
    promptEl.textContent = label;
    input.type = "password";
  }

  function setVim(on) {
    mode = on ? "vim" : null;
    vimTries = 0;
    promptEl.textContent = on ? ":" : "raiya@portfolio:~$";
    promptEl.classList.toggle("term-vim-status", on);
  }

  function run(raw) {
    if (busy) return;
    if (mode && mode.password) {
      const { label, onDone } = mode;
      mode = null;
      promptEl.textContent = "raiya@portfolio:~$";
      input.type = "text";
      print([`${label} ${"*".repeat(raw.length)}`, "term-p"]);
      if (!raw) print(["sudo: a password is required", "term-err"]);
      else onDone(raw).forEach(print);
      body.scrollTop = body.scrollHeight;
      return;
    }
    if (mode === "vim") {
      print([`:${raw.replace(/^:/, "")}`, "term-m"]);
      if (/^:?(q!?|wq!?|x|qa!?|ZZ)$/i.test(raw.trim())) {
        setVim(false);
        print(["You escaped vim! Achievement unlocked 🏆", "term-ok"]);
      } else {
        print([VIM_ERRORS[vimTries++ % VIM_ERRORS.length], "term-err"]);
        if (vimTries === 5) print(["(psst: try :q)", "term-m"]);
      }
      body.scrollTop = body.scrollHeight;
      return;
    }
    print([`raiya@portfolio:~$ ${raw}`, "term-p"]);
    const [name, ...args] = raw.trim().split(/\s+/);
    if (!name) return;
    const cmd = TERMINAL_COMMANDS[name.toLowerCase()];
    if (!cmd) {
      print([`command not found: ${name}. Type 'help' for a list.`, "term-err"]);
      return;
    }
    const result = cmd.run(args, {
      history,
      print,
      scroll: () => (body.scrollTop = body.scrollHeight),
      setMode: (m) => setVim(m === "vim"),
      askPassword,
      busy: (b) => (busy = b),
    });
    if (result === "clear") out.innerHTML = "";
    else if (result === "exit") close();
    else result.forEach(print);
    body.scrollTop = body.scrollHeight;
  }

  // Boot sequence, typed out line by line.
  const boot = [
    ["[ OK ] Access code accepted", "term-ok"],
    ["[ OK ] Mounting /home/raiya", "term-ok"],
    ["[ OK ] Loading snacks, playlists and side quests", "term-ok"],
    "",
    ["Welcome to RaiyaOS. You found the secret. 🕶️", "term-h"],
    ["Type 'help' to get started.", "term-m"],
    "",
  ];
  boot.forEach((line, n) => setTimeout(() => print(line), 180 * n));

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const value = input.value;
      if (value.trim() && !(mode && mode.password)) history.push(value);
      historyIndex = history.length;
      input.value = "";
      run(value);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex] || "";
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      // "cat ab" / "cd ab" complete file names; otherwise complete the command name.
      const fileArg = input.value.match(/^(\s*(?:cat|cd)\s+)(\S*)$/i);
      const [prefix, partial] = fileArg ? [fileArg[1], fileArg[2]] : ["", input.value.trim()];
      const options = fileArg ? Object.keys(FILES) : Object.keys(TERMINAL_COMMANDS);
      const matches = options.filter((o) => o.startsWith(partial));
      if (matches.length === 1) input.value = prefix + matches[0];
      else if (matches.length > 1) print(["  " + matches.join("  "), "term-m"]);
    } else if (e.key === "Escape") {
      if (mode === "vim") print(["(Esc does nothing here. This is vim.)", "term-m"]);
      else close();
    }
  });
  term.querySelector(".close").addEventListener("click", () => {
    if (mode === "vim") {
      print(["Nice try. You cannot click your way out of vim. (try :q)", "term-err"]);
      body.scrollTop = body.scrollHeight;
      input.focus();
      return;
    }
    close();
  });
  term.addEventListener("click", (e) => {
    // Don't steal focus while someone is highlighting text to copy.
    if (window.getSelection().toString()) return;
    if (!e.target.closest("a, button")) input.focus();
  });

  setTimeout(() => {
    term.classList.add("show");
    input.focus();
  }, 20);
}

let secretProgress = 0;
document.addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea, [contenteditable]")) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === SECRET_CODE[secretProgress]) {
    secretProgress++;
    if (secretProgress === SECRET_CODE.length) {
      secretProgress = 0;
      openTerminal();
    }
  } else {
    secretProgress = key === SECRET_CODE[0] ? 1 : 0;
  }
});
