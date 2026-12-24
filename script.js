const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';

// ---------- NEVE EM CANVAS (camadas de profundidade e flocos cristalinos) ----------
const snowCv = $('snow');
const sCtx = snowCv.getContext('2d');
let snowW = 0, snowH = 0;
function sizeSnow() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  snowW = window.innerWidth;
  snowH = window.innerHeight;
  snowCv.width = snowW * dpr;
  snowCv.height = snowH * dpr;
  sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
sizeSnow();
addEventListener('resize', sizeSnow);

const flakes = [];
let blizzardMode = false;
let windStrength = 0.25;

function spawnFlake(initial, fast) {
  const layer = Math.random() < 0.45 ? 0 : Math.random() < 0.78 ? 1 : 2;
  const r = layer === 0 ? (1.2 + Math.random() * 1.6) : layer === 1 ? (2.4 + Math.random() * 2.6) : (4.5 + Math.random() * 4.2);
  const baseVy = layer === 0 ? (0.35 + Math.random() * 0.45) : layer === 1 ? (0.75 + Math.random() * 0.7) : (1.1 + Math.random() * 0.85);
  return {
    x: Math.random() * snowW,
    y: initial ? Math.random() * snowH : -18 - Math.random() * 40,
    r,
    layer,
    vy: fast ? baseVy * (2.6 + Math.random() * 1.2) : baseVy,
    vx: (Math.random() - 0.5) * 0.35,
    phase: Math.random() * Math.PI * 2,
    sway: 0.25 + Math.random() * 0.6,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.025,
    alpha: layer === 0 ? (0.28 + Math.random() * 0.28) : layer === 1 ? (0.48 + Math.random() * 0.32) : (0.68 + Math.random() * 0.28),
    fast: !!fast
  };
}

for (let i = 0; i < 72; i++) flakes.push(spawnFlake(true, false));

function drawCrystal(ctx, x, y, r, rot, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = 'rgba(255, 252, 245, ' + alpha + ')';
  ctx.lineWidth = Math.max(0.8, r * 0.16);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.28, -r * 0.78);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.28, -r * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

let snowPaused = false;
let snowLastT = 0;
function snowFrame(t) {
  if (document.hidden) { snowPaused = true; snowLastT = 0; return; }
  snowPaused = false;
  const dt = snowLastT ? Math.min(Math.max((t - snowLastT) / 16.67, 0.2), 2) : 1;
  snowLastT = t;
  sCtx.clearRect(0, 0, snowW, snowH);
  const targetWind = blizzardMode ? 1.55 : 0.22;
  windStrength += (targetWind - windStrength) * 0.015;
  const timeSec = t * 0.001;

  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    f.y += f.vy * dt;
    f.x += (f.vx + windStrength * (0.4 + f.layer * 0.45) + Math.sin(timeSec * f.sway + f.phase) * 0.45) * dt;
    f.rot += f.vrot * dt;

    if (f.y > snowH + 20) {
      f.y = -16;
      f.x = Math.random() * snowW;
    }
    if (f.x > snowW + 20) f.x = -16;
    if (f.x < -20) f.x = snowW + 16;

    if (f.layer === 2) {
      drawCrystal(sCtx, f.x, f.y, f.r, f.rot, f.alpha);
    } else {
      const grad = sCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6);
      grad.addColorStop(0, 'rgba(255, 253, 248, ' + f.alpha + ')');
      grad.addColorStop(0.55, 'rgba(255, 250, 240, ' + (f.alpha * 0.55) + ')');
      grad.addColorStop(1, 'rgba(255, 250, 240, 0)');
      sCtx.fillStyle = grad;
      sCtx.beginPath();
      sCtx.arc(f.x, f.y, f.r * 1.6, 0, Math.PI * 2);
      sCtx.fill();
    }
  }
  requestAnimationFrame(snowFrame);
}
requestAnimationFrame(snowFrame);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && snowPaused) { snowPaused = false; snowLastT = 0; requestAnimationFrame(snowFrame); }
});

function blizzardForever() {
  blizzardMode = true;
  let added = 0;
  const iv = setInterval(() => {
    // Nevasca final: +258 flocos (72 iniciais + 258 = 330, cerca de 30% a mais que os 254 anteriores)
    const n = Math.min(18, 258 - added);
    for (let i = 0; i < n; i++) flakes.push(spawnFlake(false, true));
    added += n;
    if (added >= 258) clearInterval(iv);
  }, 240);
}

