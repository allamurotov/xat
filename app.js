/* ==========================================================================
   CONFIG — Barcha matnlar, parol va rasm shu yerdan boshqariladi
   ========================================================================== */
const CONFIG = {
  passcode: "21122024", // 21.12.2024
  recipientEnvelope: "Ozodaga",
  sealMonogram: "O",
  greeting: "Azada, Janm",
  paragraphs: [
    "Gahar bilen aydan yaman geplerim blen seni okeletdim. Bi mening xatayim, yuregingi agridish niyetim bolmadik, sanga azar berenim uchun chin yurekden gechr meni.",
    "Men seni Allah uchun soyyen. Sening erkeliklering, yanimda yash chagayani bolip durishing, ayniksa nerving chiqanda okelap otirib alishing manga dm dm yakya men hayotimi sensiz tasavur edip bilmeyen. 🥹",
    "Soz beryen: bindan biyanna seni hich achan okeletmeyen, sabrli sanga etibarli mehrli bolyan. Allah guvah bolsin sen mening yuregim deng yarmising, mening hayotimsing. 💫",
    "Yene bir merte gechr, erkamm. Sen bilen oten bir minutimi hich zada almashmayan sen men uchun asmanlara sig'mas derejede gadirlising. Seni chin yurekden soyyen ❤️",
  ],
  signature: "Sening soygiling Serdardan 😉",
  wrongHint: "Yadingdan chiqardingmiii 😡",
  portraitName: "Ozoda",
  photoIntervalMs: 5000,
  photos: [
    {
      src: "assets/photo-1.jpg",
      position: "50% 35%",
      caption: "Sachingdaki gul yani nafis va go'zalsing 🌸",
    },
    {
      src: "assets/photo.jpg",
      position: "55% 15%",
      caption: "Dunyodagi ing ovadan tabassum",
    },
    {
      src: "assets/photo-2.jpg",
      position: "50% 32%",
      caption: "Gozlaringdaki mehr  mening ing uli baxtim ✨",
    },
    {
      src: "assets/photo-3.jpg",
      position: "50% 42%",
      caption: "Shu gulishing uchun hemme zada tayyarmen 🤍",
    },
    {
      src: "assets/photo-4.jpg",
      position: "50% 30%",
      caption: "Her bir qarashing yuregime ilham berye 💫",
    },
    {
      src: "assets/photo-5.jpg",
      position: "50% 50%",
      fullFrame: true,
      caption: "Ikki yurek, bir taqdir midami yonma yon ❤️",
    },
    {
      src: "assets/photo-6.jpg",
      position: "50% 50%",
      fullFrame: true,
      caption: "Giynalib dushen suratimiz 😅",
    },
  ],
};

/* ==========================================================================
   DOM ELEMENTS
   ========================================================================== */
const phoneFrame = document.getElementById("phoneFrame");
const bgCanvas = document.getElementById("bgCanvas");
const particleCanvas = document.getElementById("particleCanvas");
const bgCtx = bgCanvas.getContext("2d");
const pCtx = particleCanvas.getContext("2d");

const dateDisplay = document.getElementById("dateDisplay");
const digitSlots = Array.from(document.querySelectorAll(".digit-slot"));
const errorHint = document.getElementById("errorHint");
const keypad = document.getElementById("keypad");

const waxSealWrap = document.getElementById("waxSealWrap");
const envelopeRecipient = document.getElementById("envelopeRecipient");
const waxMonogramL = document.getElementById("waxMonogramL");
const waxMonogramR = document.getElementById("waxMonogramR");

const letterCard = document.getElementById("letterCard");
const letterContent = document.getElementById("letterContent");
const letterGreeting = document.getElementById("letterGreeting");
const letterBody = document.getElementById("letterBody");
const letterSignature = document.getElementById("letterSignature");
const letterActionWrap = document.getElementById("letterActionWrap");
const continueBtn = document.getElementById("continueBtn");

const heartCaption = document.getElementById("heartCaption");
const portraitStage = document.getElementById("portraitStage");
const portraitPhotoWrap = document.getElementById("portraitPhotoWrap");
const portraitPhotoEls = [
  document.getElementById("portraitPhoto0"),
  document.getElementById("portraitPhoto1"),
  document.getElementById("portraitPhoto2"),
  document.getElementById("portraitPhoto3"),
  document.getElementById("portraitPhoto4"),
  document.getElementById("portraitPhoto5"),
  document.getElementById("portraitPhoto6"),
];
const portraitTransitionGlow = document.getElementById("portraitTransitionGlow");
const portraitCaption = document.getElementById("portraitCaption");
const portraitNameEl = document.getElementById("portraitName");
const portraitSubtitle = document.getElementById("portraitSubtitle");
const portraitDots = Array.from(document.querySelectorAll(".portrait-dot"));

