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
    submitButton.textContent = isSubmitting ? "Booking..." : "Book Now";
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