// ---------- PRESENTES EM SVG 3/4 (redesenhados do zero: perspectiva 3D, interior aberto, fitas de cetim e laco) ----------
let gid = 0;
function giftSVG(kind, cls) {
  gid++;
  const palettes = {
    small: {
      frontL: '#eb4648', frontM: '#cc2429', frontR: '#9d1419',
      sideT: '#8a1015', sideB: '#5c090d',
      topL: '#f56062', topR: '#c82026',
      inside: '#330608', insideGlow: 'rgba(255, 210, 150, 0.16)',
      stroke: '#59080c',
      ribHi: '#ffffff', ribMid: '#f4efe6', ribSh: '#cfc5b6', ribSide: '#b8ad9d', ribEdge: '#9e9282',
      pattern: 'sheen'
    },
    mid: {
      frontL: '#9a1b2c', frontM: '#75101e', frontR: '#520913',
      sideT: '#4d0812', sideB: '#2f040a',
      topL: '#ad2134', topR: '#6e0e1b',
      inside: '#240307', insideGlow: 'rgba(255, 215, 120, 0.2)',
      stroke: '#36050b',
      ribHi: '#fff6cc', ribMid: '#e8bc4a', ribSh: '#b38118', ribSide: '#8c610c', ribEdge: '#6e4a07',
      pattern: 'stripes'
    },
    big: {
      frontL: '#fff3ba', frontM: '#f0be40', frontR: '#c28b18',
      sideT: '#b07b12', sideB: '#7a5108',
      topL: '#fff8d4', topR: '#e3ac2c',
      inside: '#4d2e04', insideGlow: 'rgba(255, 232, 135, 0.55)',
      stroke: '#6e4806',
      ribHi: '#f44c52', ribMid: '#c91e27', ribSh: '#8a0f16', ribSide: '#6b0a10', ribEdge: '#4f060a',
      pattern: 'glint'
    }
  };
  const c = palettes[kind] || palettes.small;
  const id = 'g' + gid;

  let extraTex = '';
  if (c.pattern === 'stripes') {
    extraTex = '<g clip-path="url(#' + id + 'FrontClip)" opacity="0.14">' +
      '<path d="M12 68 L30 50 M12 86 L48 50 M12 104 L66 50 M22 114 L84 52 M40 114 L90 64 M58 114 L90 82 M76 114 L90 100" stroke="#ffe49e" stroke-width="3.2"/>' +
      '</g>';
  } else if (c.pattern === 'glint') {
    extraTex = '<g clip-path="url(#' + id + 'FrontClip)" opacity="0.55">' +
      '<path d="M28 68 L29.6 72 L33.6 73.6 L29.6 75.2 L28 79.2 L26.4 75.2 L22.4 73.6 L26.4 72 Z" fill="#fffdf0"/>' +
      '<path d="M72 93 L73.3 96.3 L76.6 97.6 L73.3 98.9 L72 102.2 L70.7 98.9 L67.4 97.6 L70.7 96.3 Z" fill="#fffdf0"/>' +
      '<circle cx="29" cy="99" r="1.4" fill="#fff9dc"/>' +
      '<circle cx="74" cy="68" r="1.3" fill="#fff9dc"/>' +
      '</g>';
  }

  return '<svg class="' + (cls || '') + '" viewBox="0 0 120 126">' +
    '<defs>' +
      '<linearGradient id="' + id + 'Front" x1="0" y1="0" x2="1" y2="0.25">' +
        '<stop offset="0%" stop-color="' + c.frontL + '"/>' +
        '<stop offset="52%" stop-color="' + c.frontM + '"/>' +
        '<stop offset="100%" stop-color="' + c.frontR + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + 'Side" x1="0" y1="0" x2="1" y2="0.8">' +
        '<stop offset="0%" stop-color="' + c.sideT + '"/>' +
        '<stop offset="100%" stop-color="' + c.sideB + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + 'Top" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="' + c.topL + '"/>' +
        '<stop offset="100%" stop-color="' + c.topR + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + 'RibV" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0%" stop-color="' + c.ribSh + '"/>' +
        '<stop offset="28%" stop-color="' + c.ribHi + '"/>' +
        '<stop offset="68%" stop-color="' + c.ribMid + '"/>' +
        '<stop offset="100%" stop-color="' + c.ribSh + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + 'RibH" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="' + c.ribHi + '"/>' +
        '<stop offset="55%" stop-color="' + c.ribMid + '"/>' +
        '<stop offset="100%" stop-color="' + c.ribSh + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + 'Bow" x1="0" y1="0" x2="0.3" y2="1">' +
        '<stop offset="0%" stop-color="' + c.ribHi + '"/>' +
        '<stop offset="50%" stop-color="' + c.ribMid + '"/>' +
        '<stop offset="100%" stop-color="' + c.ribSh + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + 'BowBack" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="' + c.ribMid + '"/>' +
        '<stop offset="100%" stop-color="' + c.ribSide + '"/>' +
      '</linearGradient>' +
      '<clipPath id="' + id + 'FrontClip"><polygon points="16,56 84,56 84,111 16,111"/></clipPath>' +
    '</defs>' +
    '<ellipse cx="60" cy="115" rx="47" ry="7.5" fill="rgba(0,0,0,0.42)"/>' +
    '<ellipse cx="61" cy="114" rx="37" ry="4.5" fill="rgba(0,0,0,0.28)"/>' +
    '<polygon points="16,56 37,46 105,46 84,56" fill="' + c.inside + '" stroke="' + c.stroke + '" stroke-width="0.9"/>' +
    '<ellipse cx="60" cy="52" rx="28" ry="3.8" fill="' + c.insideGlow + '"/>' +
    '<polygon points="16,56 84,56 84,111 16,111" fill="url(#' + id + 'Front)" stroke="' + c.stroke + '" stroke-width="1.1" stroke-linejoin="round"/>' +
    '<polygon points="17,57 42,57 26,110 17,110" fill="rgba(255,255,255,0.12)"/>' +
    extraTex +
    '<polygon points="16,56 84,56 84,64 16,64" fill="rgba(0,0,0,0.26)"/>' +
    '<polygon points="84,56 105,46 105,99 84,111" fill="url(#' + id + 'Side)" stroke="' + c.stroke + '" stroke-width="1.1" stroke-linejoin="round"/>' +
    '<polygon points="84,56 105,46 105,53 84,63" fill="rgba(0,0,0,0.28)"/>' +
    '<polygon points="16,79 84,79 84,89 16,89" fill="url(#' + id + 'RibH)" opacity="0.95"/>' +
    '<polygon points="84,79 105,68.5 105,78.5 84,89" fill="' + c.ribSide + '"/>' +
    '<polygon points="43,56 57,56 57,111 43,111" fill="url(#' + id + 'RibV)"/>' +
    '<line x1="43" y1="56" x2="43" y2="111" stroke="' + c.ribEdge + '" stroke-width="0.7" opacity="0.65"/>' +
    '<line x1="57" y1="56" x2="57" y2="111" stroke="' + c.ribEdge + '" stroke-width="0.7" opacity="0.65"/>' +
    '<polygon points="91.5,52.4 98,49.3 98,103 91.5,106.7" fill="' + c.ribSide + '" opacity="0.94"/>' +
    '<line x1="84" y1="56" x2="84" y2="111" stroke="rgba(255,255,255,0.16)" stroke-width="0.8"/>' +
    '<g class="lid">' +
      '<polygon points="12,42 35,31 109,31 86,42" fill="url(#' + id + 'Top)" stroke="' + c.stroke + '" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<polygon points="12,42 86,42 86,58 12,58" fill="url(#' + id + 'Front)" stroke="' + c.stroke + '" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<polygon points="13,43 85,43 85,47 13,47" fill="rgba(255,255,255,0.22)"/>' +
      '<polygon points="86,42 109,31 109,47 86,58" fill="url(#' + id + 'Side)" stroke="' + c.stroke + '" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<polygon points="20.5,38 27,34.9 101,34.9 94.5,38" fill="url(#' + id + 'RibH)" opacity="0.96"/>' +
      '<polygon points="43,42 66,31 80,31 57,42" fill="url(#' + id + 'RibV)"/>' +
      '<polygon points="43,42 57,42 57,58 43,58" fill="url(#' + id + 'RibV)"/>' +
      '<line x1="43" y1="42" x2="43" y2="58" stroke="' + c.ribEdge + '" stroke-width="0.7" opacity="0.6"/>' +
      '<line x1="57" y1="42" x2="57" y2="58" stroke="' + c.ribEdge + '" stroke-width="0.7" opacity="0.6"/>' +
      '<polygon points="94.5,38 101,34.9 101,50.8 94.5,53.9" fill="' + c.ribSide + '"/>' +
      '<line x1="12.5" y1="42" x2="86" y2="42" stroke="rgba(255,255,255,0.34)" stroke-width="0.9"/>' +
      '<ellipse cx="61" cy="36.8" rx="22" ry="4.2" fill="rgba(0,0,0,0.24)"/>' +
      '<path d="M57 35 C48 41 40 48 34 55 L41 53.5 L42.5 58 C48 50 54 43 60 37 Z" fill="url(#' + id + 'BowBack)" stroke="' + c.ribEdge + '" stroke-width="0.7" stroke-linejoin="round"/>' +
      '<path d="M64 35 C72 41 79 47 84 54 L78 52.5 L76.5 57 C71 49 66 43 61 37 Z" fill="url(#' + id + 'BowBack)" stroke="' + c.ribEdge + '" stroke-width="0.7" stroke-linejoin="round"/>' +
      '<path d="M59 34 C45 14 25 18 33 31 C38 36 50 36 59 34 Z" fill="url(#' + id + 'BowBack)" stroke="' + c.ribEdge + '" stroke-width="0.9"/>' +
      '<path d="M63 34 C77 14 97 18 89 31 C84 36 72 36 63 34 Z" fill="url(#' + id + 'BowBack)" stroke="' + c.ribEdge + '" stroke-width="0.9"/>' +
      '<path d="M60 35 C40 4 12 13 24 31 C31 39 48 38 60 35 Z" fill="url(#' + id + 'Bow)" stroke="' + c.ribEdge + '" stroke-width="1"/>' +
      '<path d="M62 35 C82 4 110 13 98 31 C91 39 74 38 62 35 Z" fill="url(#' + id + 'Bow)" stroke="' + c.ribEdge + '" stroke-width="1"/>' +
      '<path d="M57 34 C44 22 30 21 28 28 C33 33 46 34 57 34 Z" fill="' + c.ribSide + '" opacity="0.58"/>' +
      '<path d="M65 34 C78 22 92 21 94 28 C89 33 76 34 65 34 Z" fill="' + c.ribSide + '" opacity="0.58"/>' +
      '<path d="M52 24 C42 15 30 15 26 21" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M70 24 C80 15 92 15 96 21" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="1.6" stroke-linecap="round"/>' +
      '<rect x="53.5" y="27.5" width="15" height="12.5" rx="5.5" fill="url(#' + id + 'Bow)" stroke="' + c.ribEdge + '" stroke-width="1"/>' +
      '<ellipse cx="59.5" cy="31" rx="3.8" ry="1.7" fill="rgba(255,255,255,0.52)"/>' +
    '</g>' +
  '</svg>';
}

// ---------- BRILHOS DESENHADOS EM SVG (sem emojis) ----------
function makeSparks(count) {
  const n = count || 16;
  const colors = ['#fff6cc', '#ffd54a', '#ffffff', '#ff9db0', '#ffe380'];
  let html = '';
  for (let i = 0; i < n; i++) {
    const spread = ((i / (n - 1)) - 0.5) * 2;
    const dx = (spread * 115 + (Math.random() - 0.5) * 24).toFixed(0);
    const dy = (-95 - Math.random() * 80).toFixed(0);
    const delay = (Math.random() * 0.22).toFixed(2);
    const rot = ((Math.random() - 0.5) * 220).toFixed(0);
    const s = (0.85 + Math.random() * 0.65).toFixed(2);
    const col = colors[i % colors.length];
    const size = 10 + (i % 4) * 4;
    const isStar = i % 3 !== 2;
    const shape = isStar
      ? '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24"><path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" fill="' + col + '"/></svg>'
      : '<svg width="' + Math.max(7, size - 4) + '" height="' + Math.max(7, size - 4) + '" viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="' + col + '"/></svg>';
    html += '<span class="spark" style="--dx:' + dx + 'px;--dy:' + dy + 'px;--delay:' + delay + 's;--rot:' + rot + 'deg;--s:' + s + '">' + shape + '</span>';
  }
  return html;
}

