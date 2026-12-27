import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { runInNewContext } from "node:vm";
import test from "node:test";
import { load } from "cheerio";

const script = await readFile(new URL("../src/assets/image-lightbox.js", import.meta.url), "utf8");

function scenario({ supported = true, failOpen = false, responsive = false } = {}) {
  const origin = "https://example.test";
  const baseURI = `${origin}/blog/${randomUUID()}/`;
  const imagePath = `./${randomUUID()}.jpg`;
  const imageUrl = new URL(imagePath, baseURI).href;
  const alt = `Description ${randomUUID()}`;
  const width = 1920, height = 1080;
  const srcset = [384, 768, 1536].map((size) => `${origin}/assets/responsive/${randomUUID()}.webp ${size}w`).join(", ");
  const image = {
    currentSrc: `${origin}/assets/responsive/${randomUUID()}.webp`,
    getAttribute: (name) => ({ src: imagePath, alt, width: String(width), height: String(height) })[name],
    parentElement: responsive ? { matches: (selector) => selector === "picture", querySelector: () => ({ getAttribute: () => srcset }) } : null,
  };
  function element() {
    const listeners = new Map();
    const attributes = new Map();
    return {
      listeners, attributes,
      setAttribute(name, value) { attributes.set(name, value); },
      hasAttribute(name) { return attributes.has(name); },
      removeAttribute(name) { attributes.delete(name); if (name === "href") delete this.href; },
      addEventListener(name, callback) { listeners.set(name, callback); },
      emit(name, event) { listeners.get(name)?.(event); },
      focused: false,
      focus() { this.focused = true; },
    };
  }
  function link({ href = imageUrl, textContent = "", images = [image], attrs = [] } = {}) {
    const node = Object.assign(element(), {
      href, textContent,
      querySelectorAll: () => images,
      classList: new Set(),
    });
    for (const name of attrs) node.setAttribute(name, "");
    return node;
  }
  const matching = link();
  const ordinary = [
    link({ href: `${origin}/blog/${randomUUID()}/` }),
    link({ href: "https://other.example/photo.jpg" }),
    link({ textContent: "Read more" }),
    link({ images: [] }),
    link({ images: [image, image] }),
    link({ attrs: ["download"] }),
    link({ attrs: ["target"] }),
  ];
  const media = { children: [], replaceChildren(...children) { this.children = children; } };
  const dialog = Object.assign(element(), {
    id: "image-lightbox",
    open: false,
    querySelector: (selector) => selector === ".image-lightbox-media" ? media : null,
    close() { this.open = false; this.emit("close"); },
  });
  if (supported) dialog.showModal = function () {
    if (failOpen) throw new Error("Cannot open");
    this.open = true;
  };
  const document = {
    baseURI,
    getElementById: () => dialog,
    querySelectorAll: () => [matching, ...ordinary],
    createElement: (tag) => ({ tag, children: [], append(...children) { this.children.push(...children); } }),
  };
  runInNewContext(script, { document, window: { location: { origin } }, URL });
  function click(node = matching, options = {}) {
    const event = { button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...options };
    node.emit("click", event);
    return event.defaultPrevented;
  }
  return { dialog, media, matching, ordinary, image, imageUrl, alt, click, width, height, srcset };
}

test("linked inline images without optimized candidates use the original and restore focus on close", () => {
  const s = scenario();
  assert.equal(s.matching.attributes.get("aria-haspopup"), "dialog");
  assert.equal(s.matching.attributes.get("aria-controls"), s.dialog.id);
  assert.equal(s.matching.attributes.get("aria-label"), `View enlarged image: ${s.alt}`);
  assert.ok(s.matching.classList.has("image-lightbox-trigger"));
  assert.equal(s.media.children.length, 0);
  assert.equal(s.click(), true);
  assert.equal(s.dialog.open, true);
  assert.equal(s.media.children[0].src, s.imageUrl);
  assert.notEqual(s.media.children[0].src, s.image.currentSrc);
  assert.equal(s.media.children[0].alt, s.alt);
  s.dialog.emit("click", { target: s.media });
  assert.equal(s.dialog.open, true);
  s.dialog.emit("click", { target: s.dialog });
  assert.equal(s.dialog.open, false);
  assert.equal(s.media.children.length, 0);
  assert.equal(s.matching.focused, true);
});

