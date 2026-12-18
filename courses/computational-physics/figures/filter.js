const N = 128;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function transform(re, im, sign) {
  const outRe = Array.from({ length: N }, () => 0);
  const outIm = Array.from({ length: N }, () => 0);
  for (let n = 0; n < N; n++) {
    for (let k = 0; k < N; k++) {
      const angle = (sign * 2 * Math.PI * k * n) / N;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      outRe[n] += re[k] * c - im[k] * s;
      outIm[n] += re[k] * s + im[k] * c;
    }
  }
  return [outRe, outIm];
}

function rms(a, b) {
  let total = 0;
  for (let i = 0; i < N; i++) total += (a[i] - b[i]) ** 2;
  return Math.sqrt(total / N);
}

export default function mount(root) {
  const random = mulberry32(4);
  const clean = Array.from(
    { length: N },
    (_, k) =>
      Math.sin((2 * Math.PI * 3 * k) / N) +
      0.5 * Math.sin((2 * Math.PI * 5 * k) / N),
  );
  const noisy = clean.map((v) => v + 2 * random() - 1);
  const [specRe, specIm] = transform(
    noisy,
    Array.from({ length: N }, () => 0),
    -1,
  );

  root.innerHTML = `
    <label>Cutoff = <output></output> Hz
      <input type="range" min="1" max="40" step="1" value="5"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -2.4 1 4.8" preserveAspectRatio="none" role="img" aria-label="Noisy signal and its filtered version">
          <path class="axis" d="M0 0H1"/>
          <path class="curve"/>
          <path class="exact"/>
          <path class="warm"/>
        </svg>
        <figcaption>Noisy signal (thin), true signal (dashed), filtered signal (bold).</figcaption>
      </figure>
      <figure>
        <svg viewBox="-0.5 -45 41 46" preserveAspectRatio="none" role="img" aria-label="Spectrum of the noisy signal">
          <path class="axis" d="M-0.5 0H40.5"/>
          <path class="cool"/>
          <path class="warm kept"/>
        </svg>
        <figcaption>Strength of each frequency. Bold bars are kept.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const path = (values) =>
    `M${values.map((v, k) => `${k / (N - 1)},${-v}`).join(" ")}`;
  const sizes = Array.from(
    { length: 41 },
    (_, n) => Math.hypot(specRe[n], specIm[n]) / 2,
  );
  root.querySelector(".curve").setAttribute("d", path(noisy));
  root.querySelector(".exact").setAttribute("d", path(clean));

  function draw() {
    const cutoff = Number(slider.value);
    const keepRe = specRe.map((v, n) => (Math.min(n, N - n) <= cutoff ? v : 0));
    const keepIm = specIm.map((v, n) => (Math.min(n, N - n) <= cutoff ? v : 0));
    const [back] = transform(keepRe, keepIm, 1);
    const filtered = back.map((v) => v / N);
    root.querySelector(".warm").setAttribute("d", path(filtered));
    root
      .querySelector(".cool")
      .setAttribute("d", sizes.map((h, n) => `M${n} 0V${-h}`).join(""));
    root
      .querySelector(".kept")
      .setAttribute(
        "d",
        sizes.map((h, n) => (n <= cutoff ? `M${n} 0V${-h}` : "")).join(""),
      );
    root.querySelector("output").textContent = cutoff;
    root.querySelector(".readout").innerHTML =
      `Error before <b class="cool">${rms(noisy, clean).toFixed(2)}</b>, after <b class="warm">${rms(filtered, clean).toFixed(2)}</b>`;
  }
  slider.addEventListener("input", draw);
  draw();
}
