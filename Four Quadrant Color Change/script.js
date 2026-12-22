const parts = document.querySelectorAll(".part");
const emojiCursor = document.getElementById("emojiCursor");

// Stores the color and emoji for each section
const colors = ["red", "green", "blue", "yellow"];
const emojis = ["😀", "😎", "🤖", "👻"];

// Moves the emoji with the mouse
document.addEventListener("mousemove", (e) => {
  emojiCursor.style.left = e.clientX + "px";
  emojiCursor.style.top = e.clientY + "px";
});

// Changes color and emoji when entering a section
parts.forEach((part, index) => {
  part.addEventListener("mouseenter", () => {

    // Resets all sections to white
    parts.forEach((p) => {
      p.style.backgroundColor = "white";
    });

    // Changes the selected section's color
    part.style.backgroundColor = colors[index];

    // Changes the cursor emoji
    emojiCursor.textContent = emojis[index];
  });
});
