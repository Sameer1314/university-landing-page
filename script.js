document.addEventListener("DOMContentLoaded", function () {
  const MOBILE_BREAK = 720;
  const toggle = document.querySelector(".nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (!toggle) {
    console.warn(".nav-toggle not found");
    return;
  }
  if (!mobileMenu) {
    console.warn(
      "#mobile-menu not found — add the mobile menu HTML right after the header."
    );
    return;
  }

  if (!toggle.hasAttribute("aria-controls")) {
    toggle.setAttribute("aria-controls", "mobile-menu");
  }
  if (!toggle.hasAttribute("aria-expanded")) {
    toggle.setAttribute("aria-expanded", "false");
  }
  if (!mobileMenu.hasAttribute("aria-hidden")) {
    mobileMenu.setAttribute("aria-hidden", "true");
  }

  const closeBtn = mobileMenu.querySelector(".close-btn");
  const menuLinks = mobileMenu.querySelectorAll("a");
  const firstFocusable = mobileMenu.querySelector("a, button");

  function isMobile() {
    return window.innerWidth <= MOBILE_BREAK;
  }

  function openMenu() {
    if (!isMobile()) return;
    mobileMenu.classList.add("open");
    mobileMenu.setAttribute("aria-hidden", "false");
    toggle.setAttribute("aria-expanded", "true");

    requestAnimationFrame(() => {
      mobileMenu.style.maxHeight = "100vh";
      mobileMenu.style.opacity = "1";

      if (firstFocusable) {
        setTimeout(() => firstFocusable.focus({ preventScroll: true }), 50);
      }
    });
  }

  function closeMenu() {
    mobileMenu.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
    toggle.setAttribute("aria-expanded", "false");

    const cur = mobileMenu.scrollHeight;
    mobileMenu.style.maxHeight = cur + "px";
    void mobileMenu.offsetHeight;
    mobileMenu.style.maxHeight = "0px";
    mobileMenu.style.opacity = "0";

    const TRANSITION_MS = 340;
    setTimeout(() => {
      mobileMenu.style.maxHeight = "";
      mobileMenu.style.opacity = "";
      toggle.focus({ preventScroll: true });
    }, TRANSITION_MS);
  }

  // Toggle handler
  toggle.addEventListener("click", function () {
    if (!isMobile()) return;
    const open = mobileMenu.classList.contains("open");
    if (open) closeMenu();
    else openMenu();
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeMenu);
  }

  menuLinks.forEach((link) =>
    link.addEventListener("click", function () {
      setTimeout(closeMenu, 80);
    })
  );

  // close on Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
      closeMenu();
    }
  });

  let rr;
  window.addEventListener(
    "resize",
    function () {
      clearTimeout(rr);
      rr = setTimeout(function () {
        if (!isMobile() && mobileMenu.classList.contains("open")) {
          // force-close (no animation)
          mobileMenu.classList.remove("open");
          mobileMenu.style.maxHeight = "";
          mobileMenu.style.opacity = "";
          mobileMenu.setAttribute("aria-hidden", "true");
          toggle.setAttribute("aria-expanded", "false");
        }
      }, 120);
    },
    { passive: true }
  );

  const form = document.getElementById("interest-form");
  const successEl = document.getElementById("form-success");

  // helper: show error for an element
  function showError(el, message) {
    if (!el) return;
    el.classList.add("invalid");
    const err = document.querySelector(`small.error[data-for="${el.id}"]`);
    if (err) err.textContent = message;
  }

  // helper: clear error
  function clearError(el) {
    if (!el) return;
    el.classList.remove("invalid");
    const err = document.querySelector(`small.error[data-for="${el.id}"]`);
    if (err) err.textContent = "";
  }

  // validation rules
  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  function validatePhone(value) {
    return /^[6-9]\d{9}$/.test(value.trim());
  }

  function isNotEmpty(value) {
    return value !== null && String(value).trim().length > 0;
  }

  // wire up input listeners to clear errors on change
  const fieldsToWatch = [
    "enquiry",
    "grade",
    "board",
    "firstName",
    "surname",
    "country",
    "city",
    "phone",
    "email",
  ];
  fieldsToWatch.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", () => clearError(el));
    el.addEventListener("change", () => clearError(el));
  });

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (successEl) successEl.textContent = "";
      let valid = true;

      // collect fields
      const enquiry = document.getElementById("enquiry");
      const grade = document.getElementById("grade");
      const board = document.getElementById("board");
      const firstName = document.getElementById("firstName");
      const surname = document.getElementById("surname");
      const country = document.getElementById("country");
      const city = document.getElementById("city");
      const phone = document.getElementById("phone");
      const email = document.getElementById("email");

      // validate each
      if (!enquiry || !isNotEmpty(enquiry.value)) {
        showError(enquiry, "Please select an option.");
        valid = false;
      } else clearError(enquiry);

      if (!grade || !isNotEmpty(grade.value)) {
        showError(grade, "Please select grade.");
        valid = false;
      } else clearError(grade);

      if (!board || !isNotEmpty(board.value)) {
        showError(board, "Please select board.");
        valid = false;
      } else clearError(board);

      if (!firstName || !isNotEmpty(firstName.value)) {
        showError(firstName, "Please enter first name.");
        valid = false;
      } else clearError(firstName);

      if (!surname || !isNotEmpty(surname.value)) {
        showError(surname, "Please enter surname.");
        valid = false;
      } else clearError(surname);

      if (!country || !isNotEmpty(country.value)) {
        showError(country, "Please select country.");
        valid = false;
      } else clearError(country);

      if (!city || !isNotEmpty(city.value)) {
        showError(city, "Please enter city.");
        valid = false;
      } else clearError(city);

      // phone: required, 10 digits, starts with 6-9
      if (!phone || !isNotEmpty(phone.value)) {
        showError(phone, "Please enter phone number.");
        valid = false;
      } else if (!validatePhone(phone.value)) {
        showError(phone, "Phone must be 10 digits and start with 6,7,8,9.");
        valid = false;
      } else clearError(phone);

      // email
      if (!email || !isNotEmpty(email.value)) {
        showError(email, "Please enter email address.");
        valid = false;
      } else if (!validateEmail(email.value)) {
        showError(email, "Please enter a valid email address.");
        valid = false;
      } else clearError(email);

      if (!valid) {
        const firstInvalid = form.querySelector(".invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = {
        enquiry: enquiry.value,
        grade: grade.value,
        board: board.value,
        firstName: firstName.value.trim(),
        surname: surname.value.trim(),
        country: country.value,
        city: city.value.trim(),
        phone: phone.value.trim(),
        email: email.value.trim(),
        consent: !!document.getElementById("consent")?.checked,
      };

      form
        .querySelectorAll("input,select,button")
        .forEach((i) => (i.disabled = true));
      if (successEl) {
        successEl.style.color = "green";
        successEl.textContent = "Submitting...";
      }

      setTimeout(() => {
        if (successEl)
          successEl.textContent = "Thanks — your submission has been received.";
        form.reset();
        form
          .querySelectorAll(".invalid")
          .forEach((el) => el.classList.remove("invalid"));
        form
          .querySelectorAll("small.error")
          .forEach((el) => (el.textContent = ""));
        form
          .querySelectorAll("input,select,button")
          .forEach((i) => (i.disabled = false));
      }, 900);
    });
  }
});
