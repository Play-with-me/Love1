/* =============================================================
   script.js — Love Page (optimized)
   Flow:
   1. Intro: envelope image shown, bobbing
   2. Click envelope → music starts + intro fades → card appears
   3. No button: inline until first tap, then detaches to body
   4. Yes button: sparkle shower + card success state
============================================================= */

// ── Elements ───────────────────────────────────────────────
const bgMusic       = document.getElementById('bgMusic');
const musicToggle   = document.getElementById('musicToggle');
const iconOn        = document.getElementById('iconOn');
const iconOff       = document.getElementById('iconOff');
const introOverlay  = document.getElementById('introOverlay');
const envWrap       = document.getElementById('envWrap');
const mainContainer = document.getElementById('mainContainer');
const heartBg       = document.getElementById('heartBg');
const mainCard      = document.getElementById('mainCard');
const cardContent   = document.getElementById('cardContent');
const cuteGif       = document.getElementById('cuteGif');
const mainTitle     = document.getElementById('mainTitle');
const subText       = document.getElementById('subText');
const btnGroup      = document.getElementById('btnGroup');
const yesBtn        = document.getElementById('yesBtn');
const noBtn         = document.getElementById('noBtn');

// ── Audio ──────────────────────────────────────────────────
bgMusic.volume = 0.45;
let isMusicOn = false;

function startMusic() {
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            isMusicOn = true;
            iconOn.style.display  = '';
            iconOff.style.display = 'none';
            musicToggle.classList.add('playing');
        }).catch((error) => {
            console.log("Audio playback failed to start:", error);
        });
    }
}

function stopMusic() {
    bgMusic.pause();
    isMusicOn = false;
    iconOn.style.display  = 'none';
    iconOff.style.display = '';
    musicToggle.classList.remove('playing');
}

musicToggle.addEventListener('click', () => isMusicOn ? stopMusic() : startMusic());

// ── Floating hearts (lightweight, capped at 6) ────────────
const HEART_SYMBOLS = ['❤️', '💖', '💝', '💕', '🌸', '💗'];
const MAX_HEARTS    = 6;

function spawnHeart() {
    if (heartBg.childElementCount >= MAX_HEARTS) {
        const first = heartBg.firstChild;
        if (first) first.remove();
    }
    const el = document.createElement('div');
    el.className   = 'floating-heart';
    el.textContent = HEART_SYMBOLS[Math.random() * HEART_SYMBOLS.length | 0];

    const dur   = (Math.random() * 4 + 6).toFixed(1);
    const delay = (Math.random() * 2).toFixed(1);
    el.style.setProperty('--dur',   dur + 's');
    el.style.setProperty('--delay', delay + 's');
    el.style.left     = (Math.random() * 90 + 5) + '%';
    el.style.fontSize = (Math.random() * 8 + 12) + 'px';

    heartBg.appendChild(el);

    // Auto-remove after animation finishes
    const totalMs = (parseFloat(dur) + parseFloat(delay)) * 1000 + 500;
    setTimeout(() => { if (el.parentNode) el.remove(); }, totalMs);
}

// Seed 3 hearts, then spawn slowly
for (let i = 0; i < 3; i++) spawnHeart();
setInterval(spawnHeart, 3500);

// ── Envelope open sequence ─────────────────────────────────
function openEnvelope() {
    envWrap.classList.add('opening');
    startMusic();

    setTimeout(() => {
        introOverlay.classList.add('hidden');
        mainContainer.classList.add('visible');
        musicToggle.classList.add('visible');
    }, 800);
}

function onEnvelopeClick() {
    envWrap.removeEventListener('click', onEnvelopeClick);
    openEnvelope();
}
envWrap.addEventListener('click', onEnvelopeClick);

// ── No Button: detach to body on first tap ─────────────────
let noBtnDetached = false;

function detachNoBtn() {
    const r = noBtn.getBoundingClientRect();
    noBtn.style.left     = r.left + 'px';
    noBtn.style.top      = r.top  + 'px';
    noBtn.style.position = 'fixed';
    noBtn.style.margin   = '0';
    noBtn.style.zIndex   = '9999';
    document.body.appendChild(noBtn);
    noBtnDetached = true;
}

