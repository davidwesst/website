(() => {
  const dialog = document.getElementById("image-lightbox");
  if (typeof dialog?.showModal !== "function") return;

  const media = dialog.querySelector(".image-lightbox-media");
  let trigger = null;

  // Standard linked Markdown images opt in when their link and original image
  // point to the same local asset. Use the responsive candidates when available.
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
    link.setAttribute("aria-label", `View enlarged image: ${alt}`);

    link.addEventListener("click", (event) => {
      // Retain ordinary link behavior for modified clicks and unsupported cases.
      if (event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;

      const fullImage = document.createElement("img");
      fullImage.alt = alt;
      // Reuse the build's optimized candidates, but size them for the modal
      // rather than the small inline preview. The original remains the fallback.
      const inlineSource = image.parentElement?.matches("picture")
        ? image.parentElement.querySelector("source[type='image/webp']") : null;
      const srcset = inlineSource?.getAttribute("srcset");
      const width = Number(image.getAttribute("width"));
      const height = Number(image.getAttribute("height"));
      if (srcset && width > 0 && height > 0) {
        const picture = document.createElement("picture");
        const optimized = document.createElement("source");
        optimized.type = "image/webp";
        optimized.srcset = srcset;
        optimized.sizes = `min(${width}px, calc(100vw - 3.5rem), calc((100vh - 7rem) * ${width / height}))`;
        fullImage.width = width;
        fullImage.height = height;
        picture.append(optimized, fullImage);
        fullImage.src = source.href;
        media.replaceChildren(picture);
      } else {
        fullImage.src = source.href;
        media.replaceChildren(fullImage);
      }
      try {
        dialog.showModal();
      } catch {
        media.replaceChildren();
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
    trigger?.focus({ preventScroll: true });
    trigger = null;
  });
})();
