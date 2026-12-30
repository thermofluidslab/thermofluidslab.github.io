'use strict';

const films = {
  hydrate: {
    file: 'co2-cage-growth',
    title: '水分子がつくる<br>CO₂のかご',
    label: 'CO₂ハイドレートの結晶成長',
    legend: '当研究室の計算　0–300 ns / 245 K / 40 MPa',
    category: '分子動力学シミュレーション',
    intro: '水分子が二酸化炭素を取り囲み, 隣り合うかごが面を共有しながら結晶が成長します. 計算で追った300ナノ秒の変化です.',
    link: 'ハイドレートの研究を読む',
    caption: '当研究室の分子動力学計算（245 K, 40 MPa）. 300 nsでつながった36個のかごを追うと, 閉じたかごは0 nsで0個, 100 nsで4個, 200 nsで13個, 300 nsで36個です. 赤い線はかごをつくる水素結合を示します. 水の酸素の位置は2 nsの平均です.'
  },
  pyrolysis: {
    file: 'lignin-model',
    title: '木材を熱すると,<br>分子はどう変わるか',
    label: 'リグニンの分子構造',
    legend: 'リグニンの二量体モデル　回転表示',
    category: '熱分解と資源循環',
    intro: '木材に含まれるリグニンには, 酸素を介して二つの芳香環をつなぐ構造があります. 加熱で切れる結合と, そこから生じる分子を計算で調べています.',
    link: '熱分解の研究を読む',
    caption: 'リグニンのβ-O-4結合を含む二量体の回転表示です. 当研究室で作成した模型で, 濃灰は炭素, 赤は酸素, 白は水素を示します. 結合情報は<a href="https://pubchem.ncbi.nlm.nih.gov/compound/6424189">PubChem CID 6424189</a>を参照しました. （工学院大学リサイクル工学研究室との共同研究）'
  },
  interface: {
    file: 'water-interface',
    title: '表面に触れた<br>水分子の動き',
    label: '酸化グラフェン近くの水分子',
    legend: '酸化グラフェンと水22分子　0.47 psの運動',
    category: '分子シミュレーション',
    intro: '材料の表面で水分子はどの向きに並び, どう動くのか. 水のぬれ方と表面の原子の並び方の関係を調べています.',
    link: '分子界面の研究を読む',
    caption: '酸化グラフェンと水22分子の0.47 psの動きです. 当研究室で公開計算データを可視化しました. 濃灰は炭素, 赤は酸素, 白は水素を示します. 軌跡: <a href="https://doi.org/10.5281/zenodo.3736713">Mouhat, Coudert &amp; Bocquet, Zenodo (2020)</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.'
  }
};

const el = id => document.getElementById(id);
const player = el('movie');
const slider = el('progress');
const modal = document.querySelector('dialog');
const full = el('full');
const choices = document.querySelectorAll('.films button');
const layout = document.documentElement.dataset.design;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector('.menu');
const dataSaver = navigator.connection?.saveData;
let active;
let resume = false;
let visible = true;
let wantsPlay = !motion.matches && !dataSaver;

document.querySelector('.review a[href="?design=' + layout + '"]').setAttribute('aria-current','page');
function openMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? '閉じる' : 'メニュー';
}
menu.onclick = () => openMenu(menu.getAttribute('aria-expanded') !== 'true');
el('links').onclick = () => openMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    openMenu(false);
    menu.focus();
  }
});

function clock(t) {
  return '0:' + String(Math.floor(t || 0)).padStart(2,'0');
}
function position() {
  const seconds = player.currentTime;
  const ratio = seconds / player.duration || 0;
  slider.value = ratio;
  slider.style.setProperty('--fraction', 100 * ratio + '%');
  slider.setAttribute('aria-valuetext', clock(seconds));
  el('elapsed').textContent = clock(seconds);
}
function state() {
  el('toggle').setAttribute('aria-label', player.paused ? '再生' : '一時停止');
  el('toggle').classList.toggle('playing', !player.paused);
}
function updatePlayback() {
  if (!wantsPlay || !visible || document.hidden || modal.open) player.pause();
  else player.play().catch(state);
}
function choose(topic) {
  if (topic === active) return;
  active = topic;
  const film = films[topic];
  const url = '../images/research-assets/guide-media/' + film.file;
  el('category').textContent = film.category;
  el('legend').textContent = film.legend;
  el('question').innerHTML = film.title;
  el('intro').textContent = film.intro;
  el('read').textContent = film.link;
  el('read').href = '../research-guide-illustrated.html#' + topic;
  el('explanation').innerHTML = film.caption;
  el('failure').hidden = true;
  el('direct').href = url + '.mp4';
  choices.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.topic === topic)));
  player.setAttribute('aria-label', film.label);
  player.parentNode.dataset.film = topic;
  player.poster = url + '.jpg';
  player.src = url + '.mp4';
  el('length').textContent = topic === 'hydrate' ? '0:18' : '0:04';
  position();
  updatePlayback();
}

for (const btn of choices) btn.onclick = () => choose(btn.dataset.topic);
el('toggle').onclick = () => {
  wantsPlay = player.paused;
  updatePlayback();
};
slider.oninput = () => {
  if (player.duration) player.currentTime = slider.value * player.duration;
  position();
};
player.ontimeupdate = position;
player.onplay = player.onpause = state;
player.onloadedmetadata = () => {
  el('length').textContent = clock(Math.round(player.duration));
};
player.onerror = () => {
  el('failure').hidden = false;
  state();
};
document.addEventListener('visibilitychange', updatePlayback);
motion.addEventListener('change', () => {
  wantsPlay = !motion.matches && !dataSaver;
  updatePlayback();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updatePlayback();
}).observe(player);

el('expand').onclick = () => {
  resume = !player.paused;
  player.pause();
  el('dialog-title').textContent = films[active].label;
  el('credit').innerHTML = films[active].caption;
  full.setAttribute('aria-label', films[active].label);
  full.poster = player.poster;
  full.src = player.src;
  full.currentTime = player.currentTime;
  modal.showModal();
  if (resume) full.play().catch(() => {});
};
el('dismiss').onclick = () => modal.close();
modal.onclose = () => {
  wantsPlay = full.ended ? false : full.readyState ? !full.paused : resume;
  full.pause();
  if (full.readyState) player.currentTime = full.ended ? 0 : full.currentTime;
  full.removeAttribute('src');
  full.load();
  updatePlayback();
};
choose({a:'hydrate', b:'pyrolysis', c:'interface'}[layout]);
