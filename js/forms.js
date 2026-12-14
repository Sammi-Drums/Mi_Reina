/**
 * js/forms.js
 * Handles both the Contact Form (contact.html) and Newsletter Form (index.html, about.html)
 * using the Web3Forms API and a custom pop-up notification modal.
 */

// 1. Store Ranila's Web3Forms Access Key in one place so you don't repeat it in HTML
const WEB3FORMS_ACCESS_KEY = "c515d771-a091-4609-9f23-191516b52a72";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit"; //

// Wait until the entire HTML page has finished loading before attaching form listeners
document.addEventListener("DOMContentLoaded", () => {
  // Create the pop-up modal HTML dynamically so it works on EVERY page automatically
  injectPopupModal();

  // Select the forms if they exist on the current page
  const contactForm = document.getElementById("contactForm");
  const newsletterForm = document.getElementById("newsletterForm");

  // Attach our custom submit handler to the Contact Form (if present on this page)
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      handleFormSubmit(
        event,
        contactForm,
        "New Portfolio Inquiry from Website",
      );
    });
  }

  // Attach our custom submit handler to the Newsletter Form (if present on this page)
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (event) => {
      handleFormSubmit(event, newsletterForm, "New Newsletter Subscriber");
    });
  }
});

/**
 * Sends form data to Web3Forms via AJAX (fetch) without reloading the page.
 * @param {Event} event - The browser's form submit event
 * @param {HTMLFormElement} form - The <form> element being submitted
 * @param {string} defaultSubject - Subject line shown in Ranila's Gmail inbox
 */
async function handleFormSubmit(event, form, defaultSubject) {
  // STOP the browser from reloading or leaving the page on submit
  event.preventDefault();

  // Find the submit button inside this form so we can show a loading state
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn.innerHTML;

  // Disable the button to prevent double-clicks and show feedback
  submitBtn.disabled = true;
  submitBtn.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

  try {
    // Collect all input fields that have a `name="..."` attribute
    const formData = new FormData(form);

    // Add required Web3Forms fields programmatically
    formData.append("access_key", WEB3FORMS_ACCESS_KEY);
    formData.append("subject", defaultSubject);
    formData.append("from_name", "Ranila Portfolio");

    // Convert FormData into a plain JavaScript object, then into a JSON string
    const object = Object.fromEntries(formData);
    const jsonPayload = JSON.stringify(object); //

    // Send the POST request to Web3Forms API
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json", // Tells Web3Forms we are sending JSON
        Accept: "application/json", // Tells Web3Forms to reply with JSON instead of redirecting
      },
      body: jsonPayload,
    });

    // Parse the JSON response returned by Web3Forms
    const result = await response.json();

    if (response.status === 200 && result.success) {
      // SUCCESS: Show green confirmation pop-up and clear the form inputs
      showPopup(
        "success",
        "Message Sent Successfully!",
        "Thank you for reaching out. Ranila has received your message and will reply to your email shortly.",
      );
      form.reset();
    } else {
      // API ERROR (e.g., invalid access key or rate limit): Show error pop-up
      showPopup(
        "error",
        "Submission Failed",
        result.message ||
          "Something went wrong. Please verify your details and try again.",
      );
    }
  } catch (error) {
    // NETWORK ERROR (e.g., user lost internet connection)
    console.error("Web3Forms Error:", error);
    showPopup(
      "error",
      "Network Error",
      "Unable to connect to the mail server. Please check your internet connection and try again.",
    );
  } finally {
    // Restore the submit button back to normal whether it succeeded or failed
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnText;
  }
}

/**
 * Builds and inserts the hidden Pop-Up Modal into the bottom of <body>.
 */
function injectPopupModal() {
  const modalHTML = `
    <div id="statusModal" class="modal-overlay" aria-hidden="true">
      <div class="modal-box" role="dialog" aria-labelledby="modalTitle">
        <div id="modalIcon" class="modal-icon"></div>
        <h3 id="modalTitle">Status</h3>
        <p id="modalMessage">Message details go here.</p>
        <button id="modalCloseBtn" class="button modal-btn">Got it</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  const modal = document.getElementById("statusModal");
  const closeBtn = document.getElementById("modalCloseBtn");

  // Close pop-up when clicking "Got it"
  closeBtn.addEventListener("click", () => {
    modal.classList.remove("active");
  });

  // Close pop-up when clicking the dark backdrop outside the box
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("active");
    }
  });
}

/**
 * Displays the pop-up modal with either a success checkmark or an error icon.
 */
function showPopup(type, title, message) {
  const modal = document.getElementById("statusModal");
  const iconBox = document.getElementById("modalIcon");
  const titleEl = document.getElementById("modalTitle");
  const messageEl = document.getElementById("modalMessage");

  if (type === "success") {
    iconBox.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    iconBox.className = "modal-icon success";
  } else {
    iconBox.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i>';
    iconBox.className = "modal-icon error";
  }

  titleEl.textContent = title;
  messageEl.textContent = message;
  modal.classList.add("active");
}