// ---------- DADOS ----------
// type: 'quiz' = uma resposta correta (erradas ficam bloqueadas e ela tenta de novo)
//       'all'  = todas as alternativas estao corretas; so avanca quando clicar em todas
// afterCorrect: 'revanche' = mostra a carinha malvada antes de abrir o presente
//               'cotovelo' = mostra o comentario do cotovelo antes de abrir o presente
//               'unica'    = sequencia final "voce e unica" -> "Voce e FODA !!!" e so entao avanca
// allDoneText: texto em destaque (com botao Continuar) quando todas as alternativas de 'all' foram clicadas
// Tipos de vale: small = vale branco, mid = vale vinho/dourado, big = vale dourado.
const steps = [
  { type: 'quiz', q: 'O que comemos no nosso primeiro encontro?',
    options: ['Pizza de filé e quatro queijos', 'Pizza de calabresa e lombo', "Lanche do McDonald's", 'Lanche gourmet'], correct: 1,
    title: 'Filminho de Terror', text: 'Um filminho de terror aqui em casa. Você escolhe o filme, eu faço a pipoca, e prometo ficar bem pertinho pro caso de susto.', kind: 'small' },
  { type: 'quiz', q: 'Qual filme assistimos no nosso segundo encontro?',
    options: ['Kung Fu Panda', 'Ratatouille', 'Shrek', 'O Galinho Chicken Little'], correct: 2,
    title: 'Jantinha Fora', text: 'Uma jantinha fora. Você escolhe o lugar e o dia, e eu te levo.', kind: 'small' },
  { type: 'quiz', q: 'Quem ganhou a primeira partida de tabuleiro?',
    options: ['Vini, óbvio 😎', 'Vic, ela é muito estrategista 😤', 'Empate técnico 😌', 'Vic, mas foi sorte de principiante 🤣'], correct: 3,
    afterCorrect: 'revanche',
    title: 'Noite de Jogos', text: 'Uma noite de jogos. Você escolhe o jogo, eu cuido do vinho, e a gente joga até alguém perder a pose.', kind: 'mid' },
  { type: 'all', q: 'O que mais me surpreende em você?',
    options: ['Sua inteligência', 'Seu cheiro', 'O quanto você é cuidadosa comigo', 'Seu beijo', 'A cor dos seus olhos', 'Seu sorriso encantador 😍', 'Seu corpão 🔥🤤', 'O quanto é gostoso ficar conversando com você por horas', 'Não há alternativas suficientes para expressar minha admiração, isso ficaria enorme'],
    allDoneText: 'Todas! Você é tudo isso e muito mais. ❤️',
    allDoneHtml: '<span class="pauseLead">Todas!</span><span class="pauseRest">Você é tudo isso e muito mais. ❤️</span>',
    title: 'Piquenique', text: 'Um piquenique. Você escolhe o lugar, eu levo as comidinhas e a toalha, e a gente passa a tarde sem pressa.', kind: 'small' },
  { type: 'quiz', q: 'Qual filme assistimos quando fomos juntos ao cinema pela primeira vez?',
    options: ['Quarteto Fantástico', 'Deadpool & Wolverine', 'Vingadores: Ultimato', 'Vingadores: Doomsday'], correct: 3,
    title: 'Abraço de 3 Minutos', text: 'Um abraço de três minutos. Na hora que você quiser, sem pressa. Eu só aviso quando acabar o tempo, e só se você deixar.', kind: 'small' },
  { type: 'all', q: 'O que não pode faltar quando vamos juntos ao cinema?',
    options: ['Refri e água', 'Pipoca temperada e bala Fini', 'Fazer a crítica do filme após a sessão', 'Muitos beijinhos'],
    allDoneText: 'Todas! Tudo isso é bom, mas o melhor do cinema é estar com você. ❤️',
    allDoneHtml: '<span class="pauseLead">Todas!</span><span class="pauseRest">Tudo isso é bom, mas o melhor do cinema é estar com você. ❤️</span>',
    title: 'Cineminha', text: 'Um cineminha, com direito a pipoca e a escolha do filme. Depois, a gente faz a crítica juntos.', kind: 'mid' },
  { type: 'quiz', q: 'Qual foi a coisa mais engraçada que aconteceu com a gente?',
    options: ['Vini caindo da cama'], correct: 0,
    afterCorrect: 'cotovelo',
    title: 'Café ao Pôr do Sol', text: 'Um café ao pôr do sol. Eu já sei o lugar perfeito, só falta você escolher o dia.', kind: 'small' },
  { type: 'quiz', q: 'Qual é o nome do cachorrinho sapeca que ficou uns dias aqui em casa?',
    options: ['Pitty', 'Clarisse', 'Fred', 'Slash'], correct: 3,
    title: 'Silêncio a Dois', text: 'Um silêncio a dois. Na hora que você precisar, ficamos juntinhos, em silêncio, sem falar nada, e eu fico o tempo que for.', kind: 'small' },
  { type: 'quiz', q: 'Quem é a Médica Patologista mais esforçada, mais foda, mais dedicada, mais linda e maravilhosa, mais cheirosa e perfeita que existe??',
    options: ['Princesa Victoria !!!'], correct: 0,
    afterCorrect: 'unica',
    title: 'Um Livro', text: 'Vale um livro daquela coleção de capa dura que você está montando. Me manda o nome e a edição, que eu compro pra você. ☺️', kind: 'big' }
];

// ---------- ARVORE DE NATAL ILUSTRADA DO ZERO (viewBox 340 x 460) ----------
const svg = $('treeSvg');
const CX = 170;

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  (parent || svg).appendChild(e);
  return e;
}

const defs = el('defs', {});
function addLG(id, x1, y1, x2, y2, stops) {
  const g = el('linearGradient', { id, x1, y1, x2, y2 }, defs);
  stops.forEach(([off, col, op]) => {
    const a = { offset: off + '%', 'stop-color': col };
    if (op !== undefined) a['stop-opacity'] = op;
    el('stop', a, g);
  });
}
function addRG(id, cx, cy, r, stops, fx, fy) {
  const attrs = { id, cx, cy, r };
  if (fx !== undefined) attrs.fx = fx;
  if (fy !== undefined) attrs.fy = fy;
  const g = el('radialGradient', attrs, defs);
  stops.forEach(([off, col, op]) => {
    const a = { offset: off + '%', 'stop-color': col };
    if (op !== undefined) a['stop-opacity'] = op;
    el('stop', a, g);
  });
}

// Gradientes de luz ambiente, galhos, tronco, vaso e enfeites
addRG('treeBackGlow', '50%', '48%', '52%', [
  [0, '#ffcf70', 0.2], [45, '#c94038', 0.08], [100, '#000000', 0]
]);

// Paleta organica de pinheiro alpino (luz quente vindo de cima-esquerda)
addLG('boughBack', '0%', '0%', '100%', '100%', [
  [0, '#0d341c'], [55, '#082312'], [100, '#04140a']
]);
addLG('boughLeft', '10%', '0%', '92%', '100%', [
  [0, '#368a4d'], [38, '#216335'], [82, '#103c1e'], [100, '#092412']
]);
addLG('boughCenter', '20%', '0%', '85%', '100%', [
  [0, '#2f7d44'], [45, '#1b572d'], [88, '#0d3419'], [100, '#072010']
]);
addLG('boughRight', '0%', '10%', '100%', '95%', [
  [0, '#256b39'], [45, '#154724'], [88, '#0a2b15'], [100, '#061a0c']
]);
addLG('boughTopLight', '18%', '0%', '80%', '100%', [
  [0, '#449e5c'], [42, '#256d3a'], [100, '#0e371c']
]);

// Tronco de cedro
addLG('cedarBark', '0%', '0%', '100%', '0%', [
  [0, '#3a2010'], [26, '#6e4223'], [52, '#573219'], [82, '#3d210f'], [100, '#241207']
]);

// Urna/vaso classico vinho-escuro com aros de latao escovado
addLG('urnBody', '0%', '0%', '100%', '0%', [
  [0, '#3c0910'], [24, '#7d1826'], [48, '#62101c'], [78, '#3f0810'], [100, '#240409']
]);
addLG('brassRim', '0%', '0%', '100%', '0%', [
  [0, '#855c12'], [24, '#f2ca68'], [46, '#fff0b3'], [74, '#cfa038'], [100, '#6e4a0c']
]);

// Saia de veludo vermelho
addRG('velvetSkirt', '46%', '32%', '62%', [
  [0, '#b51e2c'], [52, '#7d101c'], [85, '#4c070f'], [100, '#2c0307']
]);

// Gradientes 3D das bolinhas de vidro (com brilho especular e luz de contorno/rim light)
const baubleThemes = {
  ruby:      [[0, '#ffcbd2'], [18, '#ef3648'], [58, '#a60f20'], [84, '#5e0510'], [100, '#871c29']],
  champagne: [[0, '#ffffff'], [20, '#fce08a'], [58, '#d49d2a'], [84, '#80570b'], [100, '#b38328']],
  pearl:     [[0, '#ffffff'], [24, '#fdf5e6'], [62, '#d8cab4'], [86, '#968773'], [100, '#bfb29f']],
  sapphire:  [[0, '#d6f0ff'], [20, '#3b8fe0'], [58, '#164b91'], [84, '#09224a'], [100, '#205996']],
  rosegold:  [[0, '#fff0f2'], [20, '#f09cae'], [58, '#bd566d'], [84, '#6e2334'], [100, '#9c4156']]
};
Object.keys(baubleThemes).forEach(k => {
  addRG('orb_' + k, '50%', '50%', '55%', baubleThemes[k], '34%', '28%');
});
addLG('finialGlass', '0%', '0%', '100%', '0%', [
  [0, '#8c5e0e'], [30, '#ffe99e'], [62, '#dea830'], [100, '#784e09']
]);
addRG('starAura', '50%', '50%', '50%', [
  [0, '#fff8d4', 0.96], [32, '#ffd65c', 0.56], [66, '#ffae24', 0.16], [100, '#ffae24', 0]
]);