test("enlarged previews reuse optimized candidates with modal-specific sizing and original fallback", () => {
  const s = scenario({ responsive: true });
  assert.equal(s.media.children.length, 0);
  assert.equal(s.click(), true);
  const picture = s.media.children[0];
  assert.equal(picture.tag, "picture");
  const [source, img] = picture.children;
  assert.equal(source.type, "image/webp");
  assert.equal(source.srcset, s.srcset);
  assert.match(source.sizes, /100vw/);
  assert.match(source.sizes, /100vh/);
  assert.equal(img.src, s.imageUrl);
  assert.equal(img.width, s.width);
  assert.equal(img.height, s.height);
  assert.equal(img.alt, s.alt);
  s.dialog.close();
  assert.equal(s.media.children.length, 0);
});

test("ordinary links, modified clicks, and unavailable dialogs retain normal navigation", () => {
  const s = scenario();
  for (const link of s.ordinary) {
    assert.equal(link.classList.has("image-lightbox-trigger"), false);
    assert.equal(s.click(link), false);
  }
  for (const options of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }]) {
    s.click(s.matching, options);
    assert.equal(s.dialog.open, false);
  }
  const unsupported = scenario({ supported: false });
  assert.equal(unsupported.matching.classList.has("image-lightbox-trigger"), false);
  assert.equal(unsupported.click(), false);
  const failed = scenario({ failOpen: true });
  assert.equal(failed.click(), false);
  assert.equal(failed.media.children.length, 0);
});

test("authored self-linked Markdown images render as original-file links with one WebC dialog", async () => {
  const sourceRoot = path.resolve("src/content/posts");
  let examples = 0;
  const exercisedAlignments = new Set();
  for (const file of (await readdir(sourceRoot, { recursive: true })).filter((name) => name.endsWith("index.md"))) {
    const markdown = await readFile(path.join(sourceRoot, file), "utf8");
    const links = [...markdown.matchAll(/^\[!\[[^\]\n]+\]\((\.\/[^)\n]+)\)\]\(\1\)$/gm)];
    if (!links.length) continue;
    examples += links.length;
    const slug = path.basename(path.dirname(file));
    const $ = load(await readFile(path.join("_site", "blog", slug, "index.html"), "utf8"));
    const figures = [...markdown.matchAll(/<figure class="image-preview image-preview--(left|right|center)">\s+\[!\[[^\]\n]+\]\((\.\/[^)\n]+)\)\]\(\2\)\s+<\/figure>/g)];
    for (const [, alignment, src] of figures) {
      exercisedAlignments.add(alignment);
      const figure = $(`.prose-content > figure.image-preview.image-preview--${alignment}`).filter((_, node) => $(node).find("img").attr("src") === src);
      assert.equal(figure.length, 1, `aligned figure for ${src}`);
      assert.equal(figure.find("a").attr("href"), src);
      assert.ok(figure.find("img").attr("alt")?.trim());
      if (alignment !== "center") {
        assert.equal(figure.next().prop("tagName"), "P", "following text can wrap beside the image");
      }
    }
    const dialog = $("dialog#image-lightbox");
    assert.equal(dialog.length, 1);
    assert.ok(dialog.attr("aria-label"));
    assert.equal(dialog.find("form[method=dialog] button[type=submit]").length, 1);
    assert.equal(dialog.find("img").length, 0, "images are not preloaded");
    assert.equal(dialog.find("button").length, 1);
    assert.equal(dialog.find("a").length, 0);
    assert.equal(dialog.children().first().hasClass("image-lightbox-media"), true);
    assert.equal(dialog.children().last().hasClass("image-lightbox-actions"), true);
    assert.equal($("script[src='/assets/image-lightbox.js'][defer]").length, 1);
    for (const [, src] of links) {
      const image = $(".prose-content img").filter((_, img) => $(img).attr("src") === src).first();
      assert.equal(image.closest("a").attr("href"), src);
      assert.ok(image.attr("alt")?.trim());
    }
  }
  assert.deepEqual([...exercisedAlignments].sort(), ["center", "left", "right"]);
  assert.ok(examples > 0, "at least one authored example exercises the feature");
  assert.equal(await readFile(path.join("_site", "assets", "image-lightbox.js"), "utf8"), script);
});
