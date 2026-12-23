// 抱石動作播放器。.climb-player 的 data-page 決定列出哪些動作，對照表在 bouldering_core.js 的 pageOf
import { moves, cam, cur, show, draw, firstStep, closeUp, CARD, GR, find, reduced, progress, pageOf } from '/js/interactive/bouldering_core.js';

const hashId = () => location.hash.slice(1);
// 靜止時讀線圖使用的時間點：所有標記都已出現
const STILL = 5.3;

const player = document.querySelector('.climb-player');
// 只列出屬於這篇文章的動作
const list = moves.filter(x => pageOf(x) === player.dataset.page);
const has = id => list.some(x => x.id === id);
const el = name => player.querySelector('.climb-' + name);
const ui = Object.fromEntries(
    ['select', 'stage', 'svg', 'strip', 'dots', 'play', 'speed', 'caption', 'load', 'steps', 'step-count', 'close-up', 'card', 'compare']
        .map(name => [name, el(name)])
);

// m 動作、i 步驟（-1 是「適合的情境」）、t 轉場進度、wait 停留秒數、ph 讀線圖的動畫時間
let m = list[0], i = 0, t = 1, wait = 0, ph = STILL, playing = false, speed = 1;

const DONE_KEY = 'climb-done';
let done = {};
try {
    done = JSON.parse(localStorage.getItem(DONE_KEY)) || {};
} catch {
    // 無法讀取時當作沒有紀錄
}

const markDone = () => {
    for (const option of ui.select.options) {
        option.textContent = (done[option.value] ? '✓ ' : '') + find(option.value).n;
    }
};

// 每一步停留的秒數，依文字長度調整
const holdTime = () => {
    const f = m.fr[i];
    return Math.max(3.2, (f.m.length + f.c.length + f.f.length + (f.o.tip || '').length) * 0.075);
};
const stepTitle = f => (f.o.bad ? '錯誤示範：' : '') + f.t;

const paintDots = () => {
    [...ui.dots.children].forEach((dot, k) => {
        const j = k + firstStep(m);
        const width = j < i ? 100 : j > i ? 0 : Math.min(100, (wait / holdTime()) * 100);
        dot.firstChild.style.width = width + '%';
    });
};

const paint = () => {
    ui.svg.innerHTML = draw(m, i, t, ph);
    ui.svg.setAttribute('viewBox', cam.map(v => v.toFixed(1)).join(' '));
    const load = i < 0 || m.v === 'R' || m.v === 'G' ? null : cur.ld;
    ui.load.hidden = !load;
    if (load) {
        ui.load.innerHTML = ['左手', '右手', '左腳', '右腳'].map((name, k) =>
            `<div>${name}${load[k] < 1 ? '（離點）' : ''}<span class="climb-bar"><span style="width:${Math.min(100, load[k] * 1.25)}%"></span></span></div>`
        ).join('');
    }
    paintDots();
};