// 1) Brilho quente atras da arvore
el('ellipse', { cx: CX, cy: 235, rx: 138, ry: 185, fill: 'url(#treeBackGlow)' });

// 2) Saia de veludo na base + sombra no chao
const baseG = el('g', { id: 'treeBase' });
el('ellipse', { cx: CX, cy: 446, rx: 122, ry: 15, fill: 'rgba(0,0,0,0.52)' }, baseG);
el('ellipse', { cx: CX, cy: 440, rx: 108, ry: 15, fill: 'url(#velvetSkirt)', stroke: '#e0b754', 'stroke-width': 1.4 }, baseG);
el('ellipse', { cx: CX, cy: 440, rx: 103, ry: 12.6, fill: 'none', stroke: 'rgba(255, 228, 150, 0.45)', 'stroke-width': 0.8, 'stroke-dasharray': '3.5 3' }, baseG);
[-68, -36, -12, 16, 44, 72].forEach(dx => {
  el('path', {
    d: 'M' + (CX + dx * 0.35) + ' 433 Q' + (CX + dx * 0.72) + ' 441 ' + (CX + dx) + ' 449',
    stroke: 'rgba(30, 2, 6, 0.35)', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round'
  }, baseG);
});

// 3) Vaso/Urna classica com aros de latao e tronco de cedro
el('ellipse', { cx: CX, cy: 441, rx: 35, ry: 5.5, fill: 'rgba(0,0,0,0.45)' }, baseG);
el('path', {
  d: 'M' + (CX - 33) + ' 402 C' + (CX - 34) + ' 418 ' + (CX - 28) + ' 434 ' + (CX - 25) + ' 440 L' + (CX + 25) + ' 440 C' + (CX + 28) + ' 434 ' + (CX + 34) + ' 418 ' + (CX + 33) + ' 402 Z',
  fill: 'url(#urnBody)', stroke: '#2c050a', 'stroke-width': 1.2
}, baseG);
[-18, -6, 6, 18].forEach(dx => {
  el('path', {
    d: 'M' + (CX + dx) + ' 407 C' + (CX + dx * 0.92) + ' 419 ' + (CX + dx * 0.85) + ' 429 ' + (CX + dx * 0.8) + ' 436',
    stroke: dx < 0 ? 'rgba(255, 195, 180, 0.14)' : 'rgba(20, 2, 5, 0.25)', 'stroke-width': 1.6, fill: 'none'
  }, baseG);
});
el('rect', { x: CX - 36, y: 396, width: 72, height: 8, rx: 3.5, fill: 'url(#brassRim)', stroke: '#5c3d08', 'stroke-width': 0.9 }, baseG);
el('rect', { x: CX - 27, y: 435, width: 54, height: 6.5, rx: 3, fill: 'url(#brassRim)', stroke: '#5c3d08', 'stroke-width': 0.9 }, baseG);
el('ellipse', { cx: CX, cy: 397, rx: 31, ry: 3.5, fill: '#220f08' }, baseG);

// Tronco de cedro
el('path', {
  d: 'M' + (CX - 14) + ' 366 C' + (CX - 13) + ' 380 ' + (CX - 15) + ' 390 ' + (CX - 16) + ' 398 L' + (CX + 16) + ' 398 C' + (CX + 15) + ' 390 ' + (CX + 13) + ' 380 ' + (CX + 14) + ' 366 Z',
  fill: 'url(#cedarBark)', stroke: '#211006', 'stroke-width': 1
}, baseG);
el('path', { d: 'M' + (CX - 5) + ' 374 Q' + (CX - 7) + ' 385 ' + (CX - 5) + ' 396', stroke: 'rgba(180,120,72,0.32)', 'stroke-width': 1.4, fill: 'none' }, baseG);
el('path', { d: 'M' + (CX + 4) + ' 376 Q' + (CX + 6) + ' 386 ' + (CX + 5) + ' 396', stroke: 'rgba(30,14,5,0.45)', 'stroke-width': 1.3, fill: 'none' }, baseG);

// 4) FOLHAGEM ORGANICA EM 7 CAMADAS DE GALHOS DE PINHEIRO (sem triangulos zigue-zague)
const foliageG = el('g', { id: 'foliage' });

function drawBoughCluster(cx, topY, botY, halfW, lobes, fill, strokeCol, highlight) {
  const pts = [];
  let d = 'M ' + cx.toFixed(1) + ' ' + topY.toFixed(1) + ' ';
  d += 'C ' + (cx - halfW * 0.34).toFixed(1) + ' ' + (topY + (botY - topY) * 0.36).toFixed(1) + ', ' +
       (cx - halfW * 0.84).toFixed(1) + ' ' + (botY - (botY - topY) * 0.24).toFixed(1) + ', ' +
       (cx - halfW).toFixed(1) + ' ' + (botY - 5).toFixed(1) + ' ';

  const step = (halfW * 2) / lobes;
  for (let i = 0; i < lobes; i++) {
    const x0 = cx - halfW + i * step;
    const x1 = x0 + step;
    const xm = (x0 + x1) / 2;
    const distNorm = Math.abs((xm - cx) / halfW);
    const arch = (1 - distNorm * distNorm) * 14;
    const droop = botY + arch + (i % 2 === 0 ? 4.5 : -1.2);
    const notchY = botY + (1 - Math.pow(Math.abs((x1 - cx) / halfW), 2)) * 12 - 7.5;
    if (i < lobes - 1) {
      d += 'Q ' + xm.toFixed(1) + ' ' + (droop + 6).toFixed(1) + ' ' + (x1 - step * 0.14).toFixed(1) + ' ' + (droop - 1.5).toFixed(1) + ' ';
      d += 'Q ' + (x1 - step * 0.04).toFixed(1) + ' ' + notchY.toFixed(1) + ' ' + x1.toFixed(1) + ' ' + (notchY + 2).toFixed(1) + ' ';
    } else {
      d += 'Q ' + xm.toFixed(1) + ' ' + (droop + 5).toFixed(1) + ' ' + (cx + halfW).toFixed(1) + ' ' + (botY - 5).toFixed(1) + ' ';
    }
    pts.push({ xm, droop });
  }

  d += 'C ' + (cx + halfW * 0.84).toFixed(1) + ' ' + (botY - (botY - topY) * 0.24).toFixed(1) + ', ' +
       (cx + halfW * 0.34).toFixed(1) + ' ' + (topY + (botY - topY) * 0.36).toFixed(1) + ', ' +
       cx.toFixed(1) + ' ' + topY.toFixed(1) + ' Z';

  el('path', {
    d,
    fill,
    stroke: strokeCol || '#061c0e',
    'stroke-width': 0.9,
    'stroke-linejoin': 'round'
  }, foliageG);

  if (highlight) {
    const texG = el('g', { opacity: 0.9 }, foliageG);
    pts.forEach((p, idx) => {
      const isSunlit = p.xm <= cx + halfW * 0.22;
      const sx = p.xm - (p.xm - cx) * 0.24;
      const sy = topY + (p.droop - topY) * 0.45;
      el('path', {
        d: 'M ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' Q ' + (p.xm - 2).toFixed(1) + ' ' + (p.droop - 8).toFixed(1) + ' ' + p.xm.toFixed(1) + ' ' + (p.droop - 1).toFixed(1),
        stroke: isSunlit ? 'rgba(155, 228, 168, 0.13)' : 'rgba(105, 178, 122, 0.08)',
        'stroke-width': 1.15,
        'stroke-linecap': 'round',
        fill: 'none'
      }, texG);
      if (idx % 2 === 0 || halfW < 55) {
        el('path', {
          d: 'M ' + (p.xm - 5).toFixed(1) + ' ' + (p.droop - 7).toFixed(1) + ' L ' + (p.xm - 8).toFixed(1) + ' ' + (p.droop - 2).toFixed(1) +
             ' M ' + (p.xm + 4).toFixed(1) + ' ' + (p.droop - 7).toFixed(1) + ' L ' + (p.xm + 7).toFixed(1) + ' ' + (p.droop - 2).toFixed(1),
          stroke: isSunlit ? 'rgba(175, 236, 185, 0.11)' : 'rgba(120, 185, 132, 0.06)',
          'stroke-width': 0.9,
          'stroke-linecap': 'round',
          fill: 'none'
        }, texG);
      }
    });
    el('path', {
      d: 'M ' + (cx - halfW * 0.94).toFixed(1) + ' ' + (botY - 6).toFixed(1) + ' Q ' + (cx - halfW * 0.72).toFixed(1) + ' ' + (botY - 12).toFixed(1) + ' ' + (cx - halfW * 0.56).toFixed(1) + ' ' + (botY - 18).toFixed(1),
      stroke: 'rgba(220, 245, 230, 0.18)',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
      fill: 'none'
    }, texG);
  }
}

const firTiers = [
  { top: 306, bot: 382, w: 128, lobes: 9 },
  { top: 256, bot: 334, w: 112, lobes: 8 },
  { top: 210, bot: 286, w: 96,  lobes: 7 },
  { top: 168, bot: 240, w: 80,  lobes: 6 },
  { top: 130, bot: 196, w: 64,  lobes: 5 },
  { top: 96,  bot: 154, w: 48,  lobes: 5 },
  { top: 64,  bot: 116, w: 32,  lobes: 4 }
];

