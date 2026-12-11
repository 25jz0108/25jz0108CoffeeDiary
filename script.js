// =============================================================
// カフェ日記の一覧（ここを書き換えると、サイトの日記が変わります）
// -------------------------------------------------------------
// ・1件は { … } のまとまりです。まとまりの間は「,」で区切ります。
// ・date     : 訪れた日（'年-月-日' の形。例 '2026-12-20'）
//              サイトには新しい順に並び、いちばん新しい日記が大きく表示されます。
//              番号（01〜）は、上から順に自動でつきます（いちばん新しい日記が01）。
// ・name     : 店名
// ・menu     : メニュー
// ・note     : ひとこと
// ・category : 分類。['coffee']・['sweets']・['coffee', 'sweets'] のどれか
// ・illust   : イラストの名前（下のどれか）
//              'night'（月とチーズケーキ）  'shortcake'（ショートケーキ）
//              'morning'（朝日とトースト）  'pudding'（プリン）
//              'cup'（コーヒーカップ）      'latte'（ラテとキャロットケーキ）
// ・写真を使うときは illust のかわりに、次の2つを書きます。
//     photo : 'assets/images/ファイル名.jpg'（画像は assets/images/ に入れる）
//     alt   : 写真の説明（例 'ハートのラテアートのカフェラテ'）
// 詳しい手順は docs/日記の追加方法.md を見てください。
// =============================================================
const diaries = [
  {
    date: '2025-04-01',
    name: '喫茶 こはくの匙',
    menu: 'ブリュレプリン',
    note: '濃厚なプリンにブリュレの香ばしさの組み合わせが絶品。',
    category: ['sweets'],
    illust: 'pudding'
  },
  {
    date: '2026-05-03',
    name: '喫茶 よるのしおり',
    menu: '夜カフェのチーズケーキ',
    note: '夜だけ開くお店で、本を読みながら過ごした。',
    category: ['sweets'],
    illust: 'night'
  },
  {
    date: '2026-06-14',
    name: '青い窓 Tea & Sweets',
    menu: 'いちごのショートケーキ',
    note: '青い窓枠がかわいい、小さなお店。',
    category: ['sweets'],
    illust: 'shortcake'
  },
  {
    date: '2026-08-02',
    name: 'あさなぎ珈琲店',
    menu: 'モーニングとブレンド',
    note: '朝の光が入る店内で、ゆっくり一日を始めた。',
    category: ['coffee'],
    illust: 'morning'
  },
  {
    date: '2026-09-07',
    name: 'Café ほしのと',
    menu: '固めのカスタードプリン',
    note: 'ほろ苦いカラメルとコーヒーがよく合う。',
    category: ['sweets'],
    illust: 'pudding'
  },
  {
    date: '2026-10-18',
    name: '珈琲 しずく舎',
    menu: 'ハンドドリップの深煎り',
    note: '一滴ずつ淹れる様子を眺める時間が好き。',
    category: ['coffee'],
    illust: 'cup'
  },
  {
    date: '2026-11-23',
    name: '喫茶 ひつじ雲',
    menu: 'カフェラテとキャロットケーキ',
    note: 'ラテアートがきれいで、飲むのがもったいなかった。',
    category: ['coffee'],
    illust: 'latte'
  },
  {
    date: '2026-12-11',
    name: '珈琲 あわゆき亭',
    menu: 'マキアート',
    note: 'ミルクの泡がふわふわまろやかで心がとろけた。',
    category: ['coffee'],
    illust: 'cup'
  }

];

// ナビゲーション（スマートフォン向け）
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
if (menuButton && nav) {
  const closeMenu = () => {
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'メニューを開く');
  };
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
}

// ページ先頭に戻るボタン
const backTop = document.querySelector('.back-top');
if (backTop) {
  const updateBackTop = () => backTop.classList.toggle('is-visible', window.scrollY > 450);
  window.addEventListener('scroll', updateBackTop, { passive: true });
  updateBackTop();
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
}

// 年号を自動更新
const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

// 「動きを減らす」設定かどうか
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// カフェ日記を一覧から作る（絞り込み・ふわっと表示より先に行う）
// イラストの部品（style.css の .illust-○○ と対応。変更しないでください）
const illustrations = {
  night: { label: '夜空の月とチーズケーキのイラスト', parts: ['moon', 'cheesecake', 'plate'] },
  shortcake: { label: 'いちごのショートケーキのイラスト', parts: ['window', 'cake', 'berry', 'plate'] },
  morning: { label: '朝日とブレンドコーヒーのマグカップ、トーストのイラスト', parts: ['sun', 'mug', 'toast', 'plate'] },
  pudding: { label: 'カラメルのかかったプリンのイラスト', parts: ['pudding', 'plate'] },
  cup: { label: '湯気の立つコーヒーカップのイラスト', parts: ['steam', 'steam', 'steam', 'cup', 'saucer'] },
  latte: { label: 'ひつじ雲と、ハートのラテアートのカフェラテ、キャロットケーキのイラスト', parts: ['cloud', 'cloud cloud-small', { className: 'latte', child: 'heart' }, 'carrot-cake', 'plate'] }
};