function moveNoBtn(fromX, fromY) {
    if (!noBtnDetached) detachNoBtn();

    const PAD  = 16;
    const bW   = noBtn.offsetWidth  || 90;
    const bH   = noBtn.offsetHeight || 44;
    const maxX = window.innerWidth  - bW - PAD;
    const maxY = window.innerHeight - bH - PAD;

    let tx, ty, dist, tries = 0;
    do {
        tx   = Math.random() * (maxX - PAD) + PAD;
        ty   = Math.random() * (maxY - PAD) + PAD;
        dist = Math.hypot(tx + bW / 2 - fromX, ty + bH / 2 - fromY);
        tries++;
    } while (dist < 120 && tries < 30);

    noBtn.style.left = tx + 'px';
    noBtn.style.top  = ty + 'px';
    const rot = (Math.random() * 12 - 6) | 0;
    noBtn.style.transform = `rotate(${rot}deg) scale(0.97)`;
}

function handleNoDodge(e) {
    const px = e.touches ? e.touches[0].clientX : (e.clientX || window.innerWidth  / 2);
    const py = e.touches ? e.touches[0].clientY : (e.clientY || window.innerHeight / 2);
    moveNoBtn(px, py);
}

noBtn.addEventListener('click',      handleNoDodge);
noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); handleNoDodge(e); }, { passive: false });
noBtn.addEventListener('focus',      handleNoDodge);

// ── Yes Button ─────────────────────────────────────────────
const SPARKLE_ICONS = ['❤️', '💖', '✨', '🌸', '💕', '🎊', '💗', '🌷'];

function createSparkles(cx, cy, count = 18) {
    for (let i = 0; i < count; i++) {
        const el   = document.createElement('div');
        el.className   = 'sparkle';
        el.textContent = SPARKLE_ICONS[Math.random() * SPARKLE_ICONS.length | 0];
        const angle = Math.random() * Math.PI * 2;
        const r     = Math.random() * 160 + 50;
        el.style.left = cx + 'px';
        el.style.top  = cy + 'px';
        el.style.setProperty('--dx', (Math.cos(angle) * r).toFixed(0) + 'px');
        el.style.setProperty('--dy', (Math.sin(angle) * r).toFixed(0) + 'px');
        el.style.setProperty('--sc', (Math.random() * 0.7 + 0.5).toFixed(2));
        const dur = (Math.random() * 0.5 + 0.7).toFixed(2) + 's';
        el.style.setProperty('--dur', dur);
        document.body.appendChild(el);
        setTimeout(() => el.remove(), parseFloat(dur) * 1000 + 50);
    }
}

yesBtn.addEventListener('click', (e) => {
    if (!isMusicOn) startMusic();

    const cx = e.clientX || window.innerWidth  / 2;
    const cy = e.clientY || window.innerHeight / 2;

    // Sparkle waves (reduced count for performance)
    createSparkles(cx, cy, 18);
    setTimeout(() => createSparkles(
        Math.random() * window.innerWidth,
        Math.random() * window.innerHeight, 12), 300);

    // Remove no button
    if (noBtn.parentNode) noBtn.parentNode.removeChild(noBtn);

    // Swap card content
    cardContent.classList.add('fade-out');
    setTimeout(() => {
        cuteGif.src = 'success.gif';
        cuteGif.alt = 'Cute Celebration';
        mainTitle.textContent = 'I knew it! ❤️';
        mainTitle.style.color = '#ff4479';
        subText.innerHTML =
            'I knew you loved me too! 🥰<br>'
            + '<span style="font-size:.88em;opacity:.82">Love you the most in the world! 💕</span>';
        btnGroup.innerHTML = `
            <p style="
                font-family:var(--font-hand);
                font-size:1.6rem; color:var(--pink);
                text-shadow:0 1px 0 #fff;
                animation:pulse 1.9s ease-in-out infinite;
                line-height:1.3">
                Love you so much! ✨🌈
            </p>`;
        mainCard.classList.add('success');
        cardContent.classList.remove('fade-out');
    }, 420);
});
