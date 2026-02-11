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
      showMessage(errorMessage);
      return;
    }

    const formData = new FormData(bookingForm);
    if (formData.get("_honey")) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(bookingForm.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      });

      if (!response.ok) {
        throw new Error("Submission failed");
      }

      bookingForm.reset();
      restoreDefaultService();

      showMessage(successMessage);
      successTimeout = setTimeout(() => {
        hideMessage(successMessage);
      }, 5000);
    } catch (error) {
      showMessage(errorMessage);
    } finally {
      setSubmitting(false);
    }
  });
})();