/* Apply Config Values */
envelopeRecipient.textContent = CONFIG.recipientEnvelope;
waxMonogramL.textContent = CONFIG.sealMonogram;
waxMonogramR.textContent = CONFIG.sealMonogram;
portraitNameEl.textContent = CONFIG.portraitName;

/* Populate Envelope Liner Constellation Stars */
function populateLinerStars(groupId, count, w, h) {
  const g = document.getElementById(groupId);
  if (!g) return;
  for (let i = 0; i < count; i++) {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", (Math.random() * w).toFixed(1));
    c.setAttribute("cy", (Math.random() * h).toFixed(1));
    c.setAttribute("r", (0.5 + Math.random() * 1.4).toFixed(2));
    c.setAttribute("opacity", (0.35 + Math.random() * 0.65).toFixed(2));
    g.appendChild(c);
  }
}
populateLinerStars("linerStars", 95, 400, 240);
populateLinerStars("flapStars", 55, 400, 200);

/* ==========================================================================
   CANVAS SIZING & 3D BACKGROUND STARFIELD
   ========================================================================== */
let cw = 0;
let ch = 0;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

const bokehDots = [];
const skyStars3D = [];
let cosmosMix = 0; // 0 = silk bokeh, 1 = 3D starry cosmos
let targetCosmosMix = 0;

// Smooth pointer parallax (-1 .. 1)
let pointerX = 0;
let pointerY = 0;
let smoothPointerX = 0;
let smoothPointerY = 0;

phoneFrame.addEventListener("pointermove", (e) => {
  const rect = phoneFrame.getBoundingClientRect();
  pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
  pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
});

phoneFrame.addEventListener("pointerleave", () => {
  pointerX = 0;
  pointerY = 0;
});

