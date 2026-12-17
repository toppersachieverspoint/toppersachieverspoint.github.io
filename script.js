document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     HELPER: Toast Notification Popup
  ========================================================= */
  const toast = document.createElement("div");
  toast.className = "site-toast";
  document.body.appendChild(toast);

  let toastTimer;
  function showToast(message, isError = false) {
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3400);
  }

  /* =========================================================
     1. MOBILE NAVBAR DROPDOWN MENU
  ========================================================= */
  const menuBtn = document.querySelector(".menu-toggle, .nav-toggle, .hamburger");
  const navList = document.querySelector("header nav ul");

  if (menuBtn && navList) {
    const defaultBtnText = menuBtn.textContent.trim() || "Menu";

    function closeMenu() {
      navList.classList.remove("mobile-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.textContent = defaultBtnText;
    }

    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = navList.classList.toggle("mobile-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.textContent = isOpen ? "✕ Close" : defaultBtnText;
    });

    // Kisi link par click karte hi menu band kar do
    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Bahar click karne par bhi menu band ho jaye
    document.addEventListener("click", (e) => {
      if (!navList.contains(e.target) && !menuBtn.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* =========================================================
     2. TOP SCROLL PROGRESS BAR + STICKY HEADER SHADOW + BACK TO TOP
  ========================================================= */
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  document.body.prepend(progressBar);

  const backToTopBtn = document.createElement("button");
  backToTopBtn.className = "back-to-top";
  backToTopBtn.setAttribute("aria-label", "Scroll to top");
  backToTopBtn.textContent = "↑";
  document.body.appendChild(backToTopBtn);

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const header = document.querySelector("header");
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll("header nav a[href^='#']");

  function handleScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    progressBar.style.width = `${progress}%`;

    if (header) {
      header.classList.toggle("scrolled", scrollTop > 20);
    }

    backToTopBtn.classList.toggle("show", scrollTop > 450);

    // Active Navbar Link (Scroll-Spy)
    let currentId = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 130;
      if (scrollTop >= top) {
        currentId = sec.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active-link");
      if (currentId && link.getAttribute("href") === `#${currentId}`) {
        link.classList.add("active-link");
      }
    });
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* =========================================================
     3. SMOOTH SCROLL-REVEAL ANIMATIONS
  ========================================================= */
  const revealTargets = document.querySelectorAll(
    ".hero-card, .course-card, section[id*='why'] article, section[id*='why'] .container > div:last-child > div, .mentor-grid > *, section[id*='result'] article, section[id*='review'] article, .contact-grid > *"
  );

  revealTargets.forEach((el) => el.classList.add("reveal"));

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));

  /* =========================================================
     4. ANIMATED NUMBER COUNTERS (RESULTS % & 7+ YEARS)
  ========================================================= */
  function animateNumber(element, target, suffix) {
    const duration = 1100;
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      element.textContent = `${current}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = `${target}${suffix}`;
      }
    }

    requestAnimationFrame(update);
  }

  const counterElements = document.querySelectorAll(
    ".result-score strong, .result-score span:first-child, .score-badge strong, .score-badge span:first-child, .hero-stats h2, .hero-stats h3, .hero-stats strong, .stats-grid h3, .stats-grid strong, .hero-grid + div h3, .hero-grid + div strong"
  );

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const text = el.textContent.trim();

        // Sirf "95%" ya "7+ Years" jaise numbers ko animate karo ("Classes 1-10" ko skip karo)
        const match = text.match(/^(\d+)(\+|%)(.*)$/);
        if (match) {
          const targetNum = parseInt(match[1], 10);
          const suffix = `${match[2]}${match[3]}`;
          animateNumber(el, targetNum, suffix);
        }
        observer.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );

  counterElements.forEach((el) => counterObserver.observe(el));

  /* =========================================================
     5. SMART COURSE CARD -> AUTO-SELECT CLASS IN ENQUIRY FORM
  ========================================================= */
  const classSelect = document.querySelector("#student-class, #contact select");
  const enquiryBox = document.querySelector("#enquiry, .contact-grid > div:last-child");

  document.querySelectorAll(".course-card .course-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".course-card");
      const title = card ? card.querySelector("h3")?.textContent.toLowerCase() || "" : "";

      if (classSelect) {
        if (title.includes("1st") || title.includes("5th")) {
          classSelect.value = "Class 1–5 (All Subjects)";
        } else if (title.includes("6th") || title.includes("8th")) {
          classSelect.value = "Class 6–8 (All Subjects)";
        } else if (title.includes("9th") || title.includes("10th")) {
          classSelect.value = "Class 9 (All Subjects)";
        } else if (title.includes("11th") || title.includes("12th")) {
          classSelect.value = "Class 11";
        }
      }

      if (enquiryBox) {
        enquiryBox.classList.remove("form-highlight");
        void enquiryBox.offsetWidth;
        enquiryBox.classList.add("form-highlight");
      }

     showToast("Class selected! Please enter your name and phone number to submit.");
    });
  });

  /* =========================================================
     6. ENQUIRY FORM VALIDATION + DIRECT WHATSAPP SUBMISSION
  ========================================================= */
  const enquiryForm = document.querySelector("#contact form");

  if (enquiryForm) {
    const nameInput = enquiryForm.querySelector('input[type="text"], input[name*="name" i]');
    const phoneInput = enquiryForm.querySelector('input[type="tel"], input[name*="phone" i]');
    const queryInput = enquiryForm.querySelector("textarea");

    // Typing karte hi error red border hata do
    [nameInput, phoneInput, classSelect].forEach((field) => {
      if (!field) return;
      field.addEventListener("input", () => field.classList.remove("input-error"));
      field.addEventListener("change", () => field.classList.remove("input-error"));
    });

    enquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const studentName = nameInput ? nameInput.value.trim() : "";
      const rawPhone = phoneInput ? phoneInput.value.trim() : "";
      const cleanDigits = rawPhone.replace(/\D/g, "").slice(-10);
      const selectedClass = classSelect ? classSelect.value : "";
      const userQuery = queryInput ? queryInput.value.trim() : "";

      if (studentName.length < 2) {
        nameInput?.classList.add("input-error");
        nameInput?.focus();
       showToast("Please enter a valid name.", true);
        return;
      }

      if (cleanDigits.length !== 10 || !/^[6-9]\d{9}$/.test(cleanDigits)) {
        phoneInput?.classList.add("input-error");
        phoneInput?.focus();
       showToast("Please enter a valid 10-digit Indian mobile number.", true);
        return;
      }

      if (!selectedClass) {
        classSelect?.classList.add("input-error");
        classSelect?.focus();
        showToast("Please select your class.", true);
        return;
      }

      // Aman Sir ke WhatsApp ke liye clean formatted message
      const whatsappNumber = "918447283012";
      const message =
        `Hello Aman Sir,%0A` +
        `I would like to enquire about the Free 3-Day Demo Class at *Topper's Achievers Point*.%0A%0A` +
        `*Student / Parent Name:* ${encodeURIComponent(studentName)}%0A` +
        `*Phone Number:* ${encodeURIComponent(cleanDigits)}%0A` +
        `*Class:* ${encodeURIComponent(selectedClass)}%0A` +
        `*Query / Subjects:* ${encodeURIComponent(userQuery || "Demo class timings and fee details")}`;

      showToast("Opening WhatsApp to send your enquiry to Aman Sir...");

      setTimeout(() => {
        window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
        enquiryForm.reset();
      }, 600);
    });
  }
});