firTiers.forEach((t, ti) => {
  drawBoughCluster(CX + 2, t.top + 3, t.bot + 5, t.w + 5, t.lobes, 'url(#boughBack)', '#031209', false);
  drawBoughCluster(CX - t.w * 0.24, t.top + 6, t.bot - 1, t.w * 0.72, Math.max(3, t.lobes - 2), ti >= 5 ? 'url(#boughTopLight)' : 'url(#boughLeft)', '#072110', true);
  drawBoughCluster(CX + t.w * 0.24, t.top + 6, t.bot - 1, t.w * 0.72, Math.max(3, t.lobes - 2), 'url(#boughRight)', '#061a0d', true);
  drawBoughCluster(CX, t.top, t.bot + 2, t.w * 0.76, Math.max(4, t.lobes - 1), ti >= 5 ? 'url(#boughTopLight)' : 'url(#boughCenter)', '#072111', true);
});

el('path', {
  d: 'M ' + CX + ' 56 C ' + (CX - 5) + ' 64, ' + (CX - 11) + ' 74, ' + (CX - 14) + ' 82 Q ' + CX + ' 88 ' + (CX + 14) + ' 82 C ' + (CX + 11) + ' 74, ' + (CX + 5) + ' 64, ' + CX + ' 56 Z',
  fill: 'url(#boughTopLight)',
  stroke: '#092412',
  'stroke-width': 0.8
}, foliageG);

// 5) FIOS DE LUZES DELICADOS (sem linhas amarelas/guirlanda!)
const tmpPath = el('path', { d: '', fill: 'none', stroke: 'none' }, defs);
const lightsG = el('g', { id: 'lights' });
const strands = [
  { d: 'M' + (CX - 104) + ' 366 Q' + (CX - 48) + ' 388 ' + CX + ' 374 T' + (CX + 104) + ' 364', pts: 8 },
  { d: 'M' + (CX - 86) + ' 308 Q' + (CX - 38) + ' 328 ' + CX + ' 316 T' + (CX + 86) + ' 306', pts: 7 },
  { d: 'M' + (CX - 68) + ' 252 Q' + (CX - 28) + ' 270 ' + CX + ' 258 T' + (CX + 68) + ' 250', pts: 6 },
  { d: 'M' + (CX - 48) + ' 196 Q' + (CX - 18) + ' 210 ' + CX + ' 202 T' + (CX + 48) + ' 194', pts: 5 },
  { d: 'M' + (CX - 28) + ' 138 Q' + CX + ' 148 ' + (CX + 28) + ' 138', pts: 4 }
];
const bulbColors = ['#ffe066', '#ff6474', '#fff5d1', '#78d4ff', '#ffa6cc', '#91f0ab'];
const bulbEls = [];

bulbColors.forEach((col, ci) => {
  addRG('halo' + ci, '50%', '50%', '50%', [[0, '#ffffff', 0.95], [35, col, 0.72], [100, col, 0]]);
});

strands.forEach((s, si) => {
  el('path', { d: s.d, stroke: '#091f11', 'stroke-width': 1.0, fill: 'none', opacity: 0.45 }, lightsG);
  tmpPath.setAttribute('d', s.d);
  const len = tmpPath.getTotalLength();
  for (let i = 0; i < s.pts; i++) {
    const p = tmpPath.getPointAtLength(len * (i + 0.5) / s.pts);
    const ci = (i + si * 2) % bulbColors.length;
    const g = el('g', {
      class: 'bulbG',
      transform: 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')',
      style: '--tw:' + (1.8 + (i % 4) * 0.35).toFixed(2) + 's;--twd:' + ((i * 0.27 + si * 0.4) % 2).toFixed(2) + 's'
    }, lightsG);
    el('circle', { cx: 0, cy: 6.5, r: 12, fill: 'url(#halo' + ci + ')', class: 'bulbHalo' }, g);
    el('rect', { x: -1.9, y: -1.2, width: 3.8, height: 3.6, rx: 0.9, fill: '#223827', stroke: '#101f14', 'stroke-width': 0.45 }, g);
    const b = el('path', {
      d: 'M0 2 C-3.9 3.6 -4.1 10 0 12 C4.1 10 3.9 3.6 0 2 Z',
      class: 'bulb',
      fill: '#465e4e',
      stroke: 'rgba(255,255,255,0.22)',
      'stroke-width': 0.45
    }, g);
    el('ellipse', { cx: -1.1, cy: 5.8, rx: 0.85, ry: 1.9, fill: 'rgba(255,255,255,0.48)' }, g);
    g.dataset.color = bulbColors[ci];
    g.dataset.row = si;
    g.dataset.idx = i;
    g._bulb = b;
    bulbEls.push(g);
  }
});

// 6) ENFEITES REFINADOS REDESENHADOS DO ZERO (bolinhas de vidro com coroa dourada, rim-light e pendentes)
const ornG = el('g', { id: 'ornaments' });
let clipId = 0;

function drawBauble(x, y, r, theme, style) {
  const g = el('g', {}, ornG);
  el('path', {
    d: 'M' + x + ' ' + (y - r - 7.5).toFixed(1) + ' C' + (x - 1.5).toFixed(1) + ' ' + (y - r - 5).toFixed(1) + ' ' + x + ' ' + (y - r - 3.5).toFixed(1) + ' ' + x + ' ' + (y - r - 2.2).toFixed(1),
    stroke: '#dfba5c', 'stroke-width': 0.75, fill: 'none', 'stroke-linecap': 'round'
  }, g);
  el('circle', { cx: x, cy: (y - r - 2.2).toFixed(1), r: 1.5, fill: 'none', stroke: '#f0cc6e', 'stroke-width': 0.85 }, g);
  el('path', {
    d: 'M' + (x - 2.7).toFixed(1) + ' ' + (y - r + 1.3).toFixed(1) + ' L' + (x - 2.2).toFixed(1) + ' ' + (y - r - 1.6).toFixed(1) + ' L' + (x + 2.2).toFixed(1) + ' ' + (y - r - 1.6).toFixed(1) + ' L' + (x + 2.7).toFixed(1) + ' ' + (y - r + 1.3).toFixed(1) + ' Z',
    fill: 'url(#brassRim)', stroke: '#6e4b0a', 'stroke-width': 0.45
  }, g);

  el('circle', { cx: (x + 1.4).toFixed(1), cy: (y + 2.1).toFixed(1), r: (r * 0.98).toFixed(1), fill: 'rgba(0,0,0,0.32)' }, g);
  el('circle', { cx: x, cy: y, r, fill: 'url(#orb_' + theme + ')', stroke: 'rgba(0,0,0,0.25)', 'stroke-width': 0.55 }, g);

  if (style === 'band') {
    clipId++;
    const cp = el('clipPath', { id: 'oc' + clipId }, defs);
    el('circle', { cx: x, cy: y, r: (r - 0.35).toFixed(2) }, cp);
    const sg = el('g', { 'clip-path': 'url(#oc' + clipId + ')' }, g);
    el('path', {
      d: 'M' + (x - r - 2) + ' ' + (y - 1.2) + ' Q' + x + ' ' + (y + 3.2) + ' ' + (x + r + 2) + ' ' + (y - 1.2),
      stroke: 'rgba(255, 236, 172, 0.72)', 'stroke-width': 1.8, fill: 'none'
    }, sg);
    el('path', {
      d: 'M' + (x - r - 2) + ' ' + (y + 2.2) + ' Q' + x + ' ' + (y + 6.4) + ' ' + (x + r + 2) + ' ' + (y + 2.2),
      stroke: 'rgba(255, 236, 172, 0.42)', 'stroke-width': 0.9, fill: 'none', 'stroke-dasharray': '2 1.8'
    }, sg);
  } else if (style === 'starburst') {
    const sr = r * 0.48;
    el('path', {
      d: 'M' + x + ' ' + (y - sr).toFixed(1) + ' L' + (x + sr * 0.28).toFixed(1) + ' ' + (y - sr * 0.28).toFixed(1) +
         ' L' + (x + sr).toFixed(1) + ' ' + y + ' L' + (x + sr * 0.28).toFixed(1) + ' ' + (y + sr * 0.28).toFixed(1) +
         ' L' + x + ' ' + (y + sr).toFixed(1) + ' L' + (x - sr * 0.28).toFixed(1) + ' ' + (y + sr * 0.28).toFixed(1) +
         ' L' + (x - sr).toFixed(1) + ' ' + y + ' L' + (x - sr * 0.28).toFixed(1) + ' ' + (y - sr * 0.28).toFixed(1) + ' Z',
      fill: 'rgba(255, 245, 205, 0.78)'
    }, g);
  }

  const rx1 = (x - r * 0.34).toFixed(1);
  const ry1 = (y - r * 0.34).toFixed(1);
  el('ellipse', {
    cx: rx1, cy: ry1,
    rx: (r * 0.29).toFixed(1), ry: (r * 0.16).toFixed(1),
    transform: 'rotate(-34 ' + rx1 + ' ' + ry1 + ')',
    fill: 'rgba(255,255,255,0.82)'
  }, g);
  el('circle', { cx: (x - r * 0.12).toFixed(1), cy: (y - r * 0.56).toFixed(1), r: 0.85, fill: 'rgba(255,255,255,0.92)' }, g);
  el('path', {
    d: 'M' + (x + r * 0.22).toFixed(1) + ' ' + (y + r * 0.74).toFixed(1) + ' A' + (r * 0.78).toFixed(1) + ' ' + (r * 0.78).toFixed(1) + ' 0 0 0 ' + (x + r * 0.74).toFixed(1) + ' ' + (y + r * 0.22).toFixed(1),
    stroke: 'rgba(255, 242, 210, 0.34)', 'stroke-width': 0.9, fill: 'none', 'stroke-linecap': 'round'
  }, g);
}

