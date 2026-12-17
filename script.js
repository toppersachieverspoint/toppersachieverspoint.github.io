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