const showCaption = () => {
    const f = m.fr[i], intro = i < 0;
    const rows = [
        [intro ? '岩點' : '動作', f.m],
        [intro ? '方向' : '重心', f.c],
        [intro ? '斜度' : '出力', f.f],
    ];
    if (f.o.tip) rows.push(['提示', f.o.tip]);
    ui.caption.innerHTML =
        `<p class="climb-count">${intro ? '開始前' : `第 ${i + 1} 步，共 ${m.fr.length} 步`}</p>` +
        `<p class="climb-step-title${f.o.bad ? ' climb-bad' : ''}">${stepTitle(f)}</p>` +
        `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
    // 窄版貼在動畫下緣的字幕；螢幕閱讀器讀下方的完整說明
    ui.strip.innerHTML =
        `<p class="climb-step-title${f.o.bad ? ' climb-bad' : ''}"><span class="climb-count">${intro ? '開始前' : `${i + 1}/${m.fr.length}`}</span> ${stepTitle(f)}</p>` +
        `<p>${f.m}</p>`;
    ui.steps.querySelectorAll('button').forEach(b => {
        if (+b.dataset.step === i) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
    });
};

const go = (step, animate) => {
    const first = firstStep(m), last = m.fr.length - 1;
    i = step > last ? first : step < first ? last : step;
    t = animate && i > 0 && m.v !== 'R' && !reduced.matches ? 0 : 1;
    wait = 0;
    ph = playing && !reduced.matches ? 0 : STILL;
    showCaption();
    paint();
    wake();
};

const setPlaying = value => {
    playing = value;
    ui.play.textContent = value ? '暫停' : '播放';
    // 自動播放時不讓螢幕閱讀器一直打斷
    ui.caption.setAttribute('aria-live', value ? 'off' : 'polite');
    wake();
};

const showSteps = () => {
    const first = firstStep(m);
    const frames = first < 0 ? [m.fr[-1], ...m.fr] : m.fr;
    ui.dots.innerHTML = frames.map(() => '<span><span></span></span>').join('');
    ui['step-count'].textContent = m.fr.length;
    ui.steps.innerHTML = frames.map((f, k) => {
        const j = k + first;
        return `<li><button type="button" data-step="${j}"><b>${j < 0 ? '' : `${j + 1}. `}${stepTitle(f)}</b><span>${f.c}</span></button></li>`;
    }).join('');
};

const showCloseUp = () => {
    const svg = closeUp(m.id);
    ui['close-up'].hidden = !svg;
    ui['close-up'].innerHTML = svg && `${svg}<p>${m.cat === '手法' ? '手部' : '腳部'}特寫。箭頭是用力方向。</p>`;
};

const showCard = () => {
    const c = CARD[m.id];
    ui.card.hidden = !c;
    if (!c) {
        ui.card.innerHTML = '';
        return;
    }
    const rows = [
        ['適用情境', c[0]],
        ['做對的感覺', c[1]],
        ['先會什麼', c[2]],
        ['三段練習', `<ol><li>地面：${c[3]}</li><li>低處：${c[4]}</li><li>路線：${c[5]}</li></ol>`],
        ['正反對照', c[6]],
        ['不該用時', c[7]],
        ['過關標準', c[8]],
    ];
    ui.card.innerHTML =
        `<h3>學習卡</h3><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` +
        `<label><input type="checkbox"${done[m.id] ? ' checked' : ''}>我過關了</label>`;
    ui.card.querySelector('input').addEventListener('change', e => {
        done[m.id] = e.target.checked ? 1 : 0;
        try {
            localStorage.setItem(DONE_KEY, JSON.stringify(done));
        } catch {
            // 無法儲存時，只在這次瀏覽有效
        }
        markDone();
    });
};

const showCompare = () => {
    const group = GR.find(g => g.some(([id]) => id === m.id));
    ui.compare.hidden = !group;
    if (!group) {
        ui.compare.innerHTML = '';
        return;
    }
    const path = show.path;
    show.path = false;
    show.plain = true;
    ui.compare.innerHTML = '<h3>同類動作對照</h3><div>' + group.map(([id, step]) => {
        const x = find(id);
        return `<a href="#${id}"${id === m.id ? ' aria-current="true"' : ''}><svg viewBox="0 0 240 260" aria-hidden="true">${draw(x, step, 1, 0)}</svg>${x.n}</a>`;
    }).join('') + '</div>';
    show.path = path;
    show.plain = false;
};

const open = id => {
    m = find(id);
    ui.select.value = m.id;
    ui.svg.setAttribute('aria-label', m.n + '動畫');
    showSteps();
    showCloseUp();
    showCard();
    showCompare();
    go(firstStep(m));
};

// 從選單換動作：更新網址但不捲動
const choose = id => {
    open(id);
    history.replaceState(null, '', '#' + id);
};
const chooseNext = d => choose(list[(list.indexOf(m) + d + list.length) % list.length].id);

// 從動作連結換動作：捲到播放器
const jump = id => {
    open(id);
    ui.stage.focus({ preventScroll: true });
    player.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
};

const nextStep = () => {
    setPlaying(false);
    go(i + 1, true);
};
const prevStep = () => {
    setPlaying(false);
    go(i - 1);
};

ui.select.innerHTML = [...new Set(list.map(x => x.cat))].map(cat =>
    `<optgroup label="${cat}">${list.filter(x => x.cat === cat).map(x => `<option value="${x.id}">${x.n}</option>`).join('')}</optgroup>`
).join('');
ui.select.addEventListener('change', () => choose(ui.select.value));
el('prev-move').addEventListener('click', () => chooseNext(-1));
el('next-move').addEventListener('click', () => chooseNext(1));
ui.play.addEventListener('click', () => setPlaying(!playing));
el('prev-step').addEventListener('click', prevStep);
el('next-step').addEventListener('click', nextStep);
ui.speed.addEventListener('change', () => { speed = +ui.speed.value; });
el('show-cg').addEventListener('change', e => { show.cg = e.target.checked; paint(); });
el('show-path').addEventListener('change', e => { show.path = e.target.checked; paint(); });
ui.steps.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    setPlaying(false);
    go(+button.dataset.step, true);
});

// 快捷鍵掛在播放器上，焦點在外面時不會觸發；控制項保留原本的按鍵行為
player.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.matches('select')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.key === 'ArrowRight') nextStep();
        else prevStep();
    } else if (e.key === ' ' && !e.target.closest('button, input, a, summary')) {
        e.preventDefault();
        setPlaying(!playing);
    }
});

const stepPlayer = dt => {
    if (t < 1) {
        t = Math.min(1, t + progress(m.fr[i], dt * speed));
        paint();
        return true;
    }
    if (!playing) return false;
    wait += dt * speed;
    if (wait >= holdTime()) {
        go(i + 1, true);
    } else if (m.v === 'R' && !reduced.matches) {
        ph += dt;
        paint();
    } else {
        paintDots();
    }
    return true;
};

// ===== 動畫迴圈：只在有東西要動時執行 =====
let frame = 0, last = 0;
const tick = now => {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    frame = stepPlayer(dt) ? requestAnimationFrame(tick) : 0;
};
function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
}

// ===== 網址的 #動作代號 =====
addEventListener('hashchange', () => {
    if (has(hashId())) jump(hashId());
});
// 再點一次同一個動作時不會有 hashchange，要自己處理
document.addEventListener('click', e => {
    const a = e.target.closest('.interactive-climb a[href^="#"]');
    if (a && a.hash === location.hash && has(hashId())) {
        e.preventDefault();
        jump(hashId());
    }
});

// 從外部連結進來時，頁首和圖片載入後會改變高度，所以持續對齊播放器，直到讀者開始操作
const keepInView = () => {
    const align = () => player.scrollIntoView({ block: 'start' });
    const observer = new ResizeObserver(align);
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const stop = () => {
        observer.disconnect();
        events.forEach(name => removeEventListener(name, stop));
    };
    observer.observe(document.body);
    events.forEach(name => addEventListener(name, stop, { passive: true }));
    setTimeout(stop, 3000);
};

markDone();
open(has(hashId()) ? hashId() : list[0].id);
if (has(hashId()) && performance.getEntriesByType('navigation')[0]?.type === 'navigate') keepInView();
