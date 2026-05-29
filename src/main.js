import { messages } from "../data/messages.js";

const profileUrl = "https://gix.uw.edu/about/people/haonon-Peng";

function messageCard(message, index) {
  return `
    <article class="message-card" style="--delay: ${index * 70}ms">
      <div class="card-icon" aria-hidden="true">${index % 2 === 0 ? "✦" : "♡"}</div>
      <p class="message-text">“${escapeHtml(message.text)}”</p>
      <div class="message-author">
        <span>${escapeHtml(message.name)}</span>
        <small>${escapeHtml(message.role || "")}</small>
      </div>
    </article>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const app = document.querySelector("#app");

app.innerHTML = `
  <main>
    <section class="hero" aria-labelledby="page-title">
      <div class="hero-glow hero-glow-one"></div>
      <div class="hero-glow hero-glow-two"></div>
      <div class="hero-glow hero-glow-three"></div>

      <nav class="topbar" aria-label="Primary navigation">
        <a class="brand" href="/" aria-label="Thank You Haonan home">
          <span class="brand-mark" aria-hidden="true">♡</span>
          <span>Thank You, Haonan</span>
        </a>
        <div class="nav-links">
          <a class="profile-link" href="/letters/index.html">All student pages</a> 
          <a class="profile-link" href="${profileUrl}" target="_blank" rel="noreferrer">
            Haonan’s profile
          </a>
        </div>
      </nav>

      <div class="hero-shell">
        <div class="hero-content">
          <p class="eyebrow">A farewell note from GIX students</p>
          <h1 id="page-title">
            <span>Thank you for the care, clarity, and courage you gave us.</span>
          </h1>
          <div class="hero-note">
            <span class="hero-note-rule" aria-hidden="true"></span>
            <div>
              <p class="hero-copy">
                Haonan, this page gathers small pieces of appreciation from the people you taught,
                guided, and encouraged — a warm keepsake for the next chapter ahead.
              </p>
              <div class="hero-actions">
                <a class="primary-action" href="/write/index.html">Write to Haonan</a>
                <a class="secondary-action" href="/letters/index.html">See student pages</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="intro-panel" aria-label="Message to Haonan">
      <div>
        <p class="section-kicker">Dear Haonan,</p>
        <h2>You made learning feel human.</h2>
      </div>
      <p>
        Thank you for the patience you brought into critiques, the practical wisdom you shared
        in project moments, and the quiet confidence you offered when the work felt uncertain.
        We hope this page reminds you that your presence mattered — professionally, personally,
        and in ways that will travel with us.
      </p>
    </section>

    <section id="gratitude-wall" class="gratitude-wall" aria-labelledby="wall-title">
      <div class="section-heading">
        <p class="section-kicker">Gratitude wall</p>
        <h2 id="wall-title">A few words from students</h2>
        <p>The homepage keeps six curated notes. Every submitted response becomes an individual student page.</p>
      </div>
      <div class="messages-grid">
        ${messages.slice(0, 6).map(messageCard).join("")}
      </div>
    </section>

  </main>

  <a class="floating-write-button" href="/write/index.html" aria-label="Write to Haonan">
    <span>✍️</span>
    Write to Haonan
  </a>
`;
