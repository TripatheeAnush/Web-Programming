const openBtn = document.getElementById("openBtn");
const popup = document.getElementById("popup");

class LoginModel {
  constructor(username, password) {
    this.username = username;
    this.password = password;
  }

  isValid() {
    return this.username.trim() !== "" && this.password !== "";
  }
}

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
  const login = new LoginModel(
    popup.elements.username.value,
    popup.elements.password.value
  );

  if (login.isValid()) {
    popup.classList.add("hidden");
    popup.reset();
  }
});