const makeElement = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text; // 文字として入れるので「&」や「<」も安全
  return element;
};

const makeVisual = (diary, number) => {
  const visual = makeElement('div', 'diary-visual');
  if (diary.photo) {
    const img = makeElement('img');
    img.src = diary.photo;
    img.alt = diary.alt || `${diary.name}の写真`;
    img.loading = 'lazy';
    visual.append(img);
  } else if (illustrations[diary.illust]) {
    const illust = illustrations[diary.illust];
    visual.classList.add('illust', `illust-${diary.illust}`);
    visual.setAttribute('role', 'img');
    visual.setAttribute('aria-label', illust.label);
    const inner = makeElement('div', 'visual-inner');
    illust.parts.forEach(part => {
      if (typeof part === 'string') {
        inner.append(makeElement('span', part));
      } else {
        const span = makeElement('span', part.className);
        span.append(makeElement('span', part.child));
        inner.append(span);
      }
    });
    visual.append(inner);
  } else {
    console.warn(`イラスト名「${diary.illust}」が見つかりません：${diary.name}`);
  }
  visual.append(makeElement('span', 'art-number', number));
  return visual;
};

// '年-月-日' の形で、しかも実際にある日付か（2026-13-45 や 2026-02-30 はだめ）を確かめる
const isDate = text => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text || '')) return false;
  const [y, m, d] = text.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
};
const diaryGrid = document.querySelector('.diary-grid');
if (diaryGrid) {
  // 新しい順に並べ、番号は上から順に 01, 02, 03… とつける
  [...diaries]
    .sort((a, b) => String(b.date).localeCompare(String(a.date))) // 新しい順
    .forEach((diary, order) => {
      const number = String(order + 1).padStart(2, '0');
      if (!isDate(diary.date)) console.warn(`日付は '年-月-日' の形で、実際にある日付を書いてください：${diary.name}`);
      const categories = Array.isArray(diary.category) ? diary.category : [diary.category];
      const entry = makeElement('article', 'diary-entry reveal');
      entry.dataset.category = categories.filter(Boolean).join(' ');

      const body = makeElement('div', 'diary-body');
      // 「LATEST」の印は全部の日記に用意し、表示中でいちばん新しい1件だけ見せる（絞り込みで付け直す）
      const latestMark = makeElement('span', 'latest-mark', 'LATEST');
      latestMark.hidden = order !== 0;
      body.append(latestMark);
      if (order === 0) entry.classList.add('is-latest'); // いちばん新しい日記を大きく表示
      const time = makeElement('time', 'diary-date', isDate(diary.date) ? diary.date.replaceAll('-', '.') : diary.date);
      if (isDate(diary.date)) time.dateTime = diary.date;
      body.append(time, makeElement('h3', '', diary.name), makeElement('p', 'diary-menu', diary.menu), makeElement('p', 'diary-note', diary.note));

      entry.append(makeVisual(diary, number), body);
      diaryGrid.append(entry);
    });
}

// ヘッダーの季節と、トップ・プロフィールの小さな情報を自動で表示する
const seasonText = document.querySelector('.js-season');
if (seasonText) {
  const now = new Date();
  const month = now.getMonth() + 1;
  // 春 3〜5月、夏 6〜8月、秋 9〜11月、冬 12〜2月
  const season = month >= 3 && month <= 5 ? 'SPRING' : month >= 6 && month <= 8 ? 'SUMMER' : month >= 9 && month <= 11 ? 'AUTUMN' : 'WINTER';
  seasonText.textContent = `${season} ${now.getFullYear()}`;
}
const diaryDates = diaries.map(diary => diary.date).filter(isDate).sort();
if (diaryDates.length) {
  const first = diaryDates[0];
  const last = diaryDates[diaryDates.length - 1];
  const toMonth = date => date.slice(0, 7).replace('-', '.'); // '2026-05-03' → '2026.05'
  let range = toMonth(first);
  if (toMonth(first) !== toMonth(last)) {
    // 同じ年なら「2026.05 – 11」、年をまたぐなら「2025.04 – 2026.11」
    range += first.slice(0, 4) === last.slice(0, 4) ? ` – ${last.slice(5, 7)}` : ` – ${toMonth(last)}`;
  }
  const cafeCount = new Set(diaries.map(diary => diary.name)).size; // 同じお店は1つと数える
  const rangeText = document.querySelector('.js-diary-range');
  if (rangeText) rangeText.textContent = `${cafeCount} ${cafeCount === 1 ? 'CAFE' : 'CAFES'} / ${range}`;
  const sinceText = document.querySelector('.js-since');
  if (sinceText) sinceText.textContent = `SINCE ${first.slice(0, 4)}`;
}

