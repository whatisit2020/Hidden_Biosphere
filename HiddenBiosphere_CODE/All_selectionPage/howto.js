
"use strict";

/* 사용법 화면 열기 */
const guideModal = document.getElementById("guide-modal");
const guidePanel = guideModal.querySelector(".guide-panel");
const guideList = guideModal.querySelector(".guide-list");
const openGuideButton = document.getElementById("openGuide");
const closeGuideButton = document.getElementById("closeGuide");
const guideOverlay = document.getElementById("guideOverlay");
let guidePreviousFocus = null;

function openGuide() {
  guidePreviousFocus = document.activeElement;
  guideModal.classList.add("is-open");
  guideModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("references-open");
  guideList.scrollTop = 0;
  closeGuideButton.focus();
}

function closeGuide() {
  guideModal.classList.remove("is-open");
  guideModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("references-open");
  if (guidePreviousFocus && typeof guidePreviousFocus.focus === "function") {
    guidePreviousFocus.focus();
  }
}

/* 버튼 및 키보드 */
openGuideButton.addEventListener("click", openGuide);
closeGuideButton.addEventListener("click", closeGuide);
guideOverlay.addEventListener("click", closeGuide);

document.addEventListener("keydown", (event) => {
  if (!guideModal.classList.contains("is-open")) return;

  if (event.key === "Escape") {
    closeGuide();
    return;
  }

  if (event.key !== "Tab") return;

  const focusable = Array.from(
    guidePanel.querySelectorAll(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    )
  );

  if (!focusable.length) {
    event.preventDefault();
    guidePanel.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

/* 이미지가 준비되면 안내 영역에 표시 */
document.querySelectorAll(".guide-image").forEach((image) => {
  const markReady = () => {
    if (image.naturalWidth > 0) {
      image.parentElement.classList.add("is-ready");
    }
  };

  image.addEventListener("load", markReady);
  if (image.complete) markReady();
});