/* ===== SOCIAL MEDIA ICONS ===== */
document.addEventListener("DOMContentLoaded", () => {
  const socials = [
    ["Instagram", "https://www.instagram.com/toppersachieverspoint", "radial-gradient(circle at 30% 110%,#fd5 0%,#ff543e 45%,#c837ab 70%,#4168c9 100%)", "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"],
    ["YouTube", "https://youtube.com/@toppersachieverspoint", "#f00", "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"],
    ["Telegram", "https://t.me/toppersachieverspoint", "#26a5e4", "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"],
    ["Email", "mailto:toppersachieverspoint@gmail.com", "#ea4335", "M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"]
  ];
  const html = '<div class="social-links">' + socials.map(([name, url, bg, path]) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${name}" title="${name}" style="background:${bg}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></a>`
  ).join("") + "</div>";

  document.querySelector(".footer-contact")?.insertAdjacentHTML("beforeend", html);
  document.querySelector(".contact-actions")?.insertAdjacentHTML("afterend", html);
});


/* ===== FULL SCREEN SLIDER ===== */
document.addEventListener("DOMContentLoaded", () => {
  const slides = [
    ["Admissions Open 2026–27", "Classes 1st to 12th • Free 3-Day Demo", "Book Free Demo", "1–12"],
    ["Small Batches, Personal Attention", "Weekly tests and regular doubt clearing", "Explore Courses", "✓"],
    ["Concepts First, Marks Follow", "Learn with Aman Sir • 7+ Years Experience", "Meet Your Mentor", "A+"]
  ];
  const links = ["#enquiry", "#courses", "#mentor"];
  const box = document.createElement("div");
  box.className = "promo";
  box.innerHTML = slides.map(([title, text, btn, mark], i) =>
    `<div class="promo-slide${i === 0 ? " active" : ""}" style="--photo:url('images/slide${i + 1}.jpg')">
      <div><h2>${title}</h2><p>${text}</p><a href="${links[i]}">${btn} →</a></div>
          </div>`).join("");
  document.querySelector("#home")?.before(box);

  const items = box.querySelectorAll(".promo-slide");
  let current = 0;
  setInterval(() => {
    items[current].classList.remove("active");
    current = (current + 1) % items.length;
    items[current].classList.add("active");
  }, 3000);
});

/* ===== CARD ICONS ===== */
document.addEventListener("DOMContentLoaded", () => {
  const addIcons = (selector, icons) => {
    document.querySelectorAll(selector).forEach((card, i) => {
      if (icons[i]) card.insertAdjacentHTML("afterbegin", '<div class="card-icon">' + icons[i] + "</div>");
    });
  };
  addIcons("#courses .course-card", [
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" /> </svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M12 7v14" /> <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" /> </svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <circle cx="12" cy="12" r="10" /> <circle cx="12" cy="12" r="6" /> <circle cx="12" cy="12" r="2" /> </svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" /> <path d="M22 10v6" /> <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" /> </svg>'
  ]);
  addIcons("#why-us .feature-card", [
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <path d="M16 3.13a4 4 0 0 1 0 7.75" /> </svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /> <path d="M9 18h6" /> <path d="M10 22h4" /> </svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <rect width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path d="m9 14 2 2 4-4" /> </svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /> <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /> <path d="M12 17h.01" /> </svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" /> <path d="M2 6h4" /> <path d="M2 10h4" /> <path d="M2 14h4" /> <path d="M2 18h4" /> <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" /> </svg>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" > <path d="m11 17 2 2a1 1 0 1 0 3-3" /> <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" /> <path d="m21 3 1 11h-2" /> <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" /> <path d="M3 4h8" /> </svg>'
  ]);
});

/* ===== COURSE TABS + REVIEW SLIDER ===== */
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll("#courses .course-card");
  const tabs = document.createElement("div");
  tabs.className = "class-tabs";
  ["1–5", "6–8", "9–10", "11–12"].forEach((label, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Class " + label;
    if (cards[i]) cards[i].dataset.num = label;
    btn.addEventListener("click", () => show(i));
    tabs.appendChild(btn);
  });
  document.querySelector("#courses .courses-grid")?.before(tabs);
  function show(n) {
    cards.forEach((c, i) => c.classList.toggle("shown", i === n));
    [...tabs.children].forEach((b, i) => b.classList.toggle("on", i === n));
  }
  show(0);

  const reviews = document.querySelectorAll("#reviews .review-card");
  let current = 0;
  reviews[0]?.classList.add("shown");
  setInterval(() => {
    reviews[current]?.classList.remove("shown");
    current = (current + 1) % reviews.length;
    reviews[current]?.classList.add("shown");
  }, 4000);
});

/* ===== FINAL OPENING ANIMATION ===== */
document.addEventListener("DOMContentLoaded", () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const intro = document.createElement("div");
  intro.id = "epic";
  const panels = Array.from({ length: 6 }, (_, i) => `<b style="--i:${i}"></b>`).join("");
  const name = [..."Topper's Achievers Point"].map((ch, i) =>
    ch === " " ? "<span>&nbsp;</span>" : `<span style="animation-delay:${1 + i * 0.06}s">${ch}</span>`).join("");
  intro.innerHTML = `${panels}<div class="epic-stage">
    <div class="epic-logo"><em></em><em></em><img src="images/logo.png" alt=""></div>
    <h2 aria-label="Topper's Achievers Point">${name}</h2><p>Strong Concepts • Confident Toppers</p></div>`;
  document.body.appendChild(intro);
  const open = () => {
    intro.classList.add("open");
    setTimeout(() => intro.remove(), 1400);
  };
  intro.addEventListener("click", open, { once: true });
  setTimeout(open, 3800);
});

/* ===== SUBJECT BOOK STACK ===== */
document.addEventListener("DOMContentLoaded", () => {
  const subjects = [
    ["Maths", "English", "Hindi", "EVS"],
    ["Maths", "Science", "English", "Social Science"],
    ["Maths", "Science", "Social Science", "English"],
    ["Economics", "Pol. Science", "History", "Geography", "Business Studies"]
  ];
  document.querySelectorAll("#courses .course-card").forEach((card, i) => {
    if (!subjects[i]) return;
    const books = subjects[i].map((name, n) => `<span style="--n:${n}">${name}</span>`).join("");
    card.insertAdjacentHTML("afterbegin", `<div class="book-stack">${books}</div>`);
  });
});