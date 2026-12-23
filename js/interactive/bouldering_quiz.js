// 抱石情境練習，只由 /bouldering/2026/bouldering_practice.html 載入
import { PK, show, draw, find, reduced, progress, pageOf } from '/js/interactive/bouldering_core.js';

// 情境練習：m 動作、i 畫面、t 目標岩點、q 題目、o 選項（第一個是正解）、w 選錯的說明、y 正解的說明
const QZ=[
{m:'cg4',i:0,t:'c',q:'右手要去右上方的點。出手前第一件事是什麼？',o:['髖部先推向左腳','右手直接伸過去','雙手用力拉高'],w:['','重心還在中間，一放手就往右下掉。','拉高只會讓左手更累，重心沒有移到支撐側。'],y:'右手離開後，撐住你的是左手和左腳，所以重心要先過去。'},
{m:'side',i:0,t:'c',q:'右邊這個點的好抓面朝右。左手要去左上方，身體該怎麼放？',o:['往左倒，做側拉','蹲在點的正下方','往右靠，貼近這個點'],w:['','往下拉沒有邊可以扣，手會滑。','往右靠，手的拉力方向就反了。'],y:'好抓面朝右，力量就要往左，身體往反方向倒才扣得住。'},
{m:'under',i:0,t:'q',q:'手點的好抓面朝下，腳還很低。下一步先做什麼？',o:['腳踩高，把髖部推向牆','右手馬上往上伸','手臂伸直往後坐'],w:['','腳太低，反提使不上力，也搆不到。','往後坐會離牆更遠，反提更費力。'],y:'站得越高，反提點相對越低，手往上提、腳往下踩就能互相抵住。'},
{m:'open',i:0,t:'q',q:'抓的是又圓又大的斜面點，手快滑了。怎麼調整？',o:['身體沉低，手掌貼滿','手指用力摳','馬上站高'],w:['','沒有邊緣可以摳，只會更快累。','重心升高，拉力變成往外，更容易滑。'],y:'斜面點靠摩擦力，重心在點的下方時壓力方向最好。'},
{m:'flag',i:0,t:'c',q:'只有右腳有點可踩，左手要去左上方。怎麼避免旋開？',o:['左腿往右後方伸直，做旗式','左腳貼近右腳站好','左手動作快一點'],w:['','兩腳擠在一起，沒有配重，還是會轉。','速度快也擋不住旋轉，抓到也會甩開。'],y:'右手和右腳形成轉軸，左腿伸到另一側，把重心帶回軸上。'},
{m:'swap',i:0,t:'e',q:'唯一的腳點被右腳踩著，下一步要用左腳站，右腳還要往右走。選哪個？',o:['換腳','旗式','勾腳跟'],w:['','旗式能撐一步，但右腳還是卡在這個點，走不出去。','這裡沒有適合勾的高點。'],y:'接下來還要往那側移動，把點讓給左腳最順。'},
{m:'hip',i:0,t:'c',q:'正面伸手差一截，兩腳點靠得近。先試什麼？',o:['轉側身，右髖貼牆','直接 Dyno','左手用力拉彎'],w:['','只差一截就跳，成本和風險都太高。','手會很累，而且身體沒有變長。'],y:'側身讓肩膀轉過去，手自然變長，左手還能打直。'},
{m:'drop',i:0,t:'c',q:'微仰的牆，左右腳點分得很開，右手要往上。哪個最合適？',o:['右膝往內轉，做折膝','蛙式蹲低','換腳'],w:['','膝蓋往外，髖部離右上方的點還是遠。','兩腳都有好點，不需要換。'],y:'兩個分開的腳點可以互相撐住，折膝把髖部送到牆邊。膝蓋不適就改側身。'},
{m:'dead',i:0,t:'c',q:'手點不好、撐不久，下一點差一個手掌。怎麼去？',o:['Deadpoint，腳不離點','慢慢鎖定伸過去','雙腳離牆 Dyno'],w:['','手點撐不到你伸到。','距離不需要跳，離腳反而會甩。'],y:'借一下腿的動量，在最高點抓住，手的負擔最小。'},
{m:'lock',i:0,t:'c',q:'左手是好點，下一個點很小，要抓得很準。怎麼去？',o:['鎖定，慢慢放上去','Deadpoint 衝過去','擺盪出手'],w:['','小點衝過去容易抓偏，手指也容易受傷。','擺盪很難對準小點。'],y:'支撐手夠好，就用時間換準度。'},
{m:'dyno',i:0,t:'c',q:'上方大點，就算兩腳站直也搆不到，中間沒有點。選哪個？',o:['下沉後雙腿蹬，做 Dyno','鎖定後伸長','側身出手'],w:['','距離超出身長，鎖定也沒用。','側身只能多一小截。'],y:'距離遠、起點和目標都是大點，適合用跳的。先確認落地區淨空。'},
{m:'high',i:0,t:'k',q:'右側有個到腰部的大腳點，牆不仰。怎麼用它？',o:['先移左腳，再踩高跨過去','勾腳跟拉上去','雙手先拉高再說'],w:['','牆不仰，踩上去站起更省力。','手先累，腳也還沒站上去。'],y:'先讓右腳變輕才抬得起來，踩上後把重心推過去再站起。'},
{m:'heel',i:0,t:'k',q:'假設這面牆是仰的，右側腰部有個大把手，手快沒力了。怎麼用它？',o:['右腳跟勾上去往身體拉','右腳尖輕踩','用左腳踩過去'],w:['','仰角上輕踩很容易掉，也幫不了手。','左腳過去會讓身體交叉、旋開。'],y:'腳跟能往身體拉，等於多一隻手。'},
{m:'toe',i:0,t:'k',q:'仰角，左手要留住，右手出手後身體總是往外甩。腳可以怎麼做？',o:['腳尖勾住點的背面','雙腳放掉再收回','腳踩更低'],w:['','放腳會讓全部重量落在手上。','腳越低，出手後越容易往外掉。'],y:'腳背往內拉，和手一起把身體留在牆邊。'},
{m:'smear',i:0,t:'q',q:'斜板，下方沒有明顯腳點，手點也很差。怎麼踩？',o:['鞋底前段貼牆，腳跟放低','踮高腳尖','整個人貼緊牆面'],w:['','踮高會減少接觸面積，更容易滑。','貼牆會把壓力從腳上移走。'],y:'斜板靠鞋底的壓力，重心要在腳的上方。'},
{m:'press',i:1,t:'t',q:'手在牆頂上緣，胸口已經靠近，還是上不去。下一步？',o:['一手翻掌往下壓，胸口往前','繼續用力往上拉','雙腳放掉往上盪'],w:['','手的位置已經太低，拉不動了。','會失去支撐，容易往後掉。'],y:'過了肩膀的高度，就要從拉換成推，重心往平台內送。'},
{m:'bump',i:0,t:'c',q:'中間有個爛點，再上去才是大點。右手怎麼走？',o:['碰一下中間點，馬上再往上','停在中間點，換左手','跳過中間點直接 Dyno'],w:['','中間點撐不久，換手時會掉。','有東西可以借力，就不用冒險跳。'],y:'左手和雙腳撐住，右手連續走兩步最省時間。'},
{m:'stop',i:0,t:'e',q:'剛抓到大點，雙腳離牆往外甩。先做什麼？',o:['收緊核心和肩膀，順勢收膝','馬上亂踩找腳點','手臂放鬆等它停'],w:['','擺最遠時搆不到牆，踢牆還會甩更大。','肩膀放鬆會被扯，手也容易滑。'],y:'先讓擺動變小，盪到最靠牆的瞬間再踩上。'},
{m:'frog',i:0,t:'',q:'垂直牆，兩腳點一樣高、在正前方。想讓手休息一下，怎麼站？',o:['膝蓋外開，髖部貼牆','手臂彎曲靠近牆','單腳站，另一腳懸空'],w:['','彎手會一直耗力，不算休息。','少一隻腳，手的負擔反而變多。'],y:'髖部越靠牆，重量越在腳上，手臂就能打直。'},
{m:'pogo',i:0,t:'c',q:'只有左腳有點，目標很高，普通伸手差很多。右腿可以做什麼？',o:['往上甩，帶動身體跳起','伸直不動當旗式','貼牆摩擦往上爬'],w:['','旗式能穩住，但不會增加高度。','速度太慢，手撐不到。'],y:'腿甩起來的動量加上左腳蹬，能多出一段高度。'},
{m:'gaston',i:0,t:'p',q:'右邊的點，好抓面朝左、朝著你的身體。右手怎麼抓？',o:['拇指朝下往外推開','往左側拉','掌心朝上往上提'],w:['','往左拉沒有邊可以扣，手會滑出來。','這個點是直的，沒有朝下的邊。'],y:'點朝身體中線，只能手肘朝外、往右推，這就是 gaston。'},
{m:'insideflag',i:0,t:'c',q:'同側手腳受力，腳點很低，右腿前方空間很大。左腿怎麼放最順？',o:['從右腿前面穿到右側','往左邊伸直','縮在右腳旁邊'],w:['','往左伸會讓重心更偏左，更容易轉開。','沒有配重，一放手還是會旋開。'],y:'空間夠就用 inside flag。腳點較高、前面穿不過時，改從後面穿（back flag）。'},
{m:'bicycle',i:0,t:'k',q:'仰角，有個很突出的腳點，單腳踩一直掉。怎麼用它？',o:['一腳往下踩，一腳從下方勾','兩腳都踩在上面','踩更用力'],w:['','兩腳都往下踩，還是會一起滑掉。','方向一樣，只會更快累。'],y:'一踩一勾像夾子，兩個方向相反的力把腳鎖住。'},
{m:'crossunder',i:0,t:'c',q:'往右橫移，目標在右手的右下方，沒有空間合手。左手怎麼過去？',o:['從右手下方穿過','從右手上方越過','雙手跳過去'],w:['','目標比右手低，從上面繞會被自己的手臂卡住。','距離近，不需要跳。'],y:'目標比支撐手低就從下面穿，比支撐手高就從上面越過。'}];

