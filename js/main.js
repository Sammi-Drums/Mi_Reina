/**
 * js/main.js
 * Controls the responsive mobile menu, dynamic footer year, and Back-to-Top button.
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Drawer Toggle
  const menuToggle = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      const isOpen = navLinks.classList.contains("open");
      menuToggle.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    });
  }

  // 2. Automatically Update Copyright Year in Footer
  const yearSpan = document.getElementById("currentYear");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // 3. Inject & Control the Floating Back-to-Top Button
  initBackToTop();
});

/**
 * Creates a floating arrow button at the bottom-right corner that appears
 * after scrolling down 300px and smoothly scrolls back to the top on click.
 */
function initBackToTop() {
  // Create the <button> element dynamically so it works across all HTML pages
  const topBtn = document.createElement("button");
  topBtn.id = "backToTopBtn";
  topBtn.className = "back-to-top";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.setAttribute("title", "Back to top");
  topBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';

  // Append it to the end of <body>
  document.body.appendChild(topBtn);

  // Show the button when scrolled down more than 300px; hide it near the top
  window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
      topBtn.classList.add("show");
    } else {
      topBtn.classList.remove("show");
    }
  });

  // Smoothly scroll back to the top of the page when clicked
  topBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}
