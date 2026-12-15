// Switches between light and hacker purple and remembers the choice.
const THEMES = [
  { name: "light", icon: "ti-sun", label: "Light theme" },
  { name: "hacker", icon: "ti-terminal-2", label: "Hacker purple theme" },
];

function showTheme(button) {
  const current = document.documentElement.dataset.theme;
  const theme = THEMES.find((t) => t.name === current) || THEMES[0];
  const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  button.innerHTML = `<i class="ti ${theme.icon}" aria-hidden="true"></i>`;
  button.setAttribute("aria-label", `${theme.label}. Switch to ${next.label.toLowerCase()}`);
  button.title = `Switch to ${next.label.toLowerCase()}`;
}

window.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("themeToggle");
  if (!button) return;
  showTheme(button);
  button.addEventListener("click", () => {
    const i = THEMES.findIndex((t) => t.name === document.documentElement.dataset.theme);
    const next = THEMES[(i + 1) % THEMES.length].name;
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    showTheme(button);
  });
});
