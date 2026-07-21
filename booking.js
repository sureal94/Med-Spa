(() => {
  const bookingForm = document.getElementById("booking-form");
  if (!bookingForm) return;

  const successMessage = document.getElementById("form-success");
  const errorMessage = document.getElementById("form-error");
  const submitButton = document.getElementById("book-button");

  let successTimeout;

  const setSubmitting = (isSubmitting) => {
    if (!submitButton) return;
    submitButton.disabled = isSubmitting;
    submitButton.textContent = isSubmitting ? "Booking..." : "Book Consultation";
  };

  const showMessage = (element) => {
    if (!element) return;
    element.classList.remove("is-hidden");
    element.classList.add("fade-up");
  };

  const hideMessage = (element) => {
    if (!element) return;
    element.classList.add("is-hidden");
  };

  const restoreDefaultService = () => {
    const defaultService = bookingForm.getAttribute("data-default-service");
    if (!defaultService) return;

    const serviceSelect =
      bookingForm.querySelector('select[name="service"]') ||
      document.getElementById("service");
    if (!serviceSelect) return;

    serviceSelect.value = defaultService;
  };

  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    hideMessage(successMessage);
    hideMessage(errorMessage);
    if (successTimeout) {
      clearTimeout(successTimeout);
      successTimeout = null;
    }

    if (!bookingForm.checkValidity()) {
      if (errorMessage) {
        errorMessage.textContent =
          "Please complete all required fields correctly and try again.";
      }
      showMessage(errorMessage);
      return;
    }

    const formData = new FormData(bookingForm);
    if (formData.get("_honey")) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          service: formData.get("service"),
          notes: formData.get("notes"),
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit your booking.");
      }

      bookingForm.reset();
      restoreDefaultService();

      if (successMessage) {
        successMessage.textContent =
          "Thank you! We will contact you shortly.";
      }
      showMessage(successMessage);
      successTimeout = setTimeout(() => {
        hideMessage(successMessage);
      }, 5000);
    } catch (error) {
      if (errorMessage) {
        errorMessage.textContent =
          error.message || "Unable to submit your booking. Please try again.";
      }
      showMessage(errorMessage);
    } finally {
      setSubmitting(false);
    }
  });
})();

(() => {
  const nav = document.querySelector(".site-header .nav");
  const toggleButton = document.querySelector(".nav-menu-toggle");
  if (!nav || !toggleButton) return;

  const setOpen = (isOpen) => {
    nav.classList.toggle("is-menu-open", isOpen);
    toggleButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
  };

  toggleButton.addEventListener("click", () => {
    setOpen(!nav.classList.contains("is-menu-open"));
  });

  // Close the menu when tapping anywhere outside of it
  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("is-menu-open")) return;
    if (
      !event.target.closest(".nav-legal-menu") &&
      !event.target.closest(".nav-menu-toggle")
    ) {
      setOpen(false);
    }
  });
})();

(() => {
  const openButtons = document.querySelectorAll(".js-open-booking-modal");
  const modal = document.getElementById("booking-modal");
  const closeButton = document.getElementById("booking-modal-close");
  const iframe = document.getElementById("booking-modal-iframe");
  if (!openButtons.length || !modal || !closeButton || !iframe) return;

  let lastTrigger = null;

  const openModal = (trigger) => {
    lastTrigger = trigger;
    // Load the calendar only on first open so the page stays fast.
    if (!iframe.src) {
      iframe.src = iframe.dataset.src;
    }
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("booking-modal-open");
    closeButton.focus();
  };

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("booking-modal-open");
    if (lastTrigger) {
      lastTrigger.focus();
    }
  };

  openButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(button);
    });
  });

  closeButton.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });
})();