const baubleList = [
  // base
  [CX - 94, 354, 7.4, 'ruby', 'classic'],
  [CX - 54, 344, 8.2, 'champagne', 'starburst'],
  [CX - 14, 362, 8.0, 'ruby', 'band'],
  [CX + 30, 358, 7.8, 'pearl', 'classic'],
  [CX + 72, 346, 8.2, 'ruby', 'starburst'],
  [CX + 100, 362, 7.0, 'champagne', 'classic'],
  // camada 2
  [CX - 76, 294, 7.6, 'sapphire', 'classic'],
  [CX - 34, 298, 7.8, 'rosegold', 'band'],
  [CX + 16, 294, 7.8, 'champagne', 'starburst'],
  [CX + 62, 298, 7.6, 'ruby', 'classic'],
  // camada 3
  [CX - 56, 238, 7.2, 'champagne', 'classic'],
  [CX - 10, 242, 7.4, 'ruby', 'band'],
  [CX + 40, 238, 7.2, 'sapphire', 'starburst'],
  // camada 4
  [CX - 36, 184, 6.6, 'rosegold', 'classic'],
  [CX + 10, 188, 6.8, 'champagne', 'classic'],
  [CX + 44, 182, 6.4, 'ruby', 'starburst'],
  // camadas superiores
  [CX - 22, 134, 5.8, 'pearl', 'classic'],
  [CX + 22, 136, 5.8, 'ruby', 'classic'],
  [CX - 4, 102, 5.2, 'champagne', 'starburst']
];
baubleList.forEach(([x, y, r, theme, style]) => drawBauble(x, y, r, theme, style));

// Pendentes facetados de vidro dourado
[[CX - 70, 326], [CX + 50, 326], [CX - 46, 268], [CX + 46, 266], [CX - 24, 212], [CX + 24, 210]].forEach(([x, y]) => {
  const g = el('g', {}, ornG);
  el('line', { x1: x, y1: y - 13, x2: x, y2: y - 8, stroke: '#dfba5c', 'stroke-width': 0.75 }, g);
  el('rect', { x: x - 1.9, y: y - 9.2, width: 3.8, height: 2.3, rx: 0.6, fill: 'url(#brassRim)' }, g);
  el('path', {
    d: 'M' + x + ' ' + (y - 7.5) + ' L' + (x - 4.2) + ' ' + (y + 1.2) + ' Q' + x + ' ' + (y + 10.5) + ' ' + (x + 4.2) + ' ' + (y + 1.2) + ' Z',
    fill: 'url(#finialGlass)', stroke: '#7a520a', 'stroke-width': 0.6
  }, g);
  el('path', { d: 'M' + x + ' ' + (y - 6.5) + ' L' + (x - 1.6) + ' ' + (y + 1.2) + ' L' + x + ' ' + (y + 6.8) + ' Z', fill: 'rgba(255,255,255,0.52)' }, g);
});

// 7) ESTRELA FACETADA 3D NO TOPO
const starG = el('g', { id: 'starG' });
const starCX = CX, starCY = 48;
el('path', { d: 'M' + (starCX - 3.6) + ' 64 Q' + starCX + ' 58 ' + (starCX + 3.6) + ' 64', stroke: '#d4a338', 'stroke-width': 2.1, fill: 'none' }, starG);
el('circle', { cx: starCX, cy: starCY, r: 54, fill: 'url(#starAura)', id: 'starGlow', opacity: 0 }, starG);
const raysG = el('g', { id: 'starRays', opacity: 0 }, starG);
for (let i = 0; i < 8; i++) {
  const ang = (i * Math.PI) / 4;
  const rOut = i % 2 === 0 ? 44 : 30;
  const x2 = starCX + Math.cos(ang) * rOut;
  const y2 = starCY + Math.sin(ang) * rOut;
  el('line', {
    x1: starCX, y1: starCY, x2: x2.toFixed(1), y2: y2.toFixed(1),
    stroke: '#fff4bd', 'stroke-width': i % 2 === 0 ? 1.8 : 1.1, 'stroke-linecap': 'round', opacity: i % 2 === 0 ? 0.78 : 0.5
  }, raysG);
}

const outerR = 25, innerR = 10;
const starPts = [];
for (let i = 0; i < 10; i++) {
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  const rad = i % 2 === 0 ? outerR : innerR;
  starPts.push([starCX + Math.cos(a) * rad, starCY + Math.sin(a) * rad]);
}
const starFacetEls = [];
for (let i = 0; i < 10; i++) {
  const p1 = starPts[i];
  const p2 = starPts[(i + 1) % 10];
  const isLight = i % 2 === 0;
  const poly = el('polygon', {
    points: starCX + ',' + starCY + ' ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1),
    fill: isLight ? '#a68d4a' : '#735e2c',
    stroke: '#bf9128',
    'stroke-width': 0.55,
    'stroke-linejoin': 'round'
  }, starG);
  poly.dataset.light = isLight ? '1' : '0';
  starFacetEls.push(poly);
}
el('circle', { cx: starCX, cy: starCY, r: 3.1, fill: '#dec47d', id: 'starCore' }, starG);

function igniteStar() {
  starFacetEls.forEach(p => {
    p.setAttribute('fill', p.dataset.light === '1' ? '#fff4b8' : '#f2bc30');
    p.setAttribute('stroke', '#ffe680');
  });
  $('starCore').setAttribute('fill', '#ffffff');
  $('starGlow').setAttribute('opacity', '1');
  $('starRays').setAttribute('opacity', '1');
  starG.classList.add('on');
}

// Ordena luzes de baixo (row 0) para cima (row 4)
bulbEls.sort((a, b) => Number(a.dataset.row) - Number(b.dataset.row) || Number(a.dataset.idx) - Number(b.dataset.idx));
let lit = 0;
function turnOn(g, surge) {
  g._bulb.style.fill = g.dataset.color;
  g._bulb.style.color = g.dataset.color;
  g.classList.add('on');
  if (surge) {
    g.classList.remove('surge');
    void g.offsetWidth;
    g.classList.add('surge');
  }
}
// Destaque ao acender: o resto da tela escurece suavemente, as luzes novas acendem
// com mais calma e, depois de uma pequena pausa, a tela volta ao normal.
let lightsMomentTimer = null;
function beginLightsMoment() {
  clearTimeout(lightsMomentTimer);
  document.body.classList.add('lightsMoment');
}
function endLightsMoment(delay) {
  clearTimeout(lightsMomentTimer);
  lightsMomentTimer = setTimeout(() => document.body.classList.remove('lightsMoment'), delay);
}
// Acende as luzes da etapa com o destaque e chama onDone so depois que a tela
// voltou totalmente ao normal (destaque + transicao de clarear).
const LIGHTS_HOLD = 1100;      // tempo com o destaque depois da ultima luz
const LIGHTS_FADE_BACK = 750;  // transicao de 0,7 s para a tela clarear
function lightBulbs(n, onDone) {
  let k = 0;
  const total = Math.min(n, bulbEls.length - lit);
  if (total <= 0) { if (onDone) onDone(); return; }
  beginLightsMoment();
  const t = setInterval(() => {
    if (lit >= bulbEls.length || k >= n) {
      clearInterval(t);
      endLightsMoment(LIGHTS_HOLD);
      if (onDone) setTimeout(onDone, LIGHTS_HOLD + LIGHTS_FADE_BACK);
      return;
    }
    turnOn(bulbEls[lit++], true);
    k++;
  }, 300);
}
function lightAllCascade(onComplete) {
  beginLightsMoment();
  const maxRow = 4;
  for (let r = 0; r <= maxRow; r++) {
    setTimeout(() => {
      bulbEls.filter(g => Number(g.dataset.row) === r).forEach((g, idx) => {
        setTimeout(() => turnOn(g, true), idx * 38);
      });
      if (r === maxRow) {
        lit = bulbEls.length;
        if (onComplete) setTimeout(onComplete, 260);
        endLightsMoment(1500);
      }
    }, r * 220);
  }
}

