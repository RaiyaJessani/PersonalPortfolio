function sc(id){
  const el=document.getElementById(id);
  if(el)el.scrollIntoView({behavior:'smooth'})
}

async function loadSection(id, file, replacements = {}) {
  const res = await fetch(file);
  let html = await res.text();

  Object.entries(replacements).forEach(([key, value]) => {
    html = html.replaceAll(`{{${key}}}`, value);
  });

  document.getElementById(id).innerHTML = html;
}

async function loadLatestBlog() {
  const res = await fetch("blog/generated/index.json");
  const data = await res.json();
  const latestWeekId = data.latestWeek;
  const latestWeek = data.weeks.find(w => w.id === latestWeekId);
  const latestPost = latestWeek.posts[0];
  const container = document.getElementById("latest-blog");
  container.innerHTML = `
    <a href="blog/index.html" style="text-decoration:none;color:inherit">
      <div class="project-card">
        <span class="project-num">LATEST</span>
        <span class="project-cat">${latestWeek.week}</span>
        <div class="project-name">${latestPost.title}</div>
        <p class="project-desc">
          ${latestPost.summary}
        </p>

        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${latestPost.tags.map(t => `<span class="tech-tag">${t}</span>`).join("")}
        </div>
      </div>
    </a>
  `;
}


window.addEventListener("DOMContentLoaded", async () => {
  await loadSection("hero", "sections/hero.html");
  await loadSection("about", "sections/about.html");
  await loadSection("blog", "sections/blog.html");
  await loadSection("experience", "sections/experience.html");
  await loadSection("skills", "sections/skills.html");
  await loadSection("projects", "sections/projects.html");
  await loadSection("certs", "sections/certs.html");
  await loadSection("contact", "sections/contact.html");
  loadLatestBlog();
  setupContactForm();
});

function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const status = document.getElementById("contactStatus");
  const button = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      status.textContent = "Please fill in your name, a valid email and a message.";
      status.dataset.state = "error";
      return;
    }
    button.disabled = true;
    status.textContent = "Sending...";
    status.dataset.state = "";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      form.reset();
      status.textContent = "Thanks! Your message is on its way, I'll get back to you soon.";
      status.dataset.state = "ok";
    } catch (err) {
      status.textContent = `${err.message}. You can also email rijessan@uwaterloo.ca.`;
      status.dataset.state = "error";
    } finally {
      button.disabled = false;
    }
  });
}