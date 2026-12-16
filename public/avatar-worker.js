// public/avatar-worker.js
self.addEventListener("message", async (e) => {
  const { seed, style, size } = e.data;

  try {
    // Import dicebear in worker
    importScripts(
      "https://cdn.jsdelivr.net/npm/@dicebear/core@9/dist/index.min.js"
    );

    const avatar = createAvatar(style, {
      seed,
      size,
      backgroundColor: ["transparent"],
    });

    const svg = avatar.toString();
    self.postMessage({ success: true, svg, seed });
  } catch (error) {
    self.postMessage({ success: false, error: error.message, seed });
  }
});