// 動作的播放器在別篇文章，另開分頁才不會弄丟作答進度
const link = (id, text) =>
    `<a class="climb-link" target="_blank" href="/bouldering/2026/${pageOf(find(id))}.html#${id}">${text}</a>`;

const quiz = document.querySelector('.climb-quiz');
const qui = Object.fromEntries(
    ['svg', 'number', 'question', 'options', 'answer'].map(name => [name, quiz.querySelector('.climb-' + name)])
);
// queue 題號、k 目前第幾題、solving 是否正在播放解答、qi / qt / qw 解答的步驟、轉場進度、停留秒數
let queue = QZ.map((_, n) => n), k = 0, missed = [], right = 0, answered = false, solving = false, qi = 0, qt = 1, qw = 0;

const paintQuiz = () => {
    const z = QZ[queue[k]], x = find(z.m), saved = { ...show };
    // 作答前不顯示路徑和「錯誤示範」，以免洩漏答案
    Object.assign(show, { cg: true, path: answered, plain: !answered });
    let s = draw(x, answered ? qi : z.i, answered ? qt : 1, 0);
    Object.assign(show, saved);
    if (!answered && z.t) {
        const p = x.hold[z.t].p;
        s += `<circle cx="${p[0]}" cy="${p[1]}" r="21" fill="none" stroke="${PK}" stroke-width="4" stroke-dasharray="6 5"/><text x="${p[0]}" y="${p[1] - 26}" text-anchor="middle" font-size="13" font-weight="700" fill="${PK}">目標</text>`;
    }
    qui.svg.innerHTML = s;
};

