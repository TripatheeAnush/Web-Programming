const openBtn = document.getElementById("openBtn");
const popup = document.getElementById("popup");

// Opens the popup from the nav button
openBtn.addEventListener("click", () => {
  popup.classList.remove("hidden");
});

// Closes the popup when clicking outside
document.addEventListener("click", (e) => {
  if (!popup.contains(e.target) && !openBtn.contains(e.target)) {
    popup.classList.add("hidden");
  }
});

// Closes the popup when the Login button is clicked
popup.addEventListener("submit", (e) => {
  e.preventDefault();
  popup.classList.add("hidden");
  popup.reset();
});