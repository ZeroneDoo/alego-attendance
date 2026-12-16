(async () => {
  if (location.pathname !== "/attendance" || document.querySelector("dialog[open]")) {
    throw new Error("Buka matriks absensi QA dan tutup dialog terlebih dahulu.");
  }
  const button = document.querySelector('main table tbody button');
  if (!button) throw new Error("Siapkan satu catatan absensi QA.");
  async function expect(check, label) {
    const limit = performance.now() + 10000;
    while (!check()) {
      if (performance.now() > limit) throw new Error(label);
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
  }
  button.focus();
  button.click();
  await expect(() => document.activeElement.closest('dialog[open]'), "Fokus tidak masuk ke dialog");
  const dialog = document.querySelector('dialog[open]');
  dialog.querySelector('button[aria-label="Tutup"]').click();
  await expect(() => !dialog.isConnected && document.activeElement === button, "Fokus tidak kembali");
  return true;
})()
