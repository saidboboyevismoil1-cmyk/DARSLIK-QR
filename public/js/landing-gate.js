// EduFocus landing: scroll bilan universitet binosiga yaqinlashish, eshiklar ochilishi, ichkaridan nur.
// Hammasi qurilmada chiziladi (three.js, /js/vendor). WebGL bo'lmasa yoki «harakatni kamaytirish» yoqilgan bo'lsa — oddiy sahifa.
import * as THREE from 'three';

// ------------------------------------------------------------------ matnlar (uz / ru / en)
const T = {
  uz: { skip: "Asosiy qismga o'tish", nav: 'Kirish', hint: 'Pastga aylantiring',
    hero_h: 'Dars eshigi ochiladi', hero_p: "EduFocus: o'qituvchi darsni 2 bosishda boshlaydi, talaba QR yoki kod bilan qo'shiladi.",
    b1_h: "Darsga qo'shilish — bir soniya", b1_p: "Talaba telefon kamerasi bilan QR kodni skanerlaydi yoki 6 xonali kodni kiritadi. O'qituvchi esa kim kelganini darhol ko'radi.",
    b2_h: "O'qituvchi hammasini ko'radi", b2_p: "Kim joyida, kim chiqib ketgan — yashil, sariq, qizil. Talaba so'rovlariga bir bosishda javob beriladi.",
    c1: 'Jonli dars', c2: 'Testlar va materiallar', c3: 'Davomat va hisobotlar',
    open_h: 'Eshik ochildi', open_p: 'Dars boshlanishiga tayyor. Kirish uchun rolingizni tanlang.',
    fin_h: 'Darsga kiring', fin_lead: "O'qituvchi yoki talaba sifatida davom eting. Uch tilda: o'zbek, rus, ingliz.",
    r_t: "O'qituvchi", r_t_d: 'Darsni boshlang, guruhlar, testlar va hisobotlar.', r_t_c: 'Panelga kirish →',
    r_s: 'Talaba', r_s_d: "QR yoki kod bilan darsga qo'shiling.", r_s_c: "Darsga qo'shilish →", f_p: 'Maxfiylik', f_d: "Ma'lumotni o'chirish" },
  ru: { skip: 'Перейти к содержимому', nav: 'Войти', hint: 'Листайте вниз',
    hero_h: 'Дверь в занятие открывается', hero_p: 'EduFocus: преподаватель начинает занятие в 2 касания, студент подключается по QR или коду.',
    b1_h: 'Подключиться — одна секунда', b1_p: 'Студент сканирует QR камерой телефона или вводит 6-значный код. Преподаватель сразу видит, кто пришёл.',
    b2_h: 'Преподаватель видит всё', b2_p: 'Кто на месте, кто вышел — зелёный, жёлтый, красный. На запросы студентов можно ответить в одно касание.',
    c1: 'Занятие онлайн', c2: 'Тесты и материалы', c3: 'Посещаемость и отчёты',
    open_h: 'Дверь открыта', open_p: 'Всё готово к началу занятия. Выберите свою роль.',
    fin_h: 'Войдите в занятие', fin_lead: 'Продолжите как преподаватель или студент. Три языка: узбекский, русский, английский.',
    r_t: 'Преподаватель', r_t_d: 'Начинайте занятие, группы, тесты и отчёты.', r_t_c: 'Войти в панель →',
    r_s: 'Студент', r_s_d: 'Подключайтесь к занятию по QR или коду.', r_s_c: 'Подключиться →', f_p: 'Конфиденциальность', f_d: 'Удалить данные' },
  en: { skip: 'Skip to content', nav: 'Sign in', hint: 'Scroll down',
    hero_h: 'The classroom door opens', hero_p: 'EduFocus: teachers start a class in 2 taps, students join with a QR code or a short code.',
    b1_h: 'Joining takes a second', b1_p: 'Students scan the QR code with the phone camera or type a 6-digit code. The teacher sees who has arrived right away.',
    b2_h: 'The teacher sees everything', b2_p: 'Who is present, who left — green, yellow, red. Student requests are answered with one tap.',
    c1: 'Live class', c2: 'Quizzes and materials', c3: 'Attendance and reports',
    open_h: 'The door is open', open_p: 'Ready for class. Choose your role to continue.',
    fin_h: 'Step into class', fin_lead: 'Continue as a teacher or a student. Three languages: Uzbek, Russian, English.',
    r_t: 'Teacher', r_t_d: 'Start a class, groups, quizzes and reports.', r_t_c: 'Open the panel →',
    r_s: 'Student', r_s_d: 'Join a class with a QR code or a code.', r_s_c: 'Join a class →', f_p: 'Privacy', f_d: 'Delete my data' },
};
let lang = 'uz';
try { lang = localStorage.getItem('ef_lang') || ''; } catch { /* */ }
if (!T[lang]) { const n = (navigator.language || 'uz').slice(0, 2); lang = T[n] ? n : 'uz'; }
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((el) => { const v = T[lang][el.dataset.t]; if (v) el.textContent = v; });
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
  document.title = { uz: 'EduFocus — darsga eshik oching', ru: 'EduFocus — откройте дверь в занятие', en: 'EduFocus — open the classroom door' }[lang];
}
document.querySelectorAll('.lang button').forEach((b) => { b.onclick = () => { lang = b.dataset.l; try { localStorage.setItem('ef_lang', lang); } catch { /* */ } applyLang(); }; });
applyLang();