// ---------- PRESENTINHOS EMBAIXO DA ARVORE ----------
const giftEls = [];
steps.forEach(s => {
  const d = document.createElement('div');
  d.innerHTML = giftSVG(s.kind, 'giftSvg ' + (s.kind === 'mid' ? 'mid' : s.kind === 'big' ? 'big' : ''));
  const node = d.firstElementChild;
  $('giftRow').appendChild(node);
  giftEls.push(node);
});

// ---------- MUSICA (opcional: oculta botao se nao houver source) ----------
const bgm = $('bgm');
const hasMusicSource = !!(bgm.querySelector('source') || bgm.getAttribute('src'));
$('soundBtn').onclick = () => {
  if (bgm.paused) { bgm.volume = 0.3; bgm.play(); $('soundBtn').textContent = 'Parar'; }
  else { bgm.pause(); $('soundBtn').textContent = 'Música'; }
};

// ---------- TELAS ----------
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}
function normalize(s) {
  return s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
}
const WELCOME_DEFAULT = 'O certo era <b>Princesa Victoria</b>,<br>mas tudo bem, dessa vez eu deixo passar.';
const WELCOME_PRINCESA = '<b>Princesa Victoria</b>, é você mesma! ✨';
function tryEnter() {
  const n = normalize($('nameInput').value);
  // Aceita apenas 'vic', 'victoria' ou 'princesa victoria' (sempre com C). Sem C nao passa.
  const princesa = n === 'princesa victoria';
  if (n === 'vic' || n === 'victoria' || princesa) {
    $('welcomeText').innerHTML = princesa ? WELCOME_PRINCESA : WELCOME_DEFAULT;
    show('welcome');
    if (hasMusicSource) $('soundBtn').style.display = 'block';
    setTimeout(() => show('letter'), 5200);
  } else {
    $('gateMsg').textContent = 'Hmm, você não parece ser a pessoa certa. Esse presente tem destinatária.';
  }
}
$('gateBtn').onclick = tryEnter;
$('nameInput').addEventListener('keydown', e => { if (e.key === 'Enter') tryEnter(); });

// ---------- QUIZ (UX direta: pergunta aparece logo abaixo do presente fechado) ----------
let current = 0;
const panel = $('panel');
$('startBtn').onclick = () => { show('stage'); showStep(); };

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const WRONG_MSGS = [
  'Hmm, essa não foi. Tenta outra? 🎄',
  'Quase! Essa opção já apagou, escolhe outra.',
  'Não foi dessa vez, mas você tem outra chance.',
  'Essa também não. Continua, você consegue!'
];
const RIGHT_MSGS = ['Isso mesmo! ✨', 'Acertou! 🎁', 'Certinho, Princesa! ✨'];
const ALL_MSGS = ['Essa também! ❤️', 'E essa também!', 'Mais uma certinha!', 'Também! ✨'];

function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function showStep() {
  // Se a proxima pergunta chegar enquanto as luzes ainda estao em destaque, encerra o destaque na hora
  clearTimeout(lightsMomentTimer);
  document.body.classList.remove('lightsMoment');
  giftEls.forEach((g, i) => g.classList.toggle('current', i === current));
  const s = steps[current];
  const many = s.options.length > 5;
  panel.innerHTML =
    '<div class="card' + (many ? ' manyOpts' : '') + '">' +
      '<div class="questionGiftHeader">' +
        giftSVG(s.kind, 'panelGift wiggle') +
        '<div class="stepBadge">Presente ' + (current + 1) + ' de ' + steps.length + '</div>' +
      '</div>' +
      '<h2>' + esc(s.q) + '</h2>' +
      '<div id="options" class="' + (many ? 'grid2' : '') + '"></div>' +
      '<div class="msg" id="quizMsg"></div>' +
      (s.type === 'all' ? '<div class="allCounter" id="allCounter">0 de ' + s.options.length + ' descobertas</div>' : '') +
    '</div>';
  s.options.forEach((opt, idx) => {
    const b = document.createElement('div');
    b.className = 'option';
    b.setAttribute('role', 'button');
    b.dataset.idx = idx;
    b.innerHTML = '<span class="optLetter">' + LETTERS[idx] + '</span><span class="optText">' + esc(opt) + '</span><span class="optMark" aria-hidden="true"></span>';
    if (many && idx === s.options.length - 1 && s.options.length % 2 === 1) b.classList.add('wide');
    b.onclick = () => answer(idx, b);
    $('options').appendChild(b);
  });
}

function lockAllOptions() {
  document.querySelectorAll('#options .option').forEach(o => { o.classList.add('locked'); o.style.pointerEvents = 'none'; });
}

function answer(idx, chosenEl) {
  const s = steps[current];
  if (!chosenEl || chosenEl.classList.contains('blocked') || chosenEl.classList.contains('picked') || chosenEl.classList.contains('locked')) return;
  const msg = $('quizMsg');

  if (s.type === 'placeholder') {
    chosenEl.classList.add('selected');
    msg.textContent = s.replies[idx];
    lockAllOptions();
    setTimeout(openReward, 900);
    return;
  }

  if (s.type === 'all') {
    chosenEl.classList.add('picked');
    chosenEl.querySelector('.optMark').textContent = '✓';
    const total = s.options.length;
    const done = document.querySelectorAll('#options .option.picked').length;
    $('allCounter').textContent = done + ' de ' + total + ' descobertas';
    msg.className = 'msg ok';
    if (done < total) {
      msg.textContent = ALL_MSGS[(done - 1) % ALL_MSGS.length];
    } else {
      msg.textContent = 'Todas! ❤️';
      lockAllOptions();
      setTimeout(() => showPause(s.allDoneHtml || esc(s.allDoneText), ''), 900);
    }
    return;
  }

  // type 'quiz'
  if (idx !== s.correct) {
    chosenEl.classList.add('blocked');
    chosenEl.setAttribute('aria-disabled', 'true');
    chosenEl.querySelector('.optMark').textContent = '✕';
    const wrongCount = document.querySelectorAll('#options .option.blocked').length;
    msg.className = 'msg nope';
    msg.textContent = WRONG_MSGS[(wrongCount - 1) % WRONG_MSGS.length];
    chosenEl.classList.remove('shakeNo');
    void chosenEl.offsetWidth;
    chosenEl.classList.add('shakeNo');
    return;
  }

  chosenEl.classList.add('right');
  chosenEl.querySelector('.optMark').textContent = '✓';
  lockAllOptions();
  msg.className = 'msg ok';
  msg.textContent = RIGHT_MSGS[current % RIGHT_MSGS.length];
  if (s.afterCorrect === 'revanche') {
    setTimeout(showRevanche, 1100);
  } else if (s.afterCorrect === 'cotovelo') {
    setTimeout(() => showPause(esc('Meu cotovelo nem melhorou ainda\u00a0😤'), ''), 1100);
  } else if (s.afterCorrect === 'unica') {
    setTimeout(showUnica, 1000);
  } else {
    setTimeout(openReward, 1100);
  }
}

// Etapa de pausa com botao Continuar (mesmo estilo da revanche)
function showPause(text, icon) {
  panel.innerHTML =
    '<div class="card revancheCard pauseCard">' +
      (icon ? '<div class="revancheFace pauseIcon" aria-hidden="true">' + icon + '</div>' : '') +
      '<div class="revancheText pauseText' + (icon ? '' : ' noIcon') + '">' + text + '</div>' +
      '<button id="pauseBtn">Continuar</button>' +
    '</div>';
  $('pauseBtn').onclick = () => { $('pauseBtn').disabled = true; openReward(); };
}

// Pergunta 9: sequencia automatica, sem botao
function showUnica() {
  panel.innerHTML =
    '<div class="card revancheCard unicaCard">' +
      '<div class="unicaText" id="unicaText">Não existe outra alternativa. Você é única, é especial, é a mais mais da parada toda!</div>' +
      '<div class="unicaFoda" id="unicaFoda" aria-live="polite"></div>' +
    '</div>';
  setTimeout(() => {
    const f = $('unicaFoda');
    if (f) { f.textContent = 'Você é FODA, Vic !!!'; f.classList.add('show'); }
  }, 3800);
  setTimeout(openReward, 3800 + 3600);
}

function showRevanche() {
  panel.innerHTML =
    '<div class="card revancheCard">' +
      '<div class="revancheFace" aria-hidden="true">😈</div>' +
      '<div class="revancheText">Vai ter revanche!</div>' +
      '<button id="revancheBtn">Continuar</button>' +
    '</div>';
  $('revancheBtn').onclick = () => { $('revancheBtn').disabled = true; openReward(); };
}

function ticketHTML(s, top) {
  const cls = s.kind === 'big' ? 'goldv' : s.kind === 'mid' ? 'redv' : '';
  return '<div class="ticket ' + cls + '"><div class="top">★ ' + top + ' ★</div><div class="vale">VALE</div><div class="name">' + s.title + '</div><p class="desc">' + s.text + '</p></div>';
}