// ① スクロールでふわっと表示
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion && revealItems.length) {
  document.documentElement.classList.add('has-reveal');
  const revealObserver = new IntersectionObserver(entries => {
    // 同時に画面に入ったものを、0.1秒ずつずらして表示する
    entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
      entry.target.style.transitionDelay = `${index * 0.1}s`;
      entry.target.classList.add('is-shown');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach(item => revealObserver.observe(item));
}

// ⑤ カフェ日記の絞り込み
const diaryFilter = document.querySelector('.diary-filter');
const diaryEntries = document.querySelectorAll('.diary-entry');
if (diaryFilter && diaryEntries.length) {
  const filterButtons = diaryFilter.querySelectorAll('[data-filter]');
  const status = diaryFilter.querySelector('.diary-status');
  const applyFilter = filter => {
    let count = 0;
    diaryEntries.forEach(entry => {
      const categories = (entry.dataset.category || '').split(' ');
      const show = filter === 'all' || categories.includes(filter);
      entry.hidden = !show;
      if (show) count += 1;
      // 表示中の日記だけで、番号を上から 01, 02… と振り直し、いちばん上（いちばん新しい）を大きくする
      const isFirst = show && count === 1;
      entry.classList.toggle('is-latest', isFirst);
      const mark = entry.querySelector('.latest-mark');
      if (mark) mark.hidden = !isFirst;
      const number = entry.querySelector('.art-number');
      if (number && show) number.textContent = String(count).padStart(2, '0');
    });
    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    if (status) status.textContent = `${count}件の日記を表示中`;
  };
  filterButtons.forEach(button => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
  diaryFilter.hidden = false; // JavaScriptが動くときだけボタンを表示
  applyFilter('all');
}

// ⑦ 読み進めバー
const progressBar = document.querySelector('.read-progress');
if (progressBar) {
  let ticking = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
    ticking = false;
  };
  const requestUpdate = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
  };
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateProgress();
}

// 今日の一杯（ボタンでコーヒーをランダムに表示）
const todayCup = document.querySelector('.today-cup');
if (todayCup) {
  const cups = [
    { en: 'Espresso', ja: 'エスプレッソ', desc: '細かく挽いた豆に圧力をかけ、短時間で抽出した濃いコーヒー。' },
    { en: 'Cappuccino', ja: 'カプチーノ', desc: 'エスプレッソに、温めたミルクとたっぷりのミルクの泡を合わせて。' },
    { en: 'Caffè Latte', ja: 'カフェラテ', desc: 'エスプレッソに、温めたミルクをたっぷり注いだ、まろやかな一杯。' },
    { en: 'Caffè Mocha', ja: 'カフェモカ', desc: 'エスプレッソにチョコレートと温めたミルクを加えた、甘くほろ苦い一杯。' },
    { en: 'Americano', ja: 'アメリカーノ', desc: 'エスプレッソをお湯で割った、すっきりした一杯。' },
    { en: 'Macchiato', ja: 'マキアート', desc: 'エスプレッソに、ミルクの泡を少しだけのせて。' },
    { en: 'Flat White', ja: 'フラットホワイト', desc: 'エスプレッソに、きめ細かいミルクを薄い泡の層で合わせた一杯。' },
    { en: 'Cortado', ja: 'コルタード', desc: 'エスプレッソに、同じくらいの量の温めたミルクを加えて。' },
    { en: 'Affogato', ja: 'アフォガート', desc: 'バニラアイスに、熱いエスプレッソをかけたデザート。' },
    { en: 'Hand Drip', ja: 'ハンドドリップ', desc: '挽いた豆をフィルターに入れ、お湯をゆっくり注いで淹れるコーヒー。' }
  ];
  const cupButton = todayCup.querySelector('.cup-button');
  const cupResult = todayCup.querySelector('.cup-result');
  const cupEn = todayCup.querySelector('.cup-en');
  const cupJa = todayCup.querySelector('.cup-ja');
  const cupDesc = todayCup.querySelector('.cup-desc');
  const bean = todayCup.querySelector('.bean');
  let lastIndex = -1;

  const pickCup = () => {
    // 前回と同じコーヒーが続かないように選ぶ
    let index;
    do { index = Math.floor(Math.random() * cups.length); } while (index === lastIndex);
    lastIndex = index;
    return cups[index];
  };
  const showCup = cup => {
    cupEn.textContent = cup.en;
    cupJa.textContent = cup.ja;
    cupDesc.textContent = cup.desc;
  };

  if (cupButton && cupResult && cupEn && cupJa && cupDesc) {
    cupButton.addEventListener('click', () => {
      const cup = pickCup();
      if (reduceMotion) { showCup(cup); return; }
      // 豆をくるっと1回転させる（続けて押しても毎回回るように、一度クラスを外す）
      if (bean) {
        bean.classList.remove('is-spinning');
        void bean.offsetWidth;
        bean.classList.add('is-spinning');
      }
      // 0.4秒で消して、入れ替えて、0.4秒で表示（合計0.8秒）
      cupResult.classList.add('is-changing');
      setTimeout(() => {
        showCup(cup);
        cupResult.classList.remove('is-changing');
      }, 400);
    });
    if (bean) bean.addEventListener('animationend', () => bean.classList.remove('is-spinning'));
    todayCup.hidden = false; // JavaScriptが動くときだけコーナーを表示
    const todayLink = document.querySelector('.nav a[href="#today"]');
    if (todayLink) todayLink.hidden = false; // メニューの「TODAY'S CUP」も一緒に表示
  }
}
