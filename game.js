const { levels } = window.GAME_DATA;

let idx = 0;
let playerHP = 100;
let bossHP = 100;
let combo = 0;
let sisaWaktu = 15;
let timerInterval = null;
let jawabanList = [];
let terkunci = false;

// --- SPRITE PIXEL ART (SVG Tajam tanpa perlu download gambar) ---
const SPRITE_PLAYER = `
<svg viewBox="0 0 16 16" width="120" height="120" shape-rendering="crispEdges">
  <rect x="4" y="1" width="8" height="2" fill="#ffcc00"/>
  <rect x="3" y="3" width="10" height="2" fill="#ff9900"/>
  <rect x="4" y="5" width="8" height="4" fill="#ffdbb5"/>
  <rect x="9" y="6" width="2" height="1" fill="#000"/>
  <rect x="4" y="9" width="8" height="5" fill="#00aaff"/>
  <rect x="5" y="10" width="6" height="3" fill="#ff7700"/>
  <rect x="12" y="8" width="3" height="2" fill="#94a3b8"/>
  <rect x="14" y="6" width="2" height="4" fill="#cbd5e1"/>
  <rect x="4" y="14" width="3" height="2" fill="#334155"/>
  <rect x="9" y="14" width="3" height="2" fill="#334155"/>
</svg>`;

const BOSS_SPRITES = {
  Overload: `<svg viewBox="0 0 16 16" width="130" height="130" shape-rendering="crispEdges">
    <rect x="2" y="3" width="12" height="10" fill="#a855f7"/>
    <rect x="3" y="2" width="10" height="12" fill="#9333ea"/>
    <rect x="4" y="5" width="3" height="3" fill="#ff0044"/>
    <rect x="9" y="5" width="3" height="3" fill="#ff0044"/>
    <rect x="5" y="10" width="6" height="2" fill="#000"/>
    <rect x="6" y="10" width="1" height="1" fill="#fff"/>
    <rect x="9" y="10" width="1" height="1" fill="#fff"/>
    <rect x="1" y="6" width="1" height="6" fill="#581c87"/>
    <rect x="14" y="6" width="1" height="6" fill="#581c87"/>
  </svg>`,
  Downtime: `<svg viewBox="0 0 16 16" width="130" height="130" shape-rendering="crispEdges">
    <rect x="3" y="2" width="10" height="11" fill="#ef4444"/>
    <rect x="2" y="4" width="12" height="7" fill="#b91c1c"/>
    <rect x="4" y="5" width="3" height="2" fill="#ffff00"/>
    <rect x="9" y="5" width="3" height="2" fill="#ffff00"/>
    <rect x="5" y="9" width="6" height="3" fill="#111"/>
    <rect x="6" y="1" width="4" height="1" fill="#64748b"/>
    <rect x="7" y="0" width="2" height="1" fill="#94a3b8"/>
  </svg>`,
  Defect: `<svg viewBox="0 0 16 16" width="130" height="130" shape-rendering="crispEdges">
    <rect x="2" y="2" width="12" height="12" fill="#10b981"/>
    <rect x="4" y="4" width="8" height="8" fill="#047857"/>
    <rect x="3" y="5" width="4" height="2" fill="#fff"/>
    <rect x="4" y="5" width="2" height="2" fill="#000"/>
    <rect x="9" y="6" width="4" height="2" fill="#fff"/>
    <rect x="10" y="6" width="2" height="2" fill="#000"/>
    <rect x="5" y="10" width="6" height="2" fill="#022c22"/>
  </svg>`,
  Delay: `<svg viewBox="0 0 16 16" width="130" height="130" shape-rendering="crispEdges">
    <rect x="3" y="1" width="10" height="3" fill="#f59e0b"/>
    <rect x="4" y="4" width="8" height="3" fill="#fef08a"/>
    <rect x="6" y="7" width="4" height="2" fill="#f59e0b"/>
    <rect x="4" y="9" width="8" height="3" fill="#fef08a"/>
    <rect x="3" y="12" width="10" height="3" fill="#f59e0b"/>
    <rect x="5" y="5" width="2" height="1" fill="#ff0000"/>
    <rect x="9" y="5" width="2" height="1" fill="#ff0000"/>
  </svg>`
};

// --- EFEK SUARA CHIPTUNE 8-BIT ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function sfx8bit(type) {
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === 'attack') {
      osc.frequency.setValueAtTime(520, audioCtx.currentTime);
      osc.frequency.setValueAtTime(780, audioCtx.currentTime + 0.06);
      osc.frequency.setValueAtTime(1040, audioCtx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      osc.start(); osc.stop(audioCtx.currentTime + 0.2);
    } else if (type === 'hurt') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, audioCtx.currentTime);
      osc.frequency.linearRampToValueAtTime(60, audioCtx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      osc.start(); osc.stop(audioCtx.currentTime + 0.25);
    }
  } catch (e) {}
}