function openReward() {
  const s = steps[current];
  if (s.kind === 'big') { startSuspense(); return; }
  // Primeiro acendem as luzes desta etapa (com o destaque); o presente so abre
  // depois que a tela voltou ao normal, para o vale ficar legivel.
  const stage = current;
  lightBulbs(Math.ceil((bulbEls.length - 4) / (steps.length - 1)), () => {
    if (current === stage) revealReward(s);
  });
}

function revealReward(s) {
  panel.innerHTML = '<div class="card"><div class="giftStage">' + giftSVG(s.kind, 'bigGift shake') + '<div class="burst">' + makeSparks(18) + '</div></div></div>';
  const g = panel.querySelector('.bigGift');
  const b = panel.querySelector('.burst');
  setTimeout(() => {
    g.classList.remove('shake');
    g.classList.add('open');
    b.classList.add('go');
  }, 560);
  setTimeout(() => {
    panel.innerHTML = '<div class="card">' + ticketHTML(s, 'PRESENTE DE NATAL') + '<button id="nextBtn">Próximo presente</button></div>';
    giftEls[current].classList.remove('current');
    giftEls[current].classList.add('opened');
    $('nextBtn').onclick = () => { current++; showStep(); };
  }, 1900);
}

// ---------- SUSPENSE ANTES DO PRESENTE FINAL ----------
function startSuspense() {
  const lines = [
    'Você chegou até aqui, Princesa Victoria.',
    'Tem certeza que está preparada?',
    'Então fecha os olhos... e respira fundo.'
  ];
  let i = 0;
  (function next() {
    if (i < lines.length) {
      panel.innerHTML = '<div class="card"><div class="suspenseWrap"><div class="suspenseLine"></div><div id="suspenseText">' + lines[i] + '</div><div class="suspenseLine"></div></div></div>';
      i++;
      setTimeout(next, 2800);
    } else {
      startFinale();
    }
  })();
}

// ---------- FOGOS DE ARTIFICIO (cheios, brilhantes, atras da arvore) ----------
const cv = $('fireworks');
const ctx = cv.getContext('2d');
let fwW = 0, fwH = 0;
function sizeFw() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fwW = window.innerWidth;
  fwH = window.innerHeight;
  cv.width = fwW * dpr;
  cv.height = fwH * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
sizeFw();
addEventListener('resize', sizeFw);

let rockets = [];
let particles = [];
let fwRunning = false;

const fwPalettes = [
  ['#fff4bf', '#ffd24c', '#ff9f2e'],
  ['#ffe3eb', '#ff6e91', '#ff2e63'],
  ['#e3f8ff', '#7ce0ff', '#38a8ff'],
  ['#fff9e0', '#ffe066', '#ffffff'],
  ['#f5e0ff', '#d48cff', '#ff75b5'],
  ['#e6ffed', '#8affb0', '#ffd24c']
];

const MAX_ROCKETS = 4;
const MAX_PARTICLES = 700;
let fwPaused = false;

function launchRocket() {
  // Nada e criado enquanto a aba esta oculta (evita acumulo ao voltar do alt-tab)
  if (document.hidden || fwPaused) return;
  if (rockets.length >= MAX_ROCKETS) return;
  const leftSide = Math.random() < 0.5;
  const x = leftSide
    ? fwW * (0.08 + Math.random() * 0.28)
    : fwW * (0.64 + Math.random() * 0.28);
  const targetY = fwH * (0.1 + Math.random() * 0.26);
  const pal = fwPalettes[Math.floor(Math.random() * fwPalettes.length)];
  rockets.push({
    x,
    y: fwH + 10,
    vx: (Math.random() - 0.5) * 1.4,
    vy: -(8.5 + Math.random() * 3.8),
    targetY,
    pal,
    trail: []
  });
}

function explodeRocket(r) {
  if (particles.length > MAX_PARTICLES) return;
  const count = 70 + Math.floor(Math.random() * 24);
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
    const sp = 1.6 + Math.random() * 5.2;
    const col = r.pal[i % r.pal.length];
    particles.push({
      x: r.x,
      y: r.y,
      px: r.x,
      py: r.y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 1,
      decay: 0.011 + Math.random() * 0.01,
      size: 1.6 + Math.random() * 2.1,
      col,
      twinkle: Math.random() < 0.35
    });
  }
  for (let i = 0; i < 20; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.6 + Math.random() * 1.8;
    particles.push({
      x: r.x,
      y: r.y,
      px: r.x,
      py: r.y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 1,
      decay: 0.02 + Math.random() * 0.012,
      size: 2.2,
      col: '#ffffff',
      twinkle: true
    });
  }
}

let fwLastT = 0;
let fwLoopActive = false;
let fwFramePending = false;
function requestFwFrame() {
  if (fwFramePending) return;
  fwFramePending = true;
  requestAnimationFrame(fwLoop);
}
function fwLoop(t) {
  fwFramePending = false;
  if (!fwRunning) { fwLoopActive = false; return; }
  if (document.hidden || fwPaused) { fwLoopActive = false; fwLastT = 0; return; }
  fwLoopActive = true;
  // Se o quadro atrasou (aba voltando, PC ocupado), a simulacao avanca no maximo ~2 quadros
  const dt = fwLastT ? Math.min(Math.max((t - fwLastT) / 16.67, 0.2), 2) : 1;
  fwLastT = t;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, 0, fwW, fwH);
  ctx.globalCompositeOperation = 'lighter';

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 7) r.trail.shift();
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.vy += 0.11 * dt;

    for (let j = 1; j < r.trail.length; j++) {
      const al = (j / r.trail.length) * 0.65;
      ctx.strokeStyle = 'rgba(255, 224, 150, ' + al + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
      ctx.lineTo(r.trail[j].x, r.trail[j].y);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff9df';
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
    ctx.fill();

    if (r.y <= r.targetY || r.vy >= -1.2) {
      explodeRocket(r);
      rockets.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.px = p.x;
    p.py = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.pow(0.982, dt);
    p.vy = p.vy * Math.pow(0.982, dt) + 0.055 * dt;
    p.life -= p.decay * dt;

    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    const alpha = p.twinkle ? p.life * (0.55 + Math.random() * 0.45) : p.life;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.strokeStyle = p.col;
    ctx.lineWidth = p.size * 0.85;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.px, p.py);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();

    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestFwFrame();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    fwPaused = true;
  } else if (fwPaused) {
    // Volta limpa: descarta o que ficou parado e retoma com calma
    rockets = [];
    particles = [];
    fwPaused = false;
    fwLastT = 0;
    if (fwRunning) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 1)';
      ctx.fillRect(0, 0, fwW, fwH);
      ctx.globalCompositeOperation = 'source-over';
      if (!fwLoopActive) requestFwFrame();
      setTimeout(launchRocket, 600);
    }
  }
});

function fireworksForever() {
  if (fwRunning) return;
  fwRunning = true;
  launchRocket();
  setTimeout(launchRocket, 240);
  setTimeout(launchRocket, 700);
  // Fogos mais espacados: um foguete por vez, a cada ~1,25 s
  setInterval(() => {
    launchRocket();
  }, 1250);
  requestFwFrame();
}

// ---------- FINAL (cascata de luzes -> estrela -> nevasca -> fogos -> presente -> vale emergindo) ----------
function startFinale() {
  const s = steps[steps.length - 1];

  lightAllCascade(() => {
    igniteStar();
  });

  setTimeout(blizzardForever, 1450);
  setTimeout(fireworksForever, 1950);

  setTimeout(() => {
    giftEls.forEach(g => g.classList.remove('current'));
    panel.innerHTML =
      '<div class="finaleContainer">' +
        '<div class="finaleAura" id="finaleAura"></div>' +
        '<div class="finaleBeam" id="finaleBeam"></div>' +
        '<div class="finaleGiftWrap rising" id="finaleGiftWrap">' +
          giftSVG('big', 'bigGift') +
          '<div class="burst" id="finaleBurst">' + makeSparks(24) + '</div>' +
        '</div>' +
        '<div class="finaleTicketSlot" id="finaleTicketSlot">' +
          ticketHTML(s, 'O PRESENTE FINAL') +
          '<p class="finaleGreeting">Feliz Natal, Princesa Victoria!</p>' +
        '</div>' +
      '</div>';
    setTimeout(() => { const a = $('finaleAura'); if (a) a.classList.add('on'); }, 220);
  }, 3000);

  setTimeout(() => {
    const g = panel.querySelector('.bigGift');
    if (g) g.classList.add('shake');
  }, 5000);

  setTimeout(() => {
    const g = panel.querySelector('.bigGift');
    const b = $('finaleBurst');
    const beam = $('finaleBeam');
    if (g) g.classList.add('open');
    if (b) b.classList.add('go');
    if (beam) beam.classList.add('on');
  }, 5700);

  setTimeout(() => {
    giftEls[giftEls.length - 1].classList.add('opened');
    const gw = $('finaleGiftWrap');
    const ts = $('finaleTicketSlot');
    const beam = $('finaleBeam');
    if (gw) gw.classList.add('settled');
    if (ts) ts.classList.add('emerge');
    if (beam) setTimeout(() => beam.classList.add('fade'), 900);
  }, 6350);
}
