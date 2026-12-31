/* ==========================================================================
   Lathikka Nehru — Portfolio Interactions & Utilities
   Lightweight Vanilla JavaScript (No external dependencies)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const certGroups = document.querySelectorAll('.cert-group');
  const copyButtons = document.querySelectorAll('[data-copy]');
  const resumeButtons = document.querySelectorAll('[data-action="download-resume"]');
  const toastEl = document.getElementById('toast');
  const yearEl = document.getElementById('currentYear');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll Elevation
     ------------------------------------------------------------------------ */
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     Responsive Mobile Menu
     ------------------------------------------------------------------------ */
  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.classList.toggle('is-open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const nextState = !mobileMenu.classList.contains('is-open');
      setMobileMenuOpen(nextState);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMobileMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!mobileMenu.classList.contains('is-open')) return;
      if (!header.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     Active Navigation Highlighting
     ------------------------------------------------------------------------ */
  const observedSections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          const matchHref = id === 'languages' ? '#soft-skills' : `#${id}`;

          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === matchHref);
          });
          mobileNavLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === matchHref);
          });
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Certification Filter Tabs
     ------------------------------------------------------------------------ */
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;

      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      certGroups.forEach((group) => {
        const shouldShow = filter === 'all' || group.dataset.group === filter;
        group.classList.toggle('is-hidden', !shouldShow);
      });
    });
  });

  /* ------------------------------------------------------------------------
     Click-to-Copy Contact Actions
     ------------------------------------------------------------------------ */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(tempInput);
    return ok;
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await copyText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast('Unable to copy automatically. Please select and copy manually.');
      }
    });
  });

  /* ------------------------------------------------------------------------
     Download Printable Resume (Verified Profile Details Only)
     ------------------------------------------------------------------------ */
  function buildResumeMarkup() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Lathikka Nehru — Resume</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #13203A; background: #F4F2F8; padding: 28px; line-height: 1.55; }
  .sheet { max-width: 820px; margin: 0 auto; background: #FFFFFF; border: 1px solid #DDD6EC; border-top: 5px solid #0D1B36; padding: 40px 44px; box-shadow: 0 10px 30px rgba(13,27,54,0.08); }
  .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; border-bottom: 1px solid #C5A467; padding-bottom: 18px; margin-bottom: 22px; }
  h1 { font-family: Georgia, serif; font-size: 30px; color: #0D1B36; letter-spacing: 0.01em; }
  .role { font-size: 14px; font-weight: 600; color: #51427A; margin-top: 4px; }
  .contact { font-size: 12.5px; color: #485670; text-align: right; line-height: 1.7; }
  .contact a { color: #0D1B36; text-decoration: none; }
  h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.14em; color: #0D1B36; border-bottom: 1px solid #E5E1EE; padding-bottom: 5px; margin: 20px 0 10px; }
  p, li { font-size: 13px; color: #2B3952; }
  ul { padding-left: 18px; display: grid; gap: 4px; }
  .item { margin-bottom: 10px; }
  .item-head { display: flex; justify-content: space-between; gap: 12px; font-weight: 600; font-size: 13.5px; color: #0D1B36; }
  .sub { font-size: 12.5px; color: #58657D; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .actions { max-width: 820px; margin: 0 auto 14px; text-align: right; }
  .print-btn { background: #0D1B36; color: #FFFFFF; border: none; padding: 9px 18px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
  @media print {
    body { background: #FFFFFF; padding: 0; }
    .actions { display: none; }
    .sheet { border: none; box-shadow: none; padding: 18px 24px; }
  }
</style>
</head>
<body>
  <div class="actions"><button class="print-btn" onclick="window.print()">Print / Save as PDF</button></div>
  <main class="sheet">
    <header class="top">
      <div>
        <h1>Lathikka Nehru</h1>
        <p class="role">B.Tech Honours – Artificial Intelligence and Data Science</p>
        <p class="sub">Thiruvarur, Tamil Nadu</p>
      </div>
      <div class="contact">
        <div><a href="mailto:lathikkanehru2006@gmail.com">lathikkanehru2006@gmail.com</a></div>
        <div>+91 9865719294</div>
        <div><a href="https://www.linkedin.com/in/lathikka-nehru-2a0685439">linkedin.com/in/lathikka-nehru-2a0685439</a></div>
      </div>
    </header>

    <section>
      <h2>Profile Summary</h2>
      <p>Artificial Intelligence and Data Science student interested in AI, technology, business analytics, innovation, and problem-solving.</p>
    </section>

    <section>
      <h2>Education</h2>
      <div class="item">
        <div class="item-head"><span>B.Tech Honours – Artificial Intelligence and Data Science</span><span>2023 – 2027</span></div>
        <div class="sub">Care College of Engineering, Trichy &middot; CGPA: 8.15</div>
      </div>
      <div class="item">
        <div class="item-head"><span>HSC</span><span>72.5%</span></div>
        <div class="sub">St. Joseph Girls Government Aided Higher Secondary School, Mannargudi</div>
      </div>
      <div class="item">
        <div class="item-head"><span>SSLC</span><span>2020 – 2021</span></div>
        <div class="sub">St. Joseph Girls Government Aided Higher Secondary School, Mannargudi</div>
      </div>
    </section>

    <section>
      <h2>Technical Skills</h2>
      <p>Python, MS Excel, Word, PowerPoint, Power BI, Data Analytics, AI Fundamentals, Machine Learning Fundamentals, Data Processing, Tally Prime, GST Basics.</p>
    </section>

    <section>
      <h2>Internships</h2>
      <ul>
        <li><strong>AI &amp; Machine Learning Intern</strong> — Green Soft Group, Trichy</li>
        <li><strong>Full Stack Development Intern</strong> — Vebbox Software Solutions, Kumbakonam</li>
      </ul>
    </section>

    <section>
      <h2>Project</h2>
      <div class="item">
        <div class="item-head"><span>Rural Area Power Line Fault Detection and Real-Time SMS Alert System Using IoT</span></div>
        <p>IoT-based monitoring and fault detection system designed for rural power lines with real-time SMS alerts for rapid fault identification and response.</p>
      </div>
    </section>

    <section>
      <h2>Patent Publication</h2>
      <p><strong>Inventor:</strong> Lathikka Nehru &middot; <strong>Application No:</strong> 202641095703 &middot; <strong>Publication No:</strong> IN202641095703 A1 &middot; <strong>Publication Date:</strong> 11 September 2026 &middot; <strong>Status:</strong> Patent Application Published</p>
    </section>

    <section>
      <h2>Certifications (12)</h2>
      <div class="grid-2">
        <div>
          <p class="sub" style="margin-bottom:4px;"><strong>HP LIFE (8)</strong></p>
          <ul>
            <li>Data Science &amp; Analytics</li>
            <li>Critical Thinking in the AI Era</li>
            <li>AI for Business Professionals</li>
            <li>Business Communication and Email</li>
            <li>Social Media Marketing</li>
            <li>Sales Forecasting</li>
            <li>Introduction to Digital Business Skills</li>
            <li>Agile Project Management</li>
          </ul>
        </div>
        <div>
          <p class="sub" style="margin-bottom:4px;"><strong>Other Certifications (4)</strong></p>
          <ul>
            <li>Python Basic – HackerRank (16 July 2026)</li>
            <li>Introduction to MS Excel – Simplilearn / SkillUp (29 September 2026)</li>
            <li>Generative AI Revolution: Understanding Large Language Models – Reccsar Pvt. Ltd. (27 September 2026)</li>
            <li>AI-Powered IoT: Transforming the Connected World Workshop – Reccsar Pvt. Ltd. (July 2026)</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="grid-2">
      <div>
        <h2>Soft Skills</h2>
        <p>Communication, Teamwork, Leadership, Time Management, Problem Solving, Quick Learning.</p>
      </div>
      <div>
        <h2>Languages</h2>
        <p>Tamil, English.</p>
      </div>
    </section>
  </main>
</body>
</html>`;
  }

  function downloadResume() {
    const htmlContent = buildResumeMarkup();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Lathikka_Nehru_Resume.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Resume downloaded (open it to print or save as PDF).');
  }

  resumeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      downloadResume();
      setMobileMenuOpen(false);
    });
  });

  /* ------------------------------------------------------------------------
     Contact Form Submission
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const formStatus = document.getElementById('contactFormStatus');
    const submitButton = document.getElementById('contactSubmit');

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      formStatus.textContent = '';
      formStatus.classList.remove('is-error');
      submitButton.disabled = true;

      const formData = new FormData(contactForm);
      const submission = {
        name: formData.get('name').trim(),
        email: formData.get('email').trim(),
        message: formData.get('message').trim()
      };

      try {
        const response = await fetch('/.netlify/functions/contact-submissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submission)
        });
        let result = {};
        try {
          result = await response.json();
        } catch {
          result = {};
        }

        if (!response.ok) {
          throw new Error(result.message || 'Your message could not be sent. Please try again.');
        }

        contactForm.reset();
        formStatus.textContent = 'Thanks for reaching out. Your message has been sent successfully.';
      } catch (error) {
        formStatus.textContent = error.message || 'Unable to send your message. Please try again.';
        formStatus.classList.add('is-error');
      } finally {
        submitButton.disabled = false;
      }
    });
  }
});
