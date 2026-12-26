const $ = (id) => document.getElementById(id);
const message = $("message"), toName = $("toName"), card = $("card");
const previewMessage = $("previewMessage"), previewName = $("previewName");
const stickerLayer = $("stickerLayer"), placementStatus = $("placementStatus");
let selectedSticker = null;

function updateCard() {
  previewMessage.textContent = message.value.trim() || "May your days be merry and bright!";
  previewName.textContent = toName.value.trim() || "Someone special";
}
message.addEventListener("input", updateCard);
toName.addEventListener("input", updateCard);

document.querySelectorAll(".theme").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".theme").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    card.classList.remove("evergreen", "noel", "frost");
    card.classList.add(button.dataset.theme);
  });
});
$("accent").addEventListener("input", e => card.style.setProperty("--card-accent", e.target.value));

document.querySelectorAll("[data-sticker]").forEach(button => {
  button.addEventListener("click", () => {
    selectedSticker = button.dataset.sticker;
    document.querySelectorAll("[data-sticker]").forEach(b => b.classList.toggle("selected", b === button));
    placementStatus.textContent = `Selected ${selectedSticker} — click on the card to place it`;
    card.classList.add("placing");
  });
});

card.addEventListener("click", event => {
  if (!selectedSticker) return;
  const rect = card.getBoundingClientRect();
  const x = Math.max(2, Math.min(98, ((event.clientX - rect.left) / rect.width) * 100));
  const y = Math.max(2, Math.min(98, ((event.clientY - rect.top) / rect.height) * 100));
  const sticker = document.createElement("button");
  sticker.type = "button";
  sticker.className = "sticker";
  sticker.textContent = selectedSticker;
  sticker.style.left = `${x}%`;
  sticker.style.top = `${y}%`;
  sticker.title = "Click to remove this decoration";
  sticker.setAttribute("aria-label", `Remove ${selectedSticker}`);
  sticker.addEventListener("click", e => { e.stopPropagation(); sticker.remove(); });
  stickerLayer.appendChild(sticker);
  placementStatus.textContent = `${selectedSticker} placed. Click again to add another, or choose a different decoration.`;
});
$("clearStickers").addEventListener("click", () => {
  stickerLayer.replaceChildren();
  placementStatus.textContent = selectedSticker ? `Selected ${selectedSticker} — click on the card to place it` : "Decorations cleared";
});

$("reset").addEventListener("click", () => {
  message.value = "Wishing you a Christmas filled with warmth, wonder, and little moments of happiness. May the new year bring beautiful beginnings!";
  toName.value = "Someone special";
  $("accent").value = "#e8c77b";
  card.style.setProperty("--card-accent", "#e8c77b");
  document.querySelectorAll(".theme").forEach(b => b.classList.toggle("active", b.dataset.theme === "evergreen"));
  card.classList.remove("noel", "frost", "placing"); card.classList.add("evergreen");
  stickerLayer.replaceChildren();
  selectedSticker = null;
  document.querySelectorAll("[data-sticker]").forEach(b => b.classList.remove("selected"));
  placementStatus.textContent = "No decoration selected";
  updateCard();
});

$("download").addEventListener("click", async () => {
  const button = $("download"), original = button.innerHTML;
  button.textContent = "Preparing your card…";
  try {
    if (typeof html2canvas !== "function") throw new Error("Export library unavailable");
    const canvas = await html2canvas(card, {scale: 2, backgroundColor: null, useCORS: true});
    const link = document.createElement("a");
    link.download = "merry-moments-christmas-card.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    button.textContent = "✓ Card downloaded!";
  } catch (error) {
    alert("Could not export right now. Please take a screenshot of the card preview.");
    button.innerHTML = original;
  }
  setTimeout(() => button.innerHTML = original, 1800);
});

const music = $("backgroundMusic"), musicToggle = $("music-toggle");
musicToggle.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      musicToggle.innerHTML = "♫ <span>Pause music</span>";
      musicToggle.setAttribute("aria-pressed", "true");
    } else {
      music.pause();
      musicToggle.innerHTML = "♫ <span>Play music</span>";
      musicToggle.setAttribute("aria-pressed", "false");
    }
  } catch (error) {
    placementStatus.textContent = "Add the music file to assets/music to enable playback.";
  }
});
music.addEventListener("ended", () => {
  musicToggle.innerHTML = "♫ <span>Play music</span>";
  musicToggle.setAttribute("aria-pressed", "false");
});
updateCard();