document.getElementById('player-pixel-art').innerHTML = SPRITE_PLAYER;

function showPopup(text, color, side = 'boss') {
  const el = document.getElementById('damage-popup');
  el.textContent = text;
  el.style.color = color;
  el.style.left = side === 'boss' ? '68%' : '22%';
  el.classList.remove('hidden');
  el.classList.remove('pop-anim');
  void el.offsetWidth;
  el.classList.add('pop-anim');
  setTimeout(() => el.classList.add('hidden'), 900);
}

function tampilkanWave() {
  if (idx >= levels.length || playerHP <= 0) {
    document.getElementById('jawaban-input').value = JSON.stringify(jawabanList);
    document.getElementById('finish-form').submit();
    return;
  }

  terkunci = false;
  const lvl = levels[idx];
  bossHP = 100;
  sisaWaktu = lvl.waktu;

  document.getElementById('wave-num').textContent = idx + 1;
  document.getElementById('boss-name').textContent = lvl.nama.toUpperCase();
  document.getElementById('boss-type-label').textContent = lvl.tipe.toUpperCase();
  document.getElementById('boss-hp-bar').style.width = '100%';
  document.getElementById('boss-pixel-art').innerHTML = BOSS_SPRITES[lvl.tipe] || BOSS_SPRITES.Overload;
  document.getElementById('battle-log').textContent = `> ${lvl.serang}`;
  document.getElementById('soal-text').textContent = lvl.soal;
  document.getElementById('timer-num').textContent = sisaWaktu;

  const grid = document.getElementById('opsi-grid');
  grid.innerHTML = '';
  lvl.opsi.forEach((teks, i) => {
    const btn = document.createElement('button');
    btn.className = 'pixel-btn';
    btn.textContent = `${['A','B','C','D'][i]}. ${teks}`;
    btn.onclick = () => serangAtauBertahan(i);
    grid.appendChild(btn);
  });

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    sisaWaktu--;
    const t = document.getElementById('timer-num');
    t.textContent = sisaWaktu;
    t.style.color = sisaWaktu <= 5 ? '#ff0044' : '#ffcc00';
    if (sisaWaktu <= 0) serangAtauBertahan(-1);
  }, 1000);
}

function serangAtauBertahan(pilihan) {
  if (terkunci) return;
  terkunci = true;
  clearInterval(timerInterval);

  const lvl = levels[idx];
  const benar = pilihan === lvl.kunci;
  jawabanList.push({ pilihan, sisaWaktu: Math.max(0, sisaWaktu) });

  const playerEl = document.getElementById('sprite-player');
  const bossEl = document.getElementById('sprite-boss');
  const proj = document.getElementById('projectile');

  if (benar) {
    combo++;
    sfx8bit('attack');
    playerEl.classList.add('lunge-right');
    proj.className = 'projectile fire-right';
    setTimeout(() => {
      bossHP = 0;
      document.getElementById('boss-hp-bar').style.width = '0%';
      bossEl.classList.add('hit-flash');
      showPopup(combo >= 3 ? `CRIT! -100` : `-100`, '#ffcc00', 'boss');
      document.getElementById('battle-log').textContent = `> K.O.! ${lvl.nama} berhasil diatasi!`;
      document.getElementById('combo-text').textContent = combo >= 2 ? `COMBO x${combo}!` : '';
    }, 250);
  } else {
    combo = 0;
    sfx8bit('hurt');
    document.getElementById('combo-text').textContent = '';
    bossEl.classList.add('lunge-left');
    proj.className = 'projectile fire-left';
    setTimeout(() => {
      playerHP = Math.max(0, playerHP - 25);
      document.getElementById('player-hp-bar').style.width = playerHP + '%';
      document.getElementById('player-hp-text').textContent = playerHP;
      playerEl.classList.add('hit-flash');
      document.getElementById('game-screen').classList.add('shake-pixel');
      showPopup(`-25 HP`, '#ff0044', 'player');
      document.getElementById('battle-log').textContent = `> SALAH! ${lvl.nama} menyerang balik!`;
    }, 250);
  }

  setTimeout(() => {
    playerEl.classList.remove('lunge-right', 'hit-flash');
    bossEl.classList.remove('lunge-left', 'hit-flash');
    document.getElementById('game-screen').classList.remove('shake-pixel');
    proj.className = 'projectile hidden';
    idx++;
    tampilkanWave();
  }, 1100);
}

tampilkanWave();