const restart = list => {
    queue = list;
    k = 0;
    missed = [];
    right = 0;
    ask();
    focusQuestion();
};

// 換題後按鈕會消失，把焦點移到題目
const focusQuestion = () => {
    qui.question.focus({ preventScroll: true });
    if (quiz.getBoundingClientRect().top < 0) quiz.scrollIntoView({ block: 'start' });
};

const playSolution = () => {
    qi = QZ[queue[k]].i;
    qt = 1;
    qw = 0;
    solving = true;
    paintQuiz();
    wake();
};

const showResult = () => {
    qui.number.textContent = '完成';
    qui.question.textContent = `答對 ${right} 題，共 ${queue.length} 題`;
    qui.options.innerHTML = '';
    const ids = [...new Set(missed.map(n => QZ[n].m))];
    qui.answer.innerHTML =
        (ids.length
            ? `<p>要再練的動作：</p><p class="climb-links">${ids.map(id => link(id, find(id).n)).join('')}</p>`
            : '<p>全部答對。下一步是到岩館，在真實路線上先猜再試。</p>') +
        `<div class="climb-actions">${ids.length ? '<button type="button" class="climb-primary" data-action="retry">重練答錯的</button>' : ''}<button type="button" data-action="restart">全部重來</button></div>`;
};