/* Pre-rendered glow sprite for smooth 60fps star & heart rendering */
function createGlowSprite(r, g, b) {
  const size = 32;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(255, 255, 255, 1)`);
  grad.addColorStop(0.25, `rgba(${r}, ${g}, ${b}, 0.85)`);
  grad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.22)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

const spritePink = createGlowSprite(255, 198, 222);
const spriteWarm = createGlowSprite(255, 238, 205);
const spriteCool = createGlowSprite(215, 232, 255);

function initBgEntities() {
  bokehDots.length = 0;
  for (let i = 0; i < 34; i++) {
    bokehDots.push({
      x: Math.random() * cw,
      y: Math.random() * ch,
      r: 1.8 + Math.random() * 4.5,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.08 - Math.random() * 0.22,
      alpha: 0.08 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
    });
  }

  skyStars3D.length = 0;
  for (let i = 0; i < 320; i++) {
    skyStars3D.push({
      // Normalized 3D space around center
      x: (Math.random() - 0.5) * 2.4,
      y: (Math.random() - 0.5) * 2.4,
      z: 0.1 + Math.random() * 1.4,
      speedZ: 0.0014 + Math.random() * 0.0022,
      size: 0.8 + Math.random() * 1.9,
      twinkleSpeed: 0.9 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.62,
    });
  }
}

function resizeCanvases() {
  const rect = phoneFrame.getBoundingClientRect();
  cw = rect.width;
  ch = rect.height;
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  phoneFrame.style.setProperty("--frame-w", `${cw}px`);
  phoneFrame.style.setProperty("--frame-h", `${ch}px`);

  [bgCanvas, particleCanvas].forEach((canvas) => {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
  });

  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  initBgEntities();
}

resizeCanvases();
window.addEventListener("resize", resizeCanvases);

function renderBackground(timeSec) {
  bgCtx.clearRect(0, 0, cw, ch);
  cosmosMix += (targetCosmosMix - cosmosMix) * 0.03;
  smoothPointerX += (pointerX - smoothPointerX) * 0.05;
  smoothPointerY += (pointerY - smoothPointerY) * 0.05;

  // Bokeh dust (for lock & envelope phases)
  const bokehMult = 1 - cosmosMix * 0.8;
  if (bokehMult > 0.02) {
    for (const d of bokehDots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -10) d.y = ch + 10;
      if (d.x < -10) d.x = cw + 10;
      if (d.x > cw + 10) d.x = -10;

      const pulse = 0.75 + 0.25 * Math.sin(timeSec * 1.2 + d.phase);
      const a = d.alpha * pulse * bokehMult;
      const grad = bgCtx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 2);
      grad.addColorStop(0, `rgba(245, 232, 204, ${a})`);
      grad.addColorStop(1, "rgba(245, 232, 204, 0)");
      bgCtx.fillStyle = grad;
      bgCtx.beginPath();
      bgCtx.arc(d.x, d.y, d.r * 2, 0, Math.PI * 2);
      bgCtx.fill();
    }
  }

  // 3D moving cosmic starfield
  if (cosmosMix > 0.01) {
    const cx = cw * 0.5;
    const cy = ch * 0.45;
    // Gentle automatic 3D camera sway + pointer parallax
    const camX = Math.sin(timeSec * 0.28) * 0.08 + smoothPointerX * 0.09;
    const camY = Math.cos(timeSec * 0.22) * 0.06 + smoothPointerY * 0.09;

    for (const s of skyStars3D) {
      s.z -= s.speedZ;
      if (s.z <= 0.06) {
        s.x = (Math.random() - 0.5) * 2.4;
        s.y = (Math.random() - 0.5) * 2.4;
        s.z = 1.45;
      }

      const depthFactor = 0.65 / s.z;
      const sx = cx + (s.x - camX) * cw * 0.55 * depthFactor;
      const sy = cy + (s.y - camY) * ch * 0.55 * depthFactor;

      if (sx < -20 || sx > cw + 20 || sy < -20 || sy > ch + 20) continue;

      const fadeInZ = Math.min(1, (1.45 - s.z) * 2.4);
      const fadeNearZ = Math.min(1, (s.z - 0.06) * 4);
      const twinkle = 0.6 + 0.4 * Math.sin(timeSec * s.twinkleSpeed + s.phase);
      const alpha = Math.min(0.95, fadeInZ * fadeNearZ * twinkle * cosmosMix * (0.4 + depthFactor * 0.35));
      const r = Math.max(0.6, s.size * Math.min(2.1, depthFactor * 0.85));

      bgCtx.globalAlpha = alpha;
      bgCtx.drawImage(s.warm ? spriteWarm : spriteCool, sx - r * 2, sy - r * 2, r * 4, r * 4);
    }
    bgCtx.globalAlpha = 1;
  }
}

/* ==========================================================================
   STAGE 1: PASSCODE LOCK LOGIC
   ========================================================================== */
let enteredDigits = [];
let isInputLocked = false;
let currentStage = "LOCKED";

function updateDateDisplay() {
  digitSlots.forEach((slot, idx) => {
    const val = enteredDigits[idx];
    slot.textContent = val !== undefined ? val : "";
    slot.classList.toggle("filled", val !== undefined);
    slot.classList.toggle("active", idx === enteredDigits.length && !isInputLocked);
  });
}

function handleDigit(digit) {
  if (isInputLocked || currentStage !== "LOCKED") return;
  if (enteredDigits.length >= 8) return;

  errorHint.classList.remove("visible");
  dateDisplay.classList.remove("error");

  enteredDigits.push(digit);
  updateDateDisplay();

  if (enteredDigits.length === 8) {
    validatePasscode();
  }
}

function handleBackspace() {
  if (isInputLocked || currentStage !== "LOCKED") return;
  if (enteredDigits.length === 0) return;

  errorHint.classList.remove("visible");
  dateDisplay.classList.remove("error");
  enteredDigits.pop();
  updateDateDisplay();
}

function validatePasscode() {
  const code = enteredDigits.join("");
  if (code === CONFIG.passcode) {
    isInputLocked = true;
    currentStage = "UNLOCKING";
    updateDateDisplay();
    startEnvelopeSequence();
  } else {
    isInputLocked = true;
    dateDisplay.classList.add("shake", "error");
    errorHint.textContent = CONFIG.wrongHint;
    errorHint.classList.add("visible");

    setTimeout(() => {
      dateDisplay.classList.remove("shake");
    }, 480);

    setTimeout(() => {
      enteredDigits = [];
      isInputLocked = false;
      dateDisplay.classList.remove("error");
      updateDateDisplay();
    }, 950);
  }
}

keypad.addEventListener("click", (e) => {
  const btn = e.target.closest(".key-btn");
  if (!btn) return;
  const key = btn.dataset.key;
  if (key === "backspace") {
    handleBackspace();
  } else if (key !== undefined) {
    handleDigit(key);
  }
});

window.addEventListener("keydown", (e) => {
  if (currentStage !== "LOCKED") return;
  if (/^[0-9]$/.test(e.key)) {
    handleDigit(e.key);
    const btn = keypad.querySelector(`[data-key="${e.key}"]`);
    if (btn) {
      btn.classList.add("pressed");
      setTimeout(() => btn.classList.remove("pressed"), 140);
    }
  } else if (e.key === "Backspace") {
    handleBackspace();
  }
});

updateDateDisplay();

/* ==========================================================================
   STAGE 2 & 3: ENVELOPE OPENING & LETTER TYPING
   ========================================================================== */
function startEnvelopeSequence() {
  setTimeout(() => {
    phoneFrame.classList.add("phase-center");
  }, 220);

  setTimeout(() => {
    waxSealWrap.classList.add("cracking");
  }, 1150);

  setTimeout(() => {
    phoneFrame.classList.add("phase-open");
  }, 1750);

  setTimeout(() => {
    phoneFrame.classList.add("phase-letter");
    currentStage = "LETTER_TYPING";
  }, 2950);

  setTimeout(() => {
    typeLetterContent();
  }, 3750);
}

function scrollLetterToBottom() {
  if (!letterContent) return;
  letterContent.scrollTop = letterContent.scrollHeight;
}

function typeText(element, text, speedMs) {
  return new Promise((resolve) => {
    const chars = Array.from(text);
    let i = 0;
    function step() {
      if (i < chars.length) {
        element.textContent += chars[i];
        i++;
        scrollLetterToBottom();
        setTimeout(step, speedMs);
      } else {
        resolve();
      }
    }
    step();
  });
}

async function typeLetterContent() {
  letterGreeting.textContent = "";
  letterBody.innerHTML = "";
  letterSignature.textContent = "";
  if (letterContent) letterContent.scrollTop = 0;

  await typeText(letterGreeting, CONFIG.greeting, 52);
  await wait(240);

  for (const paraText of CONFIG.paragraphs) {
    const p = document.createElement("p");
    p.className = "letter-para";
    letterBody.appendChild(p);
    await typeText(p, paraText, 24);
    await wait(220);
  }

  await typeText(letterSignature, CONFIG.signature, 38);
  await wait(260);

  currentStage = "LETTER_READY";
  letterActionWrap.classList.add("visible");
  scrollLetterToBottom();
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/* ==========================================================================
   STAGE 4 & 5: 3D PARTICLE ENGINE (LETTER -> HEARTS -> 3D HEART -> 3D PORTRAIT)
   ========================================================================== */
let particleMode = "IDLE"; // IDLE | DISSOLVE | SWIRL_TO_HEART | HEART | SWIRL_TO_PORTRAIT | PORTRAIT
let modeStartTime = 0;

const particles = [];
const floatingHearts = [];
const transitionSparks = [];
let portraitLoaded = false;
let currentPhotoIndex = 0;
let photoCycleTimer = null;

/* Preload and decode all portrait photos so transitions are instant & flicker-free */
function preloadPortraitPhotos() {
  portraitPhotoEls.forEach((el, idx) => {
    const item = CONFIG.photos[idx];
    if (!el || !item) return;

    const markReady = () => {
      if (idx === 0) portraitLoaded = true;
      if (typeof el.decode === "function") {
        el.decode().catch(() => {});
      }
    };

    if (el.complete && el.naturalWidth > 0) {
      markReady();
    } else {
      el.addEventListener("load", markReady, { once: true });
    }
  });
}
preloadPortraitPhotos();

function spawnTransitionSparks() {
  const cx = cw * 0.5;
  const cy = ch * 0.41;
  const rx = cw * 0.32;
  const ry = ch * 0.25;

  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const startDist = 0.72 + Math.random() * 0.35;
    const speed = 0.9 + Math.random() * 1.9;
    transitionSparks.push({
      x: cx + Math.cos(angle) * rx * startDist,
      y: cy + Math.sin(angle) * ry * startDist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.35,
      size: 1.5 + Math.random() * 2.4,
      alpha: 0.95,
      kind: Math.random() > 0.45 ? "warm" : "pink",
    });
  }
}

function triggerPhotoTransitionEffect() {
  portraitTransitionGlow.classList.remove("flash");
  void portraitTransitionGlow.offsetWidth;
  portraitTransitionGlow.classList.add("flash");
  spawnTransitionSparks();
}

function showPortraitAt(nextIndex) {
  const target = CONFIG.photos[nextIndex];
  const incomingEl = portraitPhotoEls[nextIndex];
  if (!target || !incomingEl || nextIndex === currentPhotoIndex) return;

  const prevIndex = currentPhotoIndex;
  const outgoingEl = portraitPhotoEls[prevIndex];

  portraitPhotoEls.forEach((el, idx) => {
    if (!el || idx === prevIndex || idx === nextIndex) return;
    if (el._exitTimer) {
      clearTimeout(el._exitTimer);
      el._exitTimer = null;
    }
    el.classList.remove("is-active", "is-exiting");
  });

  if (incomingEl._exitTimer) {
    clearTimeout(incomingEl._exitTimer);
    incomingEl._exitTimer = null;
  }
  incomingEl.style.transition = "none";
  incomingEl.classList.remove("is-exiting", "is-active");
  void incomingEl.offsetWidth;
  incomingEl.style.transition = "";
  void incomingEl.offsetWidth;

  if (outgoingEl) {
    if (outgoingEl._exitTimer) clearTimeout(outgoingEl._exitTimer);
    outgoingEl.classList.remove("is-active");
    outgoingEl.classList.add("is-exiting");
    outgoingEl._exitTimer = setTimeout(() => {
      if (!outgoingEl.classList.contains("is-active")) {
        outgoingEl.classList.remove("is-exiting");
      }
      outgoingEl._exitTimer = null;
    }, 950);
  }

  incomingEl.classList.add("is-active");
  currentPhotoIndex = nextIndex;
  portraitPhotoWrap.classList.toggle("full-frame", Boolean(target.fullFrame));

  triggerPhotoTransitionEffect();

  portraitSubtitle.classList.add("switching");
  setTimeout(() => {
    portraitSubtitle.textContent = target.caption;
    portraitSubtitle.classList.remove("switching");
  }, 260);

  portraitDots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentPhotoIndex);
  });
}

function startPhotoSlideshow() {
  if (photoCycleTimer) clearInterval(photoCycleTimer);
  if (CONFIG.photos.length <= 1) return;
  photoCycleTimer = setInterval(() => {
    const nextIdx = (currentPhotoIndex + 1) % CONFIG.photos.length;
    showPortraitAt(nextIdx);
  }, CONFIG.photoIntervalMs);
}

portraitStage.addEventListener("click", () => {
  if (currentStage !== "PORTRAIT_PARTICLES" || CONFIG.photos.length <= 1) return;
  const nextIdx = (currentPhotoIndex + 1) % CONFIG.photos.length;
  showPortraitAt(nextIdx);
  startPhotoSlideshow();
});

function captureLetterParticles() {
  const cardRect = letterCard.getBoundingClientRect();
  const frameRect = phoneFrame.getBoundingClientRect();

  const relX = cardRect.left - frameRect.left;
  const relY = cardRect.top - frameRect.top;
  const w = Math.max(100, Math.round(cardRect.width));
  const h = Math.max(100, Math.round(cardRect.height));

  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d");

  octx.fillStyle = "#ffffff";
  const padX = 28;
  let curY = 48;

  octx.font = '40px "Great Vibes", cursive';
  octx.fillText(CONFIG.greeting, padX, curY);
  curY += 34;

  octx.font = '16px "Kalam", cursive';
  const maxLineW = w - padX * 2;
  for (const para of CONFIG.paragraphs) {
    const words = para.split(" ");
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (octx.measureText(test).width > maxLineW) {
        octx.fillText(line, padX, curY);
        curY += 24;
        line = word;
      } else {
        line = test;
      }
    }
    if (line) {
      octx.fillText(line, padX, curY);
      curY += 32;
    }
  }

  octx.font = '28px "Great Vibes", cursive';
  octx.textAlign = "right";
  octx.fillText(CONFIG.signature, w - padX, curY + 12);

  const imgData = octx.getImageData(0, 0, w, h).data;
  particles.length = 0;

  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      const alpha = imgData[(y * w + x) * 4 + 3];
      if (alpha > 45) {
        const px = relX + x;
        const py = relY + y;
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.6 + Math.random() * 2.2;
        particles.push({
          x: px,
          y: py,
          rx: 0,
          ry: 0,
          rz: 0,
          tx: cw / 2,
          ty: ch * 0.43,
          vx: Math.cos(angle) * speed * 0.65,
          vy: Math.sin(angle) * speed * 0.65 - 0.85,
          size: 1.1 + Math.random() * 1.3,
          alpha: 0.75 + Math.random() * 0.25,
          tAlpha: 0.9,
          tSize: 1.3,
          kind: Math.random() > 0.4 ? "warm" : "pink",
          ambient: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  // Spawn floating pink & white hearts rising upward
  floatingHearts.length = 0;
  for (let i = 0; i < 65; i++) {
    floatingHearts.push({
      x: relX + Math.random() * w,
      y: relY + h * (0.1 + Math.random() * 0.8),
      vx: (Math.random() - 0.5) * 1.2,
      vy: -1.4 - Math.random() * 2.6,
      size: 5 + Math.random() * 7.5,
      alpha: 0.75 + Math.random() * 0.25,
      swayPhase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.3 ? "255, 208, 224" : "255, 242, 246",
    });
  }
}

function assignHeartTargets() {
  const targetCount = Math.max(particles.length, 3800);
  const cx = cw / 2;
  const cy = ch * 0.43;
  const scale = Math.min(cw, ch) * 0.0112;

  while (particles.length < targetCount) {
    particles.push({
      x: cx + (Math.random() - 0.5) * 30,
      y: cy + (Math.random() - 0.5) * 30,
      rx: 0,
      ry: 0,
      rz: 0,
      tx: cx,
      ty: cy,
      vx: 0,
      vy: 0,
      size: 1.1,
      alpha: 0,
      tAlpha: 0.85,
      tSize: 1.3,
      kind: "pink",
      ambient: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const t = Math.random() * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3) * scale;
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;

    const role = Math.random();
    if (role < 0.6) {
      // 3D glowing heart outline with slight Z thickness
      p.ambient = false;
      p.rx = hx + (Math.random() - 0.5) * 9;
      p.ry = hy + (Math.random() - 0.5) * 9;
      p.rz = (Math.random() - 0.5) * 26;
      p.tSize = 1.1 + Math.random() * 1.45;
      p.tAlpha = 0.72 + Math.random() * 0.28;
      p.kind = Math.random() > 0.42 ? "pink" : "warm";
    } else if (role < 0.9) {
      // 3D volumetric stardust inside the heart
      const rad = 0.2 + Math.random() * 0.76;
      const puffZ = (1 - rad) * 48;
      p.ambient = false;
      p.rx = hx * rad + (Math.random() - 0.5) * 10;
      p.ry = hy * rad + (Math.random() - 0.5) * 10;
      p.rz = (Math.random() - 0.5) * 2 * Math.max(12, puffZ);
      p.tSize = 0.8 + Math.random() * 1.1;
      p.tAlpha = 0.2 + Math.random() * 0.32;
      p.kind = Math.random() > 0.5 ? "pink" : "cool";
    } else {
      // Surrounding 3D drifting particles
      p.ambient = true;
      p.rx = (Math.random() - 0.5) * cw * 1.1;
      p.ry = (Math.random() - 0.5) * ch * 1.1;
      p.rz = (Math.random() - 0.5) * 140;
      p.tSize = 0.7 + Math.random() * 1.0;
      p.tAlpha = 0.18 + Math.random() * 0.38;
      p.kind = "warm";
    }
  }
}

function assignPortraitTargets() {
  // Scatter particles smoothly around the feathered edges of the photo & night sky
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (i < 160) {
      // Gentle halo of stars orbiting outside the center face area
      const angle = Math.random() * Math.PI * 2;
      const radX = cw * (0.32 + Math.random() * 0.22);
      const radY = ch * (0.24 + Math.random() * 0.24);
      p.ambient = true;
      p.rx = Math.cos(angle) * radX;
      p.ry = Math.sin(angle) * radY;
      p.rz = (Math.random() - 0.5) * 120;
      p.tSize = 0.7 + Math.random() * 1.25;
      p.tAlpha = 0.28 + Math.random() * 0.55;
      p.kind = Math.random() > 0.5 ? "warm" : "pink";
    } else {
      // Fade remaining heart particles cleanly into the cosmos
      p.ambient = true;
      p.rx = (Math.random() - 0.5) * cw * 1.1;
      p.ry = (Math.random() - 0.5) * ch * 1.1;
      p.rz = (Math.random() - 0.5) * 160;
      p.tSize = 0.4;
      p.tAlpha = 0;
    }
  }
}

function project3D(rx, ry, rz, centerX, centerY, rotY, rotX, scale = 1) {
  const sx = rx * scale;
  const sy = ry * scale;
  const sz = rz * scale;

  // Rotate around Y axis
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = sx * cosY - sz * sinY;
  const z1 = sx * sinY + sz * cosY;

  // Rotate around X axis
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = sy * cosX - z1 * sinX;
  const z2 = sy * sinX + z1 * cosX;

  const fov = 560;
  const persp = fov / (fov + z2);

  return {
    x: centerX + x1 * persp,
    y: centerY + y2 * persp,
    persp,
    z: z2,
  };
}

continueBtn.addEventListener("click", () => {
  if (currentStage !== "LETTER_READY") return;
  currentStage = "HEART_PARTICLES";

  captureLetterParticles();
  phoneFrame.classList.add("phase-dissolve", "cosmos-mode");
  targetCosmosMix = 1;

  particleMode = "DISSOLVE";
  modeStartTime = performance.now();

  setTimeout(() => {
    particleMode = "SWIRL_TO_HEART";
    modeStartTime = performance.now();
  }, 1100);

  setTimeout(() => {
    assignHeartTargets();
    particleMode = "HEART";
    modeStartTime = performance.now();
    heartCaption.classList.add("visible");
  }, 2150);

  // Only transition to portrait when the photo is loaded
  setTimeout(() => {
    if (!portraitLoaded) return;

    heartCaption.classList.remove("visible");
    particleMode = "SWIRL_TO_PORTRAIT";
    modeStartTime = performance.now();

    setTimeout(() => {
      assignPortraitTargets();
      particleMode = "PORTRAIT";
      currentStage = "PORTRAIT_PARTICLES";
      modeStartTime = performance.now();

      currentPhotoIndex = 0;
      const first = CONFIG.photos[0];
      portraitPhotoEls.forEach((el, idx) => {
        if (!el) return;
        if (el._exitTimer) {
          clearTimeout(el._exitTimer);
          el._exitTimer = null;
        }
        el.classList.toggle("is-active", idx === 0);
        el.classList.remove("is-exiting");
      });
      portraitSubtitle.textContent = first.caption;
      portraitPhotoWrap.classList.toggle("full-frame", Boolean(first.fullFrame));
      portraitDots.forEach((dot, idx) => dot.classList.toggle("active", idx === 0));

      portraitStage.classList.add("visible");
      portraitCaption.classList.add("visible");
      triggerPhotoTransitionEffect();
      startPhotoSlideshow();
    }, 950);
  }, 6400);
});

function drawHeartShape(ctx, x, y, size, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 14;
  ctx.scale(s, s);
  ctx.fillStyle = `rgba(${color}, ${alpha})`;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(0, 0, -6, -4, -9, 1);
  ctx.bezierCurveTo(-12, 6, -4, 11, 0, 14);
  ctx.bezierCurveTo(4, 11, 12, 6, 9, 1);
  ctx.bezierCurveTo(6, -4, 0, 0, 0, 4);
  ctx.fill();
  ctx.restore();
}

function getSprite(kind) {
  if (kind === "pink") return spritePink;
  if (kind === "warm") return spriteWarm;
  return spriteCool;
}

function renderParticles(nowMs, timeSec) {
  pCtx.clearRect(0, 0, cw, ch);
  if (particleMode === "IDLE") return;

  const cx = cw * 0.5;
  const cy = ch * 0.43;

  // Draw floating hearts during dissolve
  for (let i = floatingHearts.length - 1; i >= 0; i--) {
    const h = floatingHearts[i];
    h.x += h.vx + Math.sin(timeSec * 3 + h.swayPhase) * 0.55;
    h.y += h.vy;
    h.alpha -= 0.0055;
    if (h.alpha <= 0 || h.y < -30) {
      floatingHearts.splice(i, 1);
      continue;
    }
    drawHeartShape(pCtx, h.x, h.y, h.size, h.color, h.alpha);
  }

  // Central starburst glow during swirl phases
  if (particleMode === "SWIRL_TO_HEART" || particleMode === "SWIRL_TO_PORTRAIT") {
    const elapsed = (nowMs - modeStartTime) / 1000;
    const glowAlpha = Math.sin(Math.min(1, elapsed) * Math.PI) * 0.48;
    const grad = pCtx.createRadialGradient(cx, cy, 0, cx, cy, 110);
    grad.addColorStop(0, `rgba(255, 240, 225, ${glowAlpha})`);
    grad.addColorStop(0.35, `rgba(255, 200, 220, ${glowAlpha * 0.45})`);
    grad.addColorStop(1, "rgba(255, 200, 220, 0)");
    pCtx.fillStyle = grad;
    pCtx.beginPath();
    pCtx.arc(cx, cy, 110, 0, Math.PI * 2);
    pCtx.fill();
  }

  // Draw transition sparks when switching photos
  for (let i = transitionSparks.length - 1; i >= 0; i--) {
    const sp = transitionSparks[i];
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.vx *= 0.96;
    sp.vy *= 0.96;
    sp.alpha -= 0.018;
    if (sp.alpha <= 0.02) {
      transitionSparks.splice(i, 1);
      continue;
    }
    pCtx.globalAlpha = sp.alpha;
    const r = sp.size * 2.4;
    pCtx.drawImage(getSprite(sp.kind), sp.x - r, sp.y - r, r * 2, r * 2);
  }
  pCtx.globalAlpha = 1;

  // 3D motion parameters for Heart and Portrait
  const rotY =
    particleMode === "HEART"
      ? Math.sin(timeSec * 0.85) * 0.34 + smoothPointerX * 0.25
      : Math.sin(timeSec * 0.55) * 0.14 + smoothPointerX * 0.16;
  const rotX =
    particleMode === "HEART"
      ? Math.sin(timeSec * 0.55) * 0.1 + smoothPointerY * 0.15
      : Math.cos(timeSec * 0.45) * 0.06 + smoothPointerY * 0.1;
  const floatY = Math.sin(timeSec * 1.25) * 5.5;
  const pulse =
    particleMode === "HEART"
      ? 1 + 0.036 * Math.pow(Math.max(0, Math.sin(timeSec * 2.1)), 4)
      : 1 + 0.008 * Math.sin(timeSec * 1.1);

  const portraitCy = ch * 0.41;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    let drawSize = p.size;
    let depthAlpha = 1;

    if (particleMode === "DISSOLVE") {
      p.x += p.vx + (Math.random() - 0.5) * 1.4;
      p.y += p.vy + (Math.random() - 0.5) * 1.4;
      p.vx *= 0.99;
      p.vy -= 0.015;
    } else if (particleMode === "SWIRL_TO_HEART" || particleMode === "SWIRL_TO_PORTRAIT") {
      const dx = cx - p.x;
      const dy = cy - p.y;
      p.x += dx * 0.065 - dy * 0.045;
      p.y += dy * 0.065 + dx * 0.045;
    } else if (particleMode === "HEART" || particleMode === "PORTRAIT") {
      const targetCenterY = (particleMode === "HEART" ? cy : portraitCy) + floatY;
      const scale = p.ambient ? 1 : pulse;
      const proj = project3D(p.rx, p.ry, p.rz, cx, targetCenterY, rotY, rotX, scale);

      // Add subtle individual star float
      const driftX = Math.sin(timeSec * 1.3 + p.phase) * (p.ambient ? 4 : 1.1);
      const driftY = Math.cos(timeSec * 1.1 + p.phase) * (p.ambient ? 4 : 1.1);

      p.tx = proj.x + driftX;
      p.ty = proj.y + driftY;

      const ease = particleMode === "PORTRAIT" ? 0.11 : 0.095;
      p.x += (p.tx - p.x) * ease;
      p.y += (p.ty - p.y) * ease;
      p.size += (p.tSize - p.size) * 0.08;
      p.alpha += (p.tAlpha - p.alpha) * 0.08;

      drawSize = p.size * proj.persp;
      depthAlpha = Math.max(0.45, Math.min(1.15, proj.persp));
    }

    const shimmer = 0.78 + 0.22 * Math.sin(timeSec * 2.5 + p.phase);
    const finalAlpha = Math.max(0, Math.min(1, p.alpha * shimmer * depthAlpha));

    if (finalAlpha < 0.02) continue;

    pCtx.globalAlpha = finalAlpha;
    const r = drawSize * 2.1;
    pCtx.drawImage(getSprite(p.kind), p.x - r, p.y - r, r * 2, r * 2);
  }
  pCtx.globalAlpha = 1;
}

function updatePortrait3DMotion(timeSec) {
  if (currentStage !== "PORTRAIT_PARTICLES") return;
  const ry = Math.sin(timeSec * 0.6) * 4.5 + smoothPointerX * 5.5;
  const rx = Math.cos(timeSec * 0.45) * 2.5 - smoothPointerY * 4;
  const ty = Math.sin(timeSec * 1.1) * 4.5;
  portraitPhotoWrap.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
}

/* ==========================================================================
   MAIN ANIMATION LOOP
   ========================================================================== */
function animate(nowMs) {
  const timeSec = nowMs * 0.001;
  renderBackground(timeSec);
  renderParticles(nowMs, timeSec);
  updatePortrait3DMotion(timeSec);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