// ------------------------------------------------------------------ yordamchilar
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const win = (p, a, b, c, d) => (p < a || p > d ? 0 : p < b ? (p - a) / (b - a) : p <= c ? 1 : 1 - (p - c) / (d - c));

const stage = document.getElementById('stage');
const scroller = document.getElementById('scroller');
const canvas = document.getElementById('gl');
const flash = document.getElementById('flash');
const finalEl = document.getElementById('kirish');
const beats = [['b-hero', -1, 0, 0.07, 0.13], ['b-1', 0.12, 0.17, 0.26, 0.32], ['b-2', 0.30, 0.35, 0.44, 0.50], ['b-open', 0.54, 0.6, 0.7, 0.77]]
  .map(([id, a, b, c, d]) => ({ el: document.getElementById(id), a, b, c, d }));

function plainMode() { document.body.classList.add('nogl'); }
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer = null;
if (!reduce) {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch { renderer = null; }
}
if (!renderer) { plainMode(); } else { start(); }

// ------------------------------------------------------------------ sahna
function start() {
  const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x16204a, 0.012);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1200);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const canvasTex = (w, h, draw, repeat, srgb = true) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; if (repeat) t.repeat.set(repeat[0], repeat[1]);
    t.anisotropy = aniso; return t;
  };

  // ---- teksturalar (kod bilan chiziladi)
  const R = rng(7);
  const drawStone = (g, w, h, base = [205, 191, 166]) => {
    g.fillStyle = '#8e846f'; g.fillRect(0, 0, w, h);
    const rowH = h / 12;
    for (let r = 0; r < 12; r++) {
      let x = -((r % 2) * 40);
      while (x < w) {
        const bw = 70 + R() * 50, v = (R() - 0.5) * 26;
        g.fillStyle = `rgb(${base[0] + v | 0},${base[1] + v | 0},${base[2] + v * 0.8 | 0})`;
        g.fillRect(x + 1.5, r * rowH + 1.5, bw - 3, rowH - 3);
        x += bw;
      }
    }
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${R() * 0.05})`; g.fillRect(R() * w, R() * h, 2 + R() * 6, 1 + R() * 3); }
  };
  const stoneTex = canvasTex(512, 512, (g, w, h) => drawStone(g, w, h), [6, 6]);
  const stoneLight = canvasTex(512, 512, (g, w, h) => drawStone(g, w, h, [226, 214, 190]), [2, 2]);
  const pavingTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#6b6659'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = (R() - 0.5) * 22; g.fillStyle = `rgb(${150 + v | 0},${143 + v | 0},${126 + v | 0})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); }
  }, [1, 1]);
  const lawnTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2f5a2b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${30 + R() * 50 | 0},${80 + R() * 70 | 0},${30 + R() * 30 | 0},${0.35 + R() * 0.4})`; g.fillRect(R() * w, R() * h, 1.5, 3 + R() * 3); }
  }, [90, 90]);
  const woodTex = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#4b2d18'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = `rgba(0,0,0,${0.12 + R() * 0.12})`; g.fillRect(x, 0, 2, h); }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,200,140,${R() * 0.05})`; g.fillRect(R() * w, R() * h, 1, 20 + R() * 60); }
    g.strokeStyle = '#2a170a'; g.lineWidth = 6;
    g.strokeRect(26, 30, w - 52, h * 0.42 - 30); g.strokeRect(26, h * 0.5, w - 52, h * 0.44);
    g.strokeStyle = 'rgba(255,214,150,.22)'; g.lineWidth = 2; g.strokeRect(34, 38, w - 68, h * 0.42 - 46); g.strokeRect(34, h * 0.5 + 8, w - 68, h * 0.44 - 16);
  });
  const glowTex = (inner, outer) => canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, inner); gr.addColorStop(0.35, outer); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const spillTex = canvasTex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,236,170,.95)'); gr.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.5, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gx; g.fillRect(0, 0, w, h);
  });
  const signTex = canvasTex(1024, 96, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#e9c56a'; g.font = '700 64px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('E D U F O C U S', w / 2, h / 2 + 4);
  });
  const windowSet = (cols, rows, w, h, seed, lit) => {
    const r = rng(seed), pat = [];
    for (let i = 0; i < cols * rows; i++) pat.push(r() < lit);
    const base = (g) => {
      drawStone(g, w, h); const cw = w / cols, ch = h / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * cw + cw * 0.22, y = j * ch + ch * 0.16, ww = cw * 0.56, hh = ch * 0.64;
        g.fillStyle = '#efe6d2'; g.fillRect(x - 5, y - 5, ww + 10, hh + 10);
        g.fillStyle = pat[j * cols + i] ? '#ffd48a' : '#16204a'; g.fillRect(x, y, ww, hh);
        g.fillStyle = '#efe6d2'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh * 0.45, ww, 4);
      }
    };
    const map = canvasTex(w, h, base);
    const emi = canvasTex(w, h, (g) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const cw = w / cols, ch = h / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (pat[j * cols + i]) { g.fillStyle = '#ffb94d'; g.fillRect(i * cw + cw * 0.22, j * ch + ch * 0.16, cw * 0.56, ch * 0.64); }
    });
    map.repeat.set(1, 1); emi.repeat.set(1, 1); map.wrapS = map.wrapT = emi.wrapS = emi.wrapT = THREE.ClampToEdgeWrapping;
    return new THREE.MeshStandardMaterial({ map, emissiveMap: emi, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: 0.9 });
  };

  // ---- osmon
  const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h = clamp(vP.y*1.5+0.12,0.0,1.0); gl_FragColor = vec4(mix(bot, top, pow(h,0.65)),1.0); gl_FragColor = linearToOutputTexel(gl_FragColor); }',
  }));
  scene.add(sky);
  const starGeo = new THREE.BufferGeometry(); const sp = [];
  const rs = rng(3);
  for (let i = 0; i < 700; i++) { const th = rs() * Math.PI * 2, ph = Math.acos(0.05 + rs() * 0.95); sp.push(Math.sin(ph) * Math.cos(th) * 600, Math.cos(ph) * 600, Math.sin(ph) * Math.sin(th) * 600); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false }));
  scene.add(stars);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), new THREE.MeshBasicMaterial({ color: 0xdfe8ff, fog: false }));
  const orbGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,255,255,.9)', 'rgba(255,255,255,.25)'), color: 0xbcd0ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  orbGlow.scale.set(140, 140, 1); orb.add(orbGlow); scene.add(orb);

  // ---- yorug'lik
  const hemi = new THREE.HemisphereLight(0x6f86c9, 0x1a2318, 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0x9db6ff, 1.1);
  sun.position.set(-40, 55, 50); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 40, bottom: -30, near: 10, far: 200 }); sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);
  const inner = new THREE.PointLight(0xffe2a0, 0, 40, 1.6); inner.position.set(0, 5.2, -3.2); scene.add(inner);

  // ---- bino
  const FLOOR = 1.2, W = 15;
  const wallMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 });
  const lightMat = new THREE.MeshStandardMaterial({ map: stoneLight, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3a3f52, roughness: 0.8 });
  const bld = new THREE.Group(); scene.add(bld);
  const box = (w, h, d, mat, x, y, z, shadow = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; bld.add(m); return m; };
  const OPEN_W = 6, OPEN_H = 8.2;
  // old devor: darvoza teshigi atrofi
  const sideW = W - OPEN_W / 2;
  box(sideW, 15, 16, wallMat, -(OPEN_W / 2 + sideW / 2), 7.5, -8);
  box(sideW, 15, 16, wallMat, OPEN_W / 2 + sideW / 2, 7.5, -8);
  box(OPEN_W, 15 - FLOOR - OPEN_H, 16, wallMat, 0, FLOOR + OPEN_H + (15 - FLOOR - OPEN_H) / 2, -8);
  box(OPEN_W + 6, 15 - FLOOR - OPEN_H, 16, wallMat, 0, 14.95, -8, false);
  // old devordagi derazalar
  const winMain = windowSet(3, 3, 768, 768, 11, 0.38);
  const frontL = new THREE.Mesh(new THREE.PlaneGeometry(sideW, 13), winMain); frontL.position.set(-(OPEN_W / 2 + sideW / 2), 7.7, 0.02); frontL.receiveShadow = true; bld.add(frontL);
  const frontR = frontL.clone(); frontR.position.x *= -1; bld.add(frontR);
  // yon qanotlar
  const winWing = windowSet(4, 3, 768, 576, 23, 0.34);
  for (const s of [-1, 1]) {
    box(18, 11, 12, wallMat, s * 24, 5.5, -7.2);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), winWing); f.position.set(s * 24, 5.3, -1.19); bld.add(f);
    box(19, 0.7, 13, roofMat, s * 24, 11.3, -7.2);
  }
  // tom va gumbaz
  box(31, 0.7, 17, roofMat, 0, 15.35, -8);
  const copper = new THREE.MeshStandardMaterial({ color: 0x4aa392, roughness: 0.45, metalness: 0.35 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.8, 3.2, 28), lightMat); drum.position.set(0, 17.3, -8.5); drum.castShadow = true; bld.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.4, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), copper); dome.position.set(0, 18.9, -8.5); dome.castShadow = true; bld.add(dome);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 1.6, 12), lightMat); lantern.position.set(0, 24, -8.5); bld.add(lantern);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.4, 12), copper); spire.position.set(0, 25.8, -8.5); bld.add(spire);
  // portiko: ustunlar, arxitrav, fronton
  const colGeo = new THREE.CylinderGeometry(0.72, 0.84, 12.4, 22), capGeo = new THREE.BoxGeometry(2.2, 0.55, 2.2), baseGeo = new THREE.BoxGeometry(2.0, 0.4, 2.0);
  const cols = [-14, -10, -6, -2, 2, 6, 10, 14];
  const colI = new THREE.InstancedMesh(colGeo, lightMat, cols.length), capI = new THREE.InstancedMesh(capGeo, lightMat, cols.length), baseI = new THREE.InstancedMesh(baseGeo, lightMat, cols.length);
  const M = new THREE.Matrix4();
  cols.forEach((x, i) => { M.makeTranslation(x, FLOOR + 6.4 + 0.2, 4.4); colI.setMatrixAt(i, M); M.makeTranslation(x, FLOOR + 12.6 + 0.2 + 0.05, 4.4); capI.setMatrixAt(i, M); M.makeTranslation(x, FLOOR + 0.2, 4.4); baseI.setMatrixAt(i, M); });
  [colI, capI, baseI].forEach((m) => { m.castShadow = true; m.receiveShadow = true; bld.add(m); });
  box(33, 1.5, 6.4, lightMat, 0, FLOOR + 13.55 + 0.2, 1.9);
  const shape = new THREE.Shape(); shape.moveTo(-16.5, 0); shape.lineTo(16.5, 0); shape.lineTo(0, 4.6); shape.closePath();
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 6.4, bevelEnabled: false }), lightMat); ped.position.set(0, FLOOR + 14.5 + 0.2, -1.3); ped.castShadow = true; bld.add(ped);
  const emblem = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), new THREE.MeshStandardMaterial({ color: 0xe9c56a, emissive: 0xe9a93a, emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.35 })); emblem.position.set(0, FLOOR + 16.4, 5.11); bld.add(emblem);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.05), new THREE.MeshBasicMaterial({ map: signTex, transparent: true })); sign.position.set(0, FLOOR + 13.75, 5.13); bld.add(sign);
  // zinapoyalar va portiko poli
  for (let k = 0; k < 4; k++) { const h = 0.3 * (k + 1), front = 5.9 + (4 - k) * 1.15; box(36 - k * 0.6, h, front, lightMat, 0, h / 2, front / 2); }
  // pilastr va eshik ramkasi
  box(0.5, OPEN_H + 0.3, 0.6, lightMat, -(OPEN_W / 2 + 0.25), FLOOR + OPEN_H / 2, 0.15); box(0.5, OPEN_H + 0.3, 0.6, lightMat, OPEN_W / 2 + 0.25, FLOOR + OPEN_H / 2, 0.15); box(OPEN_W + 1.4, 0.6, 0.6, lightMat, 0, FLOOR + OPEN_H + 0.15, 0.15);

  // ---- eshiklar (menteshalari tashqi chekkada)
  const doorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.6, metalness: 0.05 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe9c56a, metalness: 0.9, roughness: 0.3 });
  const mkDoor = (side) => {
    const g = new THREE.Group(); g.position.set(side * (OPEN_W / 2), FLOOR, -0.5);
    const pw = OPEN_W / 2 - 0.04;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, OPEN_H, 0.3), doorMat); panel.position.set(-side * pw / 2, OPEN_H / 2, 0); panel.castShadow = true; g.add(panel);
    const knob = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 12, 24), gold); knob.position.set(-side * (pw - 0.5), OPEN_H * 0.46, 0.2); g.add(knob);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.6, 0.1), gold); bar.position.set(-side * (pw - 0.5), OPEN_H * 0.46, 0.28); g.add(bar);
    bld.add(g); return g;
  };
  const doorL = mkDoor(-1), doorR = mkDoor(1);
  // ichki yorug'lik
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(OPEN_W, OPEN_H), new THREE.MeshBasicMaterial({ color: 0xfff0c4, toneMapped: false })); glow.position.set(0, FLOOR + OPEN_H / 2, -6); bld.add(glow);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  spill.rotation.x = -Math.PI / 2; spill.scale.set(16, 30, 1); spill.position.set(0, 0.06, 5.5 + 15); scene.add(spill);
  const spill2 = spill.clone(); spill2.material = spill.material.clone(); spill2.scale.set(8, 6.5, 1); spill2.position.set(0, FLOOR + 0.04, 2.3); scene.add(spill2);

  // ---- yer, yo'lak, o'tloq, chiroqlar, daraxtlar
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  pavingTex.repeat.set(6, 12);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(9, 90), new THREE.MeshStandardMaterial({ map: pavingTex, roughness: 0.9 })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.03, 5.5 + 45); path.receiveShadow = true; scene.add(path);
  const plazaTex = pavingTex.clone(); plazaTex.needsUpdate = true; plazaTex.repeat.set(10, 4);
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(60, 12), new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.9 })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.02, 11); plaza.receiveShadow = true; scene.add(plaza);

  const lampPoints = [];
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x222633, metalness: 0.6, roughness: 0.5 });
  const lampBulb = new THREE.MeshBasicMaterial({ color: 0xffe3a6, fog: false });
  for (const z of [16, 28, 42, 58]) for (const s of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5, 8), lampMat); pole.position.set(s * 5.8, 2.5, z); scene.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8), lampBulb); bulb.position.set(s * 5.8, 5.2, z); scene.add(bulb);
    if (z <= 28) { const l = new THREE.PointLight(0xffd79a, 0, 22, 1.8); l.position.set(s * 5.8, 5, z); scene.add(l); lampPoints.push(l); }
  }
  // daraxtlar (instansli)
  const rt = rng(41), nTrees = 54;
  const trunkI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.45, 3, 7), new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 1 }), nTrees);
  const coneA = new THREE.InstancedMesh(new THREE.ConeGeometry(2.6, 5.2, 9), new THREE.MeshStandardMaterial({ color: 0x1f4a2a, roughness: 1 }), nTrees);
  const coneB = new THREE.InstancedMesh(new THREE.ConeGeometry(1.9, 4.4, 9), new THREE.MeshStandardMaterial({ color: 0x25572f, roughness: 1 }), nTrees);
  for (let i = 0; i < nTrees; i++) {
    const side = i % 2 ? 1 : -1, x = side * (11 + rt() * 40), z = 9 + rt() * 85, s = 0.8 + rt() * 0.9;
    M.compose(new THREE.Vector3(x, 1.5 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); trunkI.setMatrixAt(i, M);
    M.compose(new THREE.Vector3(x, 5.2 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); coneA.setMatrixAt(i, M);
    M.compose(new THREE.Vector3(x, 8.0 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); coneB.setMatrixAt(i, M);
  }
  [trunkI, coneA, coneB].forEach((m) => { m.castShadow = true; scene.add(m); });
  // bayroq ustunlari
  for (const s of [-1, 1]) { const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 9, 8), lampMat); fp.position.set(s * 12, 4.5, 14); scene.add(fp); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ color: 0x4f46e5, side: THREE.DoubleSide, roughness: 0.8 })); fl.position.set(s * 12 + 1.2, 8.1, 14); fl.userData.flag = true; scene.add(fl); }

  // ---- kadr ichidagi holat
  const col = (hex) => new THREE.Color(hex);
  const NIGHT = { top: col('#080d2c'), bot: col('#24336f'), fog: col('#1c2a5c'), hemiSky: col('#6f86c9'), hemiGround: col('#1a2318'), sun: col('#9db6ff'), orb: col('#dfe8ff'), orbGlow: col('#bcd0ff') };
  const DAWN = { top: col('#5a93e6'), bot: col('#ffd9a3'), fog: col('#f4d9b0'), hemiSky: col('#cfe0ff'), hemiGround: col('#4a5a34'), sun: col('#ffe0b0'), orb: col('#ffe7a6'), orbGlow: col('#ffd27a') };

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 70 : 55; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  let target = 0, cur = -1;
  const readScroll = () => { const max = scroller.offsetHeight - innerHeight; target = max > 0 ? clamp(scrollY / max) : 0; };
  addEventListener('scroll', readScroll, { passive: true }); readScroll();

  const tmp = new THREE.Color(), look = new THREE.Vector3();
  function update(p, t) {
    const u = clamp(p / 0.62), v = clamp((p - 0.62) / 0.2);
    const open = easeInOut(clamp((p - 0.40) / 0.24));
    const dawn = smooth(0.30, 0.68, p);
    // kamera yo'li: uzoqdan balandroq → maydon → zinapoya → eshik
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    let z, y;
    if (p < 0.62) { z = lerp(74, 12.5, easeInOut(u)); y = lerp(11, 2.2, easeOut(u)); }
    else { z = lerp(12.5, -2.8, easeInOut(v)); y = lerp(2.2, 3.2, smooth(0, 1, v)); }
    camera.position.set(Math.sin(t * 0.35) * 0.25 + mouse.x * 1.4 * (1 - v) + Math.sin(p * 5) * 1.6 * (1 - u), y - mouse.y * 0.35 + Math.sin(t * 0.8) * 0.04, z);
    look.set(mouse.x * 0.8, p < 0.62 ? lerp(9, 4.6, u) : 4.4, -6);
    camera.lookAt(look);

    // eshiklar
    const th = open * 1.72; doorL.rotation.y = th; doorR.rotation.y = -th;
    glow.material.color.setRGB(1, 0.94 - (1 - open) * 0.1, 0.77 - (1 - open) * 0.2);
    inner.intensity = 6 + open * 110;
    spill.material.opacity = open * 0.85; spill2.material.opacity = open * 0.9;

    // osmon, nur, soya: tundan tong ertalabgacha
    skyU.top.value.copy(NIGHT.top).lerp(DAWN.top, dawn); skyU.bot.value.copy(NIGHT.bot).lerp(DAWN.bot, dawn);
    scene.fog.color.copy(NIGHT.fog).lerp(DAWN.fog, dawn); scene.fog.density = lerp(0.014, 0.006, dawn);
    hemi.color.copy(NIGHT.hemiSky).lerp(DAWN.hemiSky, dawn); hemi.groundColor.copy(NIGHT.hemiGround).lerp(DAWN.hemiGround, dawn); hemi.intensity = lerp(0.85, 1.25, dawn);
    sun.color.copy(NIGHT.sun).lerp(DAWN.sun, dawn); sun.intensity = lerp(1.2, 3.1, dawn);
    sun.position.set(lerp(-40, -55, dawn), lerp(55, 38, dawn), 50);
    orb.material.color.copy(NIGHT.orb).lerp(DAWN.orb, dawn); orbGlow.material.color.copy(NIGHT.orbGlow).lerp(DAWN.orbGlow, dawn);
    orb.position.set(lerp(-150, -190, dawn), lerp(150, 70, dawn), -420); orb.scale.setScalar(lerp(1, 1.4, dawn));
    stars.material.opacity = 1 - smooth(0.25, 0.6, p);
    lampPoints.forEach((l) => { l.intensity = (1 - dawn) * 70; });
    lampBulb.color.copy(tmp.set('#ffe3a6')).multiplyScalar(lerp(1, 0.55, dawn));
    winMain.emissiveIntensity = winWing.emissiveIntensity = lerp(1.4, 0.35, dawn);
    renderer.toneMappingExposure = lerp(1.05, 0.95, dawn);

    // bayroqlar
    scene.children.forEach((c) => { if (c.userData.flag) { c.rotation.y = Math.sin(t * 2 + c.position.x) * 0.25; } });

    // HTML qatlamlar
    for (const b of beats) { const o = win(p, b.a, b.b, b.c, b.d); b.el.style.opacity = o.toFixed(3); b.el.style.transform = `translate(-50%, ${((1 - o) * 26).toFixed(1)}px)`; b.el.classList.toggle('on', o > 0.5); b.el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; }
    flash.style.opacity = smooth(0.74, 0.9, p).toFixed(3);
    const f = smooth(0.86, 0.95, p); finalEl.style.opacity = f.toFixed(3); finalEl.classList.toggle('on', f > 0.5); document.body.classList.toggle('light', f > 0.5); finalEl.style.visibility = f > 0.01 ? 'visible' : 'hidden';
  }

  // sinov va skrinshot uchun: window.__efGate.set(p)
  window.__efGate = { set(p) { target = cur = p; update(p, 0); renderer.render(scene, camera); } };

  let last = 0;
  function frame(ms) {
    const t = ms / 1000;
    if (cur < 0) cur = target; else cur += (target - cur) * Math.min(1, 0.09 * (60 * Math.min(0.05, t - last)));
    last = t;
    update(cur, t);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
