(() => {
  const dialog = document.getElementById("image-lightbox");
  if (typeof dialog?.showModal !== "function") return;

  const media = dialog.querySelector(".image-lightbox-media");
  const original = dialog.querySelector(".image-lightbox-original");
  let trigger = null;

  // Standard linked Markdown images opt in when their link and original image
  // point to the same local asset. Never use currentSrc (a responsive derivative).
  for (const link of document.querySelectorAll(".prose-content a[href]")) {
    if (link.hasAttribute("download") || link.hasAttribute("target") || link.textContent.trim()) continue;
    const images = link.querySelectorAll("img");
    if (images.length !== 1) continue;
    const image = images[0];
    const src = image.getAttribute("src");
    const alt = image.getAttribute("alt")?.trim();
    if (!src || !alt) continue;

    let destination, source;
    try {
      destination = new URL(link.href);
      source = new URL(src, document.baseURI);
    } catch {
      continue;
    }
    if (source.origin !== window.location.origin ||
        !/^https?:$/.test(source.protocol) ||
        !/\.(?:gif|jpe?g|png|webp)$/i.test(source.pathname) ||
        source.href !== destination.href) continue;

    link.classList.add("image-lightbox-trigger");
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", dialog.id);
    link.setAttribute("aria-label", `View full-size image: ${alt}`);

    link.addEventListener("click", (event) => {
      // Retain ordinary link behavior for modified clicks and unsupported cases.
      if (event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;

      const fullImage = document.createElement("img");
      fullImage.alt = alt;
      fullImage.src = source.href;
      media.replaceChildren(fullImage);
      original.href = source.href;
      try {
        dialog.showModal();
      } catch {
        media.replaceChildren();
        original.removeAttribute("href");
        return;
      }
      trigger = link;
      event.preventDefault();
    });
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    media.replaceChildren();
    original.removeAttribute("href");
    trigger?.focus({ preventScroll: true });
    trigger = null;
  });
})();