const ask = () => {
    answered = solving = false;
    if (k >= queue.length) {
        showResult();
        return;
    }
    const z = QZ[queue[k]];
    qui.number.textContent = `第 ${k + 1} 題，共 ${queue.length} 題`;
    qui.question.textContent = z.q;
    qui.answer.innerHTML = '';
    // 選項 0 是正解，每次打亂順序
    const order = z.o.map((_, n) => n);
    for (let n = order.length - 1; n > 0; n--) {
        const r = Math.floor(Math.random() * (n + 1));
        [order[n], order[r]] = [order[r], order[n]];
    }
    qui.options.innerHTML = order.map(n => `<button type="button" data-option="${n}">${z.o[n]}</button>`).join('');
    paintQuiz();
};

qui.options.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || answered) return;
    const z = QZ[queue[k]], chosen = +button.dataset.option;
    if (chosen) missed.push(queue[k]);
    else right++;
    answered = true;
    for (const b of qui.options.children) {
        const n = +b.dataset.option;
        b.setAttribute('aria-disabled', 'true');
        if (n === 0) {
            b.className = 'climb-ok';
            b.insertAdjacentHTML('beforeend', '<span>✓ 正解</span>');
        } else {
            if (n === chosen) b.className = 'climb-no';
            b.insertAdjacentHTML('beforeend', `<span>${n === chosen ? '✗ ' : ''}${z.w[n]}</span>`);
        }
    }
    qui.answer.innerHTML =
        `<p><b>${chosen ? '再想一下' : '答對了'}</b>　${z.y}</p>` +
        `<div class="climb-actions"><button type="button" class="climb-primary" data-action="next">${k + 1 < queue.length ? '下一題' : '看結果'}</button>` +
        `<button type="button" data-action="replay">重播動畫</button></div><p class="climb-links">看完整動作：${link(z.m, find(z.m).n)}</p>`;
    playSolution();
});

qui.answer.addEventListener('click', e => {
    const action = e.target.closest('button')?.dataset.action;
    if (action === 'next') {
        k++;
        ask();
        focusQuestion();
    } else if (action === 'replay') {
        playSolution();
    } else if (action === 'retry') {
        restart([...new Set(missed)]);
    } else if (action === 'restart') {
        restart(QZ.map((_, n) => n));
    }
});

// 作答後把動作播到最後一步就停
const stepQuiz = dt => {
    if (!solving) return false;
    const frames = find(QZ[queue[k]].m).fr;
    if (qt < 1) {
        qt = Math.min(1, qt + progress(frames[qi], dt));
        paintQuiz();
    } else if (qi === frames.length - 1) {
        solving = false;
    } else if ((qw += dt) > (frames[qi].o.bad ? 1.6 : 0.9)) {
        qw = 0;
        qi++;
        qt = reduced.matches ? 1 : 0;
        paintQuiz();
    }
    return solving;
};

// ===== 動畫迴圈：只在有東西要動時執行 =====
let frame = 0, last = 0;
const tick = now => {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    frame = stepQuiz(dt) ? requestAnimationFrame(tick) : 0;
};
function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
}

ask();
