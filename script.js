const calendar = document.getElementById("calendar");
const SUPABASE_URL = "https://dsudcgdkmswtuizxnmsx.supabase.co";
const SUPABASE_KEY = "sb_publishable_TGsACZGon5iVAI4us9f5mQ_aHLR2vq8";
const supabaseClient = window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY);

const paperCurtain = document.getElementById("paper-curtain");
const openPaperCurtain = async () => {
  if (!paperCurtain || paperCurtain.dataset.openStarted) return;
  paperCurtain.dataset.openStarted = "1";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    paperCurtain.classList.add("open");
    return;
  }
  const cover = document.querySelector(".cover-photo");
  const coverReady = cover?.complete && cover.naturalWidth
    ? cover.decode?.().catch(() => {})
    : new Promise((resolve) => cover?.addEventListener("load", resolve, { once: true }));
  const fontsReady = document.fonts?.ready || Promise.resolve();
  const safetyLimit = new Promise((resolve) => window.setTimeout(resolve, 1800));
  await Promise.race([Promise.all([coverReady, fontsReady]), safetyLimit]);
  paperCurtain.classList.add("open");
};
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", openPaperCurtain, { once: true });
} else {
  openPaperCurtain();
}
window.addEventListener("load", openPaperCurtain, { once: true });

const firstWeekday = 1;
const daysInDecember = 31;

for (let blank = 0; blank < firstWeekday; blank++) {
  calendar.appendChild(document.createElement("span"));
}
for (let day = 1; day <= daysInDecember; day++) {
  const cell = document.createElement("span");
  cell.textContent = day;
  if (day === 19) cell.classList.add("marked");
  calendar.appendChild(cell);
}

async function showConfirmation(event) {
  event.preventDefault();
  const form = event.currentTarget;
  let payload;

  if (form.id === "rsvp-form") {
    const inputs = form.querySelectorAll("input");
    const selects = form.querySelectorAll("select");
    payload = {
      name: inputs[0]?.value.trim() || "",
      phone: inputs[1]?.value.trim() || "",
      attendance: form.querySelector('input[name="attending"]:checked')?.parentElement.textContent.trim() || "",
      party: selects[0]?.value || "",
      guests: selects[1]?.value || "",
      message: form.querySelector("textarea")?.value.trim() || ""
    };
  } else if (form.id === "wishes-form") {
    const inputs = form.querySelectorAll("input, textarea");
    payload = {
      name: inputs[0]?.value.trim() || "",
      message: inputs[1]?.value.trim() || ""
    };
  }

  let saved = false;
  if (supabaseClient) {
    const table = form.id === "rsvp-form" ? "rsvps" : "wishes";
    const { error } = await supabaseClient.from(table).insert(payload);
    saved = !error;
    if (error) console.error("Supabase insert failed:", error);
  }
  if (!saved) {
    const stored = JSON.parse(localStorage.getItem("weddingInvitationData") || '{"rsvps":[],"wishes":[]}');
    const localPayload = { ...payload, createdAt: new Date().toISOString() };
    stored[form.id === "rsvp-form" ? "rsvps" : "wishes"].unshift(localPayload);
    localStorage.setItem("weddingInvitationData", JSON.stringify(stored));
  }
  form.reset();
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

document.querySelectorAll(".download-qr").forEach((link) => {
  link.addEventListener("click", async (event) => {
    event.preventDefault();
    try {
      const response = await fetch(link.href);
      if (!response.ok) throw new Error("Không tải được ảnh QR");
      const blobUrl = URL.createObjectURL(await response.blob());
      const downloadLink = document.createElement("a");
      downloadLink.href = blobUrl;
      downloadLink.download = link.getAttribute("download");
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      window.alert("Không thể tải ảnh QR. Vui lòng thử lại.");
    }
  });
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
  ".party-card, .gallery img, .portrait, .guestbook-card, .gift-box, .rsvp-content"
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

// Entrance animations matching the reference invitation's scroll effects.
const motionGroups = [
  [".cover h1, .cover-date, .cover-script", "fadeInUp", 0.12],
  [".section-title, .fine-line, .couple-quote", "fadeInUp", 0.08],
  [".parents .family-groom, .parents .family-bride", "fadeInUp", 0],
  [".crest", "zoomIn", 0],
  [".overline, .guest-title, .invite-copy", "fadeInUp", 0.08],
  [".couple-names h2:first-child", "fadeInLeft", 0],
  [".couple-names h2:last-child", "fadeInRight", 0],
  [".couple-names > span", "zoomIn", 0],
  [".wedding-day", "fadeInUp", 0],
  [".calendar-title .year, .calendar-title h2", "fadeInDown", 0.08],
  [".weekdays, .days", "fadeInUp", 0],
  [".schedule article", "fadeInUp", 0],
  [".party-card", "fadeInUp", 0],
  [".party-caption, .memories-heading, .memories-copy, .thank-you", "fadeInUp", 0],
  [".gift-box", "bounceIn", 0],
  [".rsvp-content", "fadeInUp", 0]
];
const motionTargets = [];
motionGroups.forEach(([selector, animation, delay]) => {
  document.querySelectorAll(selector).forEach((element, index) => {
    element.classList.add("motion-target");
    element.style.setProperty("--motion-animation", animation);
    element.style.setProperty("--motion-delay", `${delay + index * 0.08}s`);
    motionTargets.push(element);
  });
});
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
  motionTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  const motionObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
  motionTargets.forEach((element) => motionObserver.observe(element));
}
