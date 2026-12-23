class Outline {
    #patternOfOutline = '';
    #patternOfAnchor = '';
    #allElement = new Set();

    constructor(patternOfOutline, patternOfAnchor) {
        this.#patternOfOutline = patternOfOutline;
        this.#patternOfAnchor = patternOfAnchor;
        document.querySelectorAll('*').forEach(o => {
            this.#allElement.add(o.id)
        })
    }

    setGoToLogic() {

        // 找到符合 patternOfAnchor 的超連結元素 '^anchor.*$'
        let anchorDic = this.#turnIntoDictionary('.', 1, this.#findElementMatchPattern(this.#patternOfAnchor));

        // 找到符合 patternOfOutline 的超連結元素 '^outline.*$'
        let outlinesDic = this.#turnIntoDictionary('.', 1, this.#findElementMatchPattern(this.#patternOfOutline));

        for (let key in outlinesDic) {
            let outlineElement = document.getElementById(outlinesDic[key]);
            let anchorId = anchorDic[key];

            if (!anchorId) continue;
            // 有 href 才能用鍵盤聚焦與按 Enter
            outlineElement.setAttribute('href', `#${anchorId}`);

            outlineElement.addEventListener('click', (e) => {
                e.preventDefault();
                // 長一樣的拼裝再一起
                let anchorElement = document.getElementById(anchorId);

                // 調整至視窗範圍 outline.click => auchor.scrollIntoView() 
                anchorElement.scrollIntoView(this.#setMovementLogic());

                // 高亮離錨點最近的section
                this.#setNearestSectionHightLight(anchorElement, 2000);

                // 焦點移到目標段落，下一次 Tab 從這裡接著走
                anchorElement.setAttribute('tabindex', '-1');
                anchorElement.focus({ preventScroll: true });
            })
        }
    }

    // 窄螢幕的目錄開關按鈕，寬螢幕由 CSS 隱藏
    setToggleButton(panelId) {
        const panel = document.getElementById(panelId);
        if (!panel || !panel.querySelector('a[href]')) return;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'toc-toggle';
        button.textContent = '☰ 目錄';
        button.setAttribute('aria-controls', panelId);
        button.setAttribute('aria-expanded', 'false');
        panel.before(button);

        const setOpen = (isOpen) => {
            panel.classList.toggle('open', isOpen);
            button.setAttribute('aria-expanded', String(isOpen));
        };

        button.addEventListener('click', () => setOpen(!panel.classList.contains('open')));

        // 選了項目或點到面板外就收合
        document.addEventListener('click', (e) => {
            if (button.contains(e.target)) return;
            if (!panel.contains(e.target) || e.target.closest('a[href]')) setOpen(false);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape' || !panel.classList.contains('open')) return;
            setOpen(false);
            button.focus();
        });
    }

    #findElementMatchPattern(patterns) {
        const regex = new RegExp(patterns);
        return Array.from(this.#allElement).filter(element => regex.test(element));
    }

    #turnIntoDictionary(symbolOfSplit, key_index, elements) {
        let dic = {};

        elements.forEach(element => {
            let key = element.split(symbolOfSplit)[key_index];
            dic[key] = element;
        })

        return dic;
    }

    #setMovementLogic() {
        return {
            behavior: "smooth",
            block: "start",
            inline: "center",
        }
    }

    #setNearestSectionHightLight(anchorElement, milisecond) {
        const closestSection = anchorElement.closest('section');
        if (closestSection) {
            closestSection.classList.add('high-light');

            setTimeout(() => {
                closestSection.classList.remove('high-light');
            }, milisecond)
        }
    }
}

export default Outline