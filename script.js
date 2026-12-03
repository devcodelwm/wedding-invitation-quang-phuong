const calendar = document.getElementById("calendar");
const firstWeekday = 0;
const daysInDecember = 31;

for (let blank = 0; blank < firstWeekday; blank++) {
  calendar.appendChild(document.createElement("span"));
}
for (let day = 1; day <= daysInDecember; day++) {
  const cell = document.createElement("span");
  cell.textContent = day;
  if (day === 26) cell.classList.add("marked");
  calendar.appendChild(cell);
}

const weddingDate = new Date("2025-12-26T18:00:00+07:00").getTime();
function updateCountdown() {
  const remaining = Math.max(0, weddingDate - Date.now());
  document.getElementById("days").textContent = Math.floor(remaining / 86400000).toString().padStart(2, "0");
  document.getElementById("hours").textContent = Math.floor(remaining / 3600000 % 24).toString().padStart(2, "0");
  document.getElementById("minutes").textContent = Math.floor(remaining / 60000 % 60).toString().padStart(2, "0");
  document.getElementById("seconds").textContent = Math.floor(remaining / 1000 % 60).toString().padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

function showConfirmation(event) {
  event.preventDefault();
  const toast = document.getElementById("toast");
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3000);
}

document.getElementById("rsvp-form").addEventListener("submit", showConfirmation);
document.getElementById("wishes-form").addEventListener("submit", showConfirmation);

const giftDetails = document.getElementById("gift-details");
document.getElementById("gift-box").addEventListener("click", () => {
  giftDetails.hidden = false;
});
document.getElementById("gift-close").addEventListener("click", () => {
  giftDetails.hidden = true;
});

const musicButton = document.getElementById("music-button");
const audio = new Audio("music.mp3");
audio.preload = "metadata";
audio.loop = true;
audio.autoplay = true;
audio.volume = 0.72;
const startMusic = () => {
  if (!audio.paused) return;
  audio.play().then(() => musicButton.classList.add("playing")).catch(() => {});
};
startMusic();
window.addEventListener("pointerdown", startMusic, { once: true, passive: true });
window.addEventListener("keydown", startMusic, { once: true });
musicButton.addEventListener("click", () => {
  if (audio.paused) {
    startMusic();
  } else {
    audio.pause();
    musicButton.classList.remove("playing");
  }
});

// Keep the photo wall immersive without navigating away from the invitation.
const lightbox = document.createElement("div");
lightbox.className = "gallery-lightbox";
lightbox.innerHTML = '<button type="button" class="lightbox-prev" aria-label="Ảnh trước">‹</button><img alt="Ảnh kỷ niệm phóng to"><button type="button" class="lightbox-next" aria-label="Ảnh tiếp theo">›</button><button type="button" class="lightbox-close" aria-label="Đóng ảnh">×</button>';
document.body.appendChild(lightbox);
const lightboxImage = lightbox.querySelector("img");
const galleryImages = [...document.querySelectorAll(".gallery img")];
let lightboxIndex = 0;
const closeLightbox = () => lightbox.classList.remove("is-open");
const showGalleryImage = (index) => {
  if (!galleryImages.length) return;
  lightboxIndex = (index + galleryImages.length) % galleryImages.length;
  const image = galleryImages[lightboxIndex];
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  lightbox.classList.add("is-open");
};
galleryImages.forEach((image, index) => {
  image.addEventListener("click", () => {
    showGalleryImage(index);
  });
});
const galleryLink = document.querySelector(".gallery-link");
galleryLink?.addEventListener("click", (event) => {
  event.preventDefault();
  showGalleryImage(0);
});
lightbox.querySelector(".lightbox-prev").addEventListener("click", (event) => {
  event.stopPropagation();
  showGalleryImage(lightboxIndex - 1);
});
lightbox.querySelector(".lightbox-next").addEventListener("click", (event) => {
  event.stopPropagation();
  showGalleryImage(lightboxIndex + 1);
});
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox || event.target.classList.contains("lightbox-close")) closeLightbox();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showGalleryImage(lightboxIndex - 1);
  if (event.key === "ArrowRight") showGalleryImage(lightboxIndex + 1);
});

// Reveal content as it enters the viewport, matching the sample's gentle
// fade/slide rhythm while respecting reduced-motion preferences.
const revealTargets = document.querySelectorAll(
  ".party-card, .gallery img, .guestbook-card, .gift-box, .rsvp-content"
);
revealTargets.forEach((element) => element.classList.add("reveal-target"));
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  revealTargets.forEach((element) => revealObserver.observe(element));
}
