/**
 * Laboratory Work 11 - JavaScript Forms (HellSpace)
 */

(function () {
  "use strict";

  const form = document.getElementById("lw11-contact-form");
  if (!form) return;

  const submitBtn = document.getElementById("submitBtn");
  const clearBtn = document.getElementById("clearBtn");
  const resultBox = document.getElementById("form-result");
  const outputFieldsEl = document.getElementById("form-output-fields");
  const averageOutputEl = document.getElementById("form-average-output");

  const inputs = {
    firstName: document.getElementById("firstName"),
    lastName: document.getElementById("lastName"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    address: document.getElementById("address"),
    rating1: document.getElementById("rating1"),
    rating2: document.getElementById("rating2"),
    rating3: document.getElementById("rating3")
  };

  // Only letters (Unicode letters + spaces/hyphens for compound names)
  const lettersOnlyRegex = /^[\p{L}\s-]+$/u;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // Lithuanian mobile format: +370 6xx xxxxx (8 digits after +370, starting with 6)
  const ltPhoneRegex = /^\+370 6\d{2} \d{5}$/;

  function getErrorElement(fieldName) {
    return form.querySelector(`[data-error-for="${fieldName}"]`);
  }

  function setFieldError(fieldName, message) {
    const input = inputs[fieldName];
    const errorEl = getErrorElement(fieldName);

    if (message) {
      input.classList.add("is-invalid-field");
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add("active");
      }
      return false;
    } else {
      input.classList.remove("is-invalid-field");
      if (errorEl) {
        errorEl.textContent = "";
        errorEl.classList.remove("active");
      }
      return true;
    }
  }

  /**
   * Formats input into Lithuanian format: +370 6xx xxxxx
   * Allows digits only and limits length.
   */
  function formatLithuanianPhone(rawValue) {
    let digits = rawValue.replace(/\D/g, "");

    // If user starts typing 370..., strip leading 370 so we normalize cleanly
    if (digits.startsWith("370")) {
      digits = digits.slice(3);
    }

    // Limit to 8 local mobile digits (e.g. 61234567)
    digits = digits.slice(0, 8);

    if (digits.length === 0) {
      return "";
    }

    let formatted = "+370";
    if (digits.length > 0) {
      formatted += " " + digits.slice(0, 3);
    }
    if (digits.length > 3) {
      formatted += " " + digits.slice(3, 8);
    }

    return formatted;
  }

  function validateField(fieldName, showErrors = true) {
    const value = inputs[fieldName].value.trim();
    let errorMessage = "";

    switch (fieldName) {
      case "firstName":
        if (!value) {
          errorMessage = "First name is required.";
        } else if (!lettersOnlyRegex.test(value)) {
          errorMessage = "First name may contain letters only.";
        }
        break;

      case "lastName":
        if (!value) {
          errorMessage = "Last name is required.";
        } else if (!lettersOnlyRegex.test(value)) {
          errorMessage = "Last name may contain letters only.";
        }
        break;

      case "email":
        if (!value) {
          errorMessage = "Email address is required.";
        } else if (!emailRegex.test(value)) {
          errorMessage = "Please enter a valid email address (e.g., john.smith@mail.to).";
        }
        break;

      case "phone":
        if (!value) {
          errorMessage = "Phone number is required.";
        } else if (!ltPhoneRegex.test(value)) {
          errorMessage = "Phone must match Lithuanian format: +370 6xx xxxxx.";
        }
        break;

      case "address":
        if (!value) {
          errorMessage = "Address is required.";
        }
        break;

      case "rating1":
      case "rating2":
      case "rating3": {
        if (value === "") {
          errorMessage = "Rating (1–10) is required.";
        } else {
          const num = Number(value);
          if (!Number.isFinite(num) || num < 1 || num > 10) {
            errorMessage = "Rating must be a number from 1 to 10.";
          }
        }
        break;
      }
    }

    if (showErrors) {
      setFieldError(fieldName, errorMessage);
    }

    return errorMessage === "";
  }

  function updateSubmitButtonState() {
    const allValid = Object.keys(inputs).every((fieldName) =>
      validateField(fieldName, false)
    );
    submitBtn.disabled = !allValid;
  }

  // Real-time phone formatting & validation
  inputs.phone.addEventListener("input", () => {
    inputs.phone.value = formatLithuanianPhone(inputs.phone.value);
    validateField("phone", true);
    updateSubmitButtonState();
  });

  // Real-time validation for all other fields
  Object.keys(inputs).forEach((fieldName) => {
    if (fieldName === "phone") return;

    const eventName = inputs[fieldName].type === "number" ? "input" : "input";
    inputs[fieldName].addEventListener(eventName, () => {
      validateField(fieldName, true);
      updateSubmitButtonState();
    });

    inputs[fieldName].addEventListener("blur", () => {
      validateField(fieldName, true);
      updateSubmitButtonState();
    });
  });

  // Form submit handler
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const allValid = Object.keys(inputs).every((fieldName) =>
      validateField(fieldName, true)
    );
    updateSubmitButtonState();

    if (!allValid) {
      return;
    }

    const r1 = Number(inputs.rating1.value);
    const r2 = Number(inputs.rating2.value);
    const r3 = Number(inputs.rating3.value);
    const average = Number(((r1 + r2 + r3) / 3).toFixed(2));

    const formData = {
      firstName: inputs.firstName.value.trim(),
      lastName: inputs.lastName.value.trim(),
      email: inputs.email.value.trim(),
      phone: inputs.phone.value.trim(),
      address: inputs.address.value.trim(),
      rating1: r1,
      rating2: r2,
      rating3: r3,
      averageRating: average
    };

    // Output JS object to browser console
    console.log("Submitted Form Data:", formData);

    // Display values below the form in required format
    outputFieldsEl.innerHTML = `
      <p><strong>First name:</strong> ${escapeHtml(formData.firstName)}</p>
      <p><strong>Last name:</strong> ${escapeHtml(formData.lastName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(formData.email)}</p>
      <p><strong>Phone number:</strong> ${escapeHtml(formData.phone)}</p>
      <p><strong>Address:</strong> ${escapeHtml(formData.address)}</p>
      <p><strong>Rating 1:</strong> ${formData.rating1}</p>
      <p><strong>Rating 2:</strong> ${formData.rating2}</p>
      <p><strong>Rating 3:</strong> ${formData.rating3}</p>
    `;

    averageOutputEl.textContent = `${formData.firstName} ${formData.lastName}: ${average}`;
    resultBox.style.display = "block";
  });

  // Clear button handler
  clearBtn.addEventListener("click", () => {
    form.reset();

    Object.keys(inputs).forEach((fieldName) => {
      setFieldError(fieldName, "");
    });

    outputFieldsEl.innerHTML = "";
    averageOutputEl.textContent = "";
    resultBox.style.display = "none";

    submitBtn.disabled = true;
  });

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // Initial button state
  updateSubmitButtonState();
})();