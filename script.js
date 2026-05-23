

(function () {
    "use strict";

    // ---------- localStorage helpers ----------
    const KEY = "digitaldetox.v1";
    const defaults = {
        coins: 0,
        coinsToday: 0,
        coinsTodayDate: todayKey(),
        streak: 0,
        lastVisit: null,
        completedTasks: {},          // { taskId: ISOdate }
        weeklyGoal: 10,
        weeklyStart: weekStart(),
        weeklyDone: 0,
        offlineMinutes: 0,
        history: {},                  // { 'YYYY-MM-DD': taskCount }
        settings: { theme: "light", sound: true, anim: true },
        seenToday: false,
    };
    function load() {
        try {
            const raw = localStorage.getItem(KEY);
            if (!raw) return clone(defaults);
            const parsed = JSON.parse(raw);
            return Object.assign(clone(defaults), parsed, {
                settings: Object.assign({}, defaults.settings, parsed.settings || {}),
            });
        } catch (e) { return clone(defaults); }
    }
    function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    function todayKey() {
        const d = new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    function weekStart() {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - d.getDay()); // Sunday
        return d.getTime();
    }

    let state = load();

    // ---------- TASKS DATA (30 total) ----------
    // Working YouTube embed IDs chosen for each task
    const TASKS = {
        quick: [
            { id: "q1",  emoji: "🧘", title: "5-Minute Meditation",      desc: "Sit, breathe, return.",                                     min: 5,  coin: 5,  yt: "inpok4MKVLM" },
            { id: "q2",  emoji: "🤸", title: "Gentle Stretching",        desc: "Loosen the shoulders and lower back.",                       min: 10, coin: 6,  yt: "g_tea8ZNk5A" },
            { id: "q3",  emoji: "🌬️", title: "Box Breathing",            desc: "Four-count breathing to calm the nervous system.",           min: 5,  coin: 5,  yt: "tEmt1Znux58" },
            { id: "q4",  emoji: "💧", title: "Drink a Glass of Water",   desc: "Hydrate. Slowly. No phone.",                                 min: 5,  coin: 4,  yt: "9iMGFqMmUFs" },
            { id: "q5",  emoji: "🪴", title: "Tend to a Plant",          desc: "Water, dust the leaves, say hi.",                            min: 10, coin: 6,  yt: "EJTUEVciVYI" },
            { id: "q6",  emoji: "✍️", title: "Three-Line Journal",       desc: "Today I felt… I noticed… I want…",                            min: 10, coin: 7,  yt: "y5x-AiW_pFA" },
            { id: "q7",  emoji: "🚶", title: "Step Outside",             desc: "Just to the door. Breathe. Look up.",                        min: 10, coin: 6,  yt: "ulHrUVV3Kq4" },
            { id: "q8",  emoji: "🙏", title: "Gratitude Practice",       desc: "Name three things you're grateful for.",                     min: 10, coin: 7,  yt: "WPPPFqsECz0" },
            { id: "q9",  emoji: "👀", title: "20-20-20 Eye Rest",        desc: "Every 20 min, look 20 ft away for 20 sec.",                  min: 5,  coin: 4,  yt: "7lFJlc3rMD8" },
            { id: "q10", emoji: "📞", title: "Voice-Note a Friend",      desc: "Send a 30-second hello. No texts.",                          min: 15, coin: 8,  yt: "DH_S08OdQYU" },
        ],
        medium: [
            { id: "m1",  emoji: "📖", title: "Read a Book Chapter",       desc: "Paper, ideally. One chapter, no scrolling.",                min: 45, coin: 18, yt: "NRJroDjMD0w" },
            { id: "m2",  emoji: "🚶‍♀️", title: "Mindful Walk",            desc: "Notice five sounds, four sights, three smells.",            min: 45, coin: 20, yt: "qcOCdOd3F4U" },
            { id: "m3",  emoji: "🍳", title: "Cook a Real Meal",          desc: "From scratch. No recipe app on the counter.",               min: 60, coin: 25, yt: "vYIB4hpnIQQ" },
            { id: "m4",  emoji: "🎨", title: "Sketch / Doodle",           desc: "Draw what's in front of you. Badly.",                       min: 45, coin: 18, yt: "0zb4tjZQ-J0" },
            { id: "m5",  emoji: "🎼", title: "Practice an Instrument",    desc: "Or sing. Loudly. Off-key allowed.",                         min: 45, coin: 18, yt: "imS5n2hb6n4" },
            { id: "m6",  emoji: "🧩", title: "Puzzle / Crossword",        desc: "Real paper, real pen, real frustration.",                   min: 30, coin: 15, yt: "ucIiJezC5oQ" },
            { id: "m7",  emoji: "✉️", title: "Write a Letter",            desc: "By hand, to someone you miss.",                             min: 45, coin: 20, yt: "8aFuc7Y1FgY" },
            { id: "m8",  emoji: "🧹", title: "Tidy Your Space",           desc: "One drawer, one shelf, one corner.",                        min: 45, coin: 17, yt: "FDLwCQ9eY0Y" },
            { id: "m9",  emoji: "🧘‍♂️", title: "Yoga Flow",               desc: "A gentle 30-minute sequence.",                              min: 30, coin: 15, yt: "v7AYKMP6rOE" },
            { id: "m10", emoji: "🎬", title: "Watch a Sunset",            desc: "Outside, no headphones, no photos.",                        min: 60, coin: 22, yt: "ZRH8aiWkEJk" },
        ],
        deep: [
            { id: "d1",  emoji: "🥾", title: "Long Hike",                  desc: "Find a trail. Get a little lost.",                          min: 120, coin: 50, yt: "qa7ICcUqHsk" },
            { id: "d2",  emoji: "📚", title: "Deep-Read Session",          desc: "One book, two hours, airplane mode.",                       min: 120, coin: 45, yt: "JBEwpsT6rsg" },
            { id: "d3",  emoji: "🎨", title: "Art Project",                desc: "Paint, build, knit — finish something.",                    min: 90,  coin: 40, yt: "JL4sHYsMo_4" },
            { id: "d4",  emoji: "🍞", title: "Bake From Scratch",          desc: "Bread, cookies, anything that rises.",                      min: 120, coin: 50, yt: "Kf-cmw3VgSM" },
            { id: "d5",  emoji: "🌳", title: "Visit a Park",               desc: "Pack a snack. Stay until you're bored.",                    min: 90,  coin: 35, yt: "lY5VmJjImQ8" },
            { id: "d6",  emoji: "🧠", title: "Learn an Offline Skill",     desc: "Origami, knot-tying, magic tricks.",                        min: 90,  coin: 40, yt: "1BehNKkUQDY" },
            { id: "d7",  emoji: "🤝", title: "In-Person Hangout",          desc: "Coffee, walk, board game — anything analog.",               min: 120, coin: 45, yt: "vMnFq02GtsQ" },
            { id: "d8",  emoji: "🛠️", title: "Fix or Build Something",     desc: "Tighten the wobble. Sand the rough edge.",                  min: 90,  coin: 38, yt: "GpHiQecCb14" },
            { id: "d9",  emoji: "✏️", title: "Write Long-form",            desc: "An essay, a story, a long letter.",                         min: 120, coin: 45, yt: "1z9bsu8nq6c" },
            { id: "d10", emoji: "🌌", title: "Stargaze",                   desc: "Lights off. Phone off. Look up.",                           min: 90,  coin: 42, yt: "DxRyTKEMdqE" },
        ],
    };

    const QUOTES = [
        { q: "Almost everything will work again if you unplug it for a few minutes — including you.", a: "Anne Lamott" },
        { q: "Where attention goes, energy flows.", a: "James Redfield" },
        { q: "The richest moments often happen when nothing is happening.", a: "Pico Iyer" },
        { q: "Solitude is where I place my chaos to rest and awaken my inner peace.", a: "Nikki Rowe" },
        { q: "We are starving for stillness.", a: "Maya Angelou" },
        { q: "Sometimes the most productive thing you can do is relax.", a: "Mark Black" },
        { q: "Disconnecting from the noise is how we hear ourselves again.", a: "Unknown" },
        { q: "Boredom is the doorway to creativity.", a: "Manoush Zomorodi" },
        { q: "Your soul does not have to be online.", a: "Unknown" },
        { q: "Presence is the rarest gift you can give.", a: "Unknown" },
        { q: "Don't let the loudest part of life drown out the deepest.", a: "Unknown" },
        { q: "Look up. The sky has been waiting.", a: "Unknown" },
    ];

    // ---------- DOM refs ----------
    const $ = (s, p) => (p || document).querySelector(s);
    const $$ = (s, p) => Array.from((p || document).querySelectorAll(s));

    const els = {
        coinCount: $("#coinCount"),
        heroCoin: $("#heroCoin"),
        heroStreak: $("#heroStreak"),
        heroTasks: $("#heroTasks"),
        heroOffline: $("#heroOffline"),
        dashCoin: $("#dashCoin"),
        dashCoinToday: $("#dashCoinToday"),
        dashStreak: $("#dashStreak"),
        dashTasks: $("#dashTasks"),
        dashOffline: $("#dashOffline"),
        streakMeta: $("#streakMeta"),
        weeklyBar: $("#weeklyBar"),
        weeklyDone: $("#weeklyDone"),
        weeklyGoalLabel: $("#weeklyGoalLabel"),
        weeklyGoalInput: $("#weeklyGoalInput"),
        weeklyPct: $("#weeklyPct"),
        weeklyResetIn: $("#weeklyResetIn"),
        heat: $("#heat"),
        taskGrid: $("#taskGrid"),
        toast: $("#toast"),
        coinPop: $("#coinPop"),
        modal: $("#taskModal"),
        modalTitle: $("#modalTitle"),
        modalDesc: $("#modalDesc"),
        modalTag: $("#modalTag"),
        modalVideo: $("#modalVideo"),
        modalComplete: $("#modalComplete"),
        modalCoin: $("#modalCoin"),
        settingsBtn: $("#settingsBtn"),
        settingsPanel: $("#settingsPanel"),
        soundToggle: $("#soundToggle"),
        animToggle: $("#animToggle"),
        resetProgress: $("#resetProgress"),
        timerStart: $("#timerStart"),
        timerPause: $("#timerPause"),
        timerReset: $("#timerReset"),
        timerText: $("#timerText"),
        timerLabel: $("#timerLabel"),
        ringFg: $("#ringFg"),
        menuBtn: $("#menuBtn"),
        navLinks: $(".nav-links"),
        dailyQuote: $("#dailyQuote"),
        dailyQuoteAuthor: $("#dailyQuoteAuthor"),
        year: $("#year"),
    };

    // ---------- Init ----------
    function init() {
        applyTheme(state.settings.theme);
        applySettings();
        rolloverChecks();
        renderTasks("quick");
        bindTabs();
        bindModal();
        bindSettings();
        bindTimer();
        bindNav();
        renderAll();
        renderQuote();
        animateReveal();
        els.year.textContent = new Date().getFullYear();
    }

    // ---------- Daily / Weekly rollover ----------
    function rolloverChecks() {
        const today = todayKey();

        // Reset coinsToday if new day
        if (state.coinsTodayDate !== today) {
            state.coinsToday = 0;
            state.coinsTodayDate = today;
        }

        // Streak + daily login bonus
        if (state.lastVisit !== today) {
            const yest = new Date(); yest.setDate(yest.getDate() - 1);
            const yKey = yest.getFullYear() + "-" + String(yest.getMonth()+1).padStart(2,"0") + "-" + String(yest.getDate()).padStart(2,"0");
            if (state.lastVisit === yKey) {
                state.streak += 1;
            } else if (state.lastVisit === null) {
                state.streak = 1;
            } else {
                state.streak = 1;
            }
            state.lastVisit = today;
            // Daily bonus +3
            addCoins(3, { silent: false, reason: "Daily visit bonus" });
        }

        // Weekly reset
        if (state.weeklyStart !== weekStart()) {
            state.weeklyStart = weekStart();
            state.weeklyDone = 0;
        }
        save();
    }

    // ---------- Render ----------
    function renderAll() {
        els.coinCount.textContent = state.coins;
        els.heroCoin.textContent = state.coins;
        els.heroStreak.textContent = state.streak;
        const totalTasks = Object.keys(state.completedTasks).length;
        els.heroTasks.textContent = totalTasks;
        els.heroOffline.textContent = formatOffline(state.offlineMinutes);

        els.dashCoin.textContent = state.coins;
        els.dashCoinToday.textContent = state.coinsToday;
        els.dashStreak.textContent = state.streak;
        els.dashTasks.textContent = totalTasks;
        els.dashOffline.textContent = formatOffline(state.offlineMinutes);
        els.streakMeta.textContent = state.streak === 0
            ? "visit daily to start a streak"
            : "keep the flame alive — visit tomorrow";

        // Weekly
        const goal = state.weeklyGoal || 10;
        const done = state.weeklyDone;
        const pct = Math.min(100, Math.round((done / goal) * 100));
        els.weeklyBar.style.width = pct + "%";
        els.weeklyDone.textContent = done;
        els.weeklyGoalLabel.textContent = goal;
        els.weeklyGoalInput.value = goal;
        els.weeklyPct.textContent = pct + "%";
        const reset = state.weeklyStart + 7 * 86400000;
        const days = Math.max(0, Math.ceil((reset - Date.now()) / 86400000));
        els.weeklyResetIn.textContent = days === 0 ? "resets today" : `resets in ${days}d`;

        // Heatmap
        renderHeat();
    }

    function formatOffline(m) {
        if (m < 60) return m + "m";
        const h = Math.floor(m / 60);
        const rem = m % 60;
        return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
    }

    function renderHeat() {
        els.heat.innerHTML = "";
        const today = new Date(); today.setHours(0,0,0,0);
        for (let i = 13; i >= 0; i--) {
            const d = new Date(today); d.setDate(today.getDate() - i);
            const k = d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
            const count = state.history[k] || 0;
            const lvl = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
            const cell = document.createElement("div");
            cell.className = "heat-cell";
            cell.dataset.lvl = String(lvl);
            cell.title = `${k}: ${count} task${count === 1 ? "" : "s"}`;
            els.heat.appendChild(cell);
        }
    }

    function renderTasks(category) {
        els.taskGrid.innerHTML = "";
        const list = TASKS[category] || [];
        list.forEach((t, i) => {
            const isDone = !!state.completedTasks[t.id];
            const card = document.createElement("button");
            card.className = "task-card" + (isDone ? " is-done" : "");
            card.style.animationDelay = (i * 40) + "ms";
            card.dataset.testid = `task-card-${t.id}`;
            card.innerHTML = `
                <span class="task-emoji" aria-hidden="true">${t.emoji}</span>
                <h3 class="task-title">${escapeHtml(t.title)}</h3>
                <p class="task-desc">${escapeHtml(t.desc)}</p>
                <div class="task-meta">
                    <span class="task-time">⏱ ${t.min} min</span>
                    <span class="task-reward">+${t.coin} ◉</span>
                </div>
            `;
            card.addEventListener("click", () => openTaskModal(t, category));
            els.taskGrid.appendChild(card);
        });
    }

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
    }

    // ---------- Tabs ----------
    function bindTabs() {
        $$(".tab").forEach(btn => {
            btn.addEventListener("click", () => {
                $$(".tab").forEach(b => b.classList.remove("is-active"));
                btn.classList.add("is-active");
                renderTasks(btn.dataset.tab);
            });
        });
    }

    // ---------- Task modal ----------
    let activeTask = null;
    let activeCategory = null;
    function openTaskModal(t, category) {
        activeTask = t;
        activeCategory = category;
        els.modalTitle.textContent = t.title;
        els.modalDesc.textContent = t.desc;
        const tagMap = { quick: "Quick", medium: "Medium", deep: "Deep" };
        els.modalTag.textContent = `${tagMap[category]} · ${t.min} min`;
        els.modalCoin.textContent = t.coin;
        els.modalVideo.src = `https://www.youtube.com/embed/${t.yt}?rel=0&modestbranding=1`;
        const isDone = !!state.completedTasks[t.id];
        els.modalComplete.disabled = isDone;
        els.modalComplete.textContent = isDone ? "Already completed today ✓" : `Mark as completed · +${t.coin} ◉`;
        els.modal.classList.add("is-open");
        els.modal.setAttribute("aria-hidden", "false");
    }
    function closeTaskModal() {
        els.modal.classList.remove("is-open");
        els.modal.setAttribute("aria-hidden", "true");
        els.modalVideo.src = "";
        activeTask = null;
    }
    function bindModal() {
        $$("[data-close]").forEach(el => el.addEventListener("click", closeTaskModal));
        document.addEventListener("keydown", e => {
            if (e.key === "Escape") {
                if (els.modal.classList.contains("is-open")) closeTaskModal();
                if (els.settingsPanel.classList.contains("is-open")) closeSettings();
            }
        });
        els.modalComplete.addEventListener("click", () => {
            if (!activeTask) return;
            completeTask(activeTask, activeCategory);
            closeTaskModal();
        });
    }

    function completeTask(t, category) {
        if (state.completedTasks[t.id]) return;
        state.completedTasks[t.id] = new Date().toISOString();
        const today = todayKey();
        state.history[today] = (state.history[today] || 0) + 1;
        state.weeklyDone += 1;
        state.offlineMinutes += t.min;
        addCoins(t.coin, { reason: t.title });
        playChime();
        confetti();
        save();
        renderAll();
        renderTasks(category);
        toast(`+${t.coin} coins · ${t.title}`);
    }

    // ---------- Coins ----------
    function addCoins(n, opts) {
        opts = opts || {};
        state.coins += n;
        state.coinsToday += n;
        save();
        bumpCoinBadge();
        floatCoinPop(`+${n} ◉`);
        if (opts.reason && !opts.silent) {
            // toast handled by caller for tasks; daily bonus handled here
            if (opts.reason.toLowerCase().includes("daily")) {
                toast(`Welcome back! +${n} coins`);
            }
        }
    }
    function bumpCoinBadge() {
        const badge = document.querySelector(".coin-badge");
        badge.classList.remove("is-bumping");
        void badge.offsetWidth;
        badge.classList.add("is-bumping");
    }
    function floatCoinPop(text) {
        if (!state.settings.anim) return;
        const badge = document.querySelector(".coin-badge");
        const rect = badge.getBoundingClientRect();
        els.coinPop.textContent = text;
        els.coinPop.style.left = (rect.left + rect.width / 2) + "px";
        els.coinPop.style.top = (rect.bottom) + "px";
        els.coinPop.classList.remove("is-show");
        void els.coinPop.offsetWidth;
        els.coinPop.classList.add("is-show");
    }

    // ---------- Confetti ----------
    function confetti() {
        if (!state.settings.anim) return;
        const colors = ["#7BA98A","#E8B07A","#D9A6B3","#9AD0A8","#F2BE8C"];
        for (let i = 0; i < 24; i++) {
            const el = document.createElement("div");
            el.className = "confetti";
            el.style.background = colors[i % colors.length];
            el.style.left = (50 + (Math.random() - 0.5) * 30) + "vw";
            el.style.top = "30vh";
            el.style.setProperty("--dx", ((Math.random() - 0.5) * 600) + "px");
            el.style.animationDelay = (Math.random() * 200) + "ms";
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 1700);
        }
    }

    // ---------- Toast ----------
    let toastTimer = null;
    function toast(msg) {
        els.toast.textContent = msg;
        els.toast.classList.add("is-show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => els.toast.classList.remove("is-show"), 2400);
    }

    // ---------- Sound ----------
    let audioCtx = null;
    function playChime() {
        if (!state.settings.sound) return;
        try {
            audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            const t = audioCtx.currentTime;
            [880, 1175, 1568].forEach((freq, i) => {
                const o = audioCtx.createOscillator();
                const g = audioCtx.createGain();
                o.type = "sine";
                o.frequency.value = freq;
                g.gain.setValueAtTime(0, t + i * 0.08);
                g.gain.linearRampToValueAtTime(0.12, t + i * 0.08 + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.5);
                o.connect(g).connect(audioCtx.destination);
                o.start(t + i * 0.08);
                o.stop(t + i * 0.08 + 0.55);
            });
        } catch (e) {}
    }

    // ---------- Settings ----------
    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        $$(".theme-opt").forEach(b => {
            b.classList.toggle("is-active", b.dataset.themeSet === theme);
        });
        state.settings.theme = theme;
        save();
    }
    function applySettings() {
        els.soundToggle.checked = !!state.settings.sound;
        els.animToggle.checked = !!state.settings.anim;
    }
    function openSettings() { els.settingsPanel.classList.add("is-open"); els.settingsPanel.setAttribute("aria-hidden","false"); }
    function closeSettings() { els.settingsPanel.classList.remove("is-open"); els.settingsPanel.setAttribute("aria-hidden","true"); }
    function bindSettings() {
        els.settingsBtn.addEventListener("click", openSettings);
        $$("[data-close-panel]").forEach(el => el.addEventListener("click", closeSettings));
        $$(".theme-opt").forEach(b => b.addEventListener("click", () => applyTheme(b.dataset.themeSet)));
        els.soundToggle.addEventListener("change", e => { state.settings.sound = e.target.checked; save(); });
        els.animToggle.addEventListener("change", e => { state.settings.anim = e.target.checked; save(); });
        els.weeklyGoalInput.addEventListener("change", e => {
            const v = Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 10));
            state.weeklyGoal = v;
            e.target.value = v;
            save();
            renderAll();
        });
        els.resetProgress.addEventListener("click", () => {
            if (!confirm("Reset all progress? This cannot be undone.")) return;
            state = clone(defaults);
            state.lastVisit = todayKey();
            state.streak = 1;
            state.coinsTodayDate = todayKey();
            save();
            applyTheme(state.settings.theme);
            applySettings();
            renderAll();
            renderTasks($(".tab.is-active").dataset.tab);
            toast("Progress reset");
        });
    }

    // ---------- Timer ----------
    let timer = {
        totalSec: 5 * 60,
        remaining: 5 * 60,
        running: false,
        intervalId: null,
        startedAt: null,
        rewarded: false,
    };

    function setPreset(min) {
        timer.totalSec = min * 60;
        timer.remaining = timer.totalSec;
        timer.running = false;
        timer.rewarded = false;
        clearInterval(timer.intervalId);
        renderTimer();
        els.timerLabel.textContent = "ready when you are";
    }
    function renderTimer() {
        const m = Math.floor(timer.remaining / 60);
        const s = timer.remaining % 60;
        els.timerText.textContent = `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
        const C = 2 * Math.PI * 100; // 628.318
        const pct = timer.remaining / timer.totalSec;
        els.ringFg.style.strokeDashoffset = (C * (1 - pct)).toString();
    }
    function startTimer() {
        if (timer.running) return;
        timer.running = true;
        els.timerLabel.textContent = "in progress · phone down";
        timer.intervalId = setInterval(() => {
            timer.remaining -= 1;
            if (timer.remaining <= 0) {
                timer.remaining = 0;
                renderTimer();
                clearInterval(timer.intervalId);
                timer.running = false;
                els.timerLabel.textContent = "complete ✓";
                if (!timer.rewarded) {
                    timer.rewarded = true;
                    const minutes = Math.round(timer.totalSec / 60);
                    const reward = Math.max(2, Math.round(minutes / 2));
                    state.offlineMinutes += minutes;
                    save();
                    addCoins(reward, { reason: "Timer complete" });
                    playChime();
                    confetti();
                    toast(`Focus session done · +${reward} coins`);
                    renderAll();
                }
                return;
            }
            renderTimer();
        }, 1000);
    }
    function pauseTimer() {
        if (!timer.running) return;
        clearInterval(timer.intervalId);
        timer.running = false;
        els.timerLabel.textContent = "paused";
    }
    function resetTimer() {
        clearInterval(timer.intervalId);
        timer.remaining = timer.totalSec;
        timer.running = false;
        timer.rewarded = false;
        renderTimer();
        els.timerLabel.textContent = "ready when you are";
    }
    function bindTimer() {
        $$(".preset").forEach(p => p.addEventListener("click", () => {
            $$(".preset").forEach(x => x.classList.remove("is-active"));
            p.classList.add("is-active");
            setPreset(parseInt(p.dataset.min, 10));
        }));
        els.timerStart.addEventListener("click", startTimer);
        els.timerPause.addEventListener("click", pauseTimer);
        els.timerReset.addEventListener("click", resetTimer);
        renderTimer();
    }

    // ---------- Nav (mobile menu, scroll-spy) ----------
    function bindNav() {
        els.menuBtn.addEventListener("click", () => {
            els.navLinks.classList.toggle("is-open");
        });
        els.navLinks.addEventListener("click", e => {
            if (e.target.tagName === "A") els.navLinks.classList.remove("is-open");
        });
    }

    // ---------- Daily quote ----------
    function renderQuote() {
        // Stable per day
        const d = new Date();
        const seed = d.getFullYear() * 1000 + (d.getMonth() + 1) * 31 + d.getDate();
        const idx = seed % QUOTES.length;
        els.dailyQuote.textContent = QUOTES[idx].q;
        els.dailyQuoteAuthor.textContent = "— " + QUOTES[idx].a;
    }

    // ---------- Reveal on scroll ----------
    function animateReveal() {
        $$(".section, .hero-stats, .quote-card").forEach(el => el.classList.add("reveal"));
        const io = new IntersectionObserver((entries) => {
            entries.forEach(en => {
                if (en.isIntersecting) {
                    en.target.classList.add("in");
                    io.unobserve(en.target);
                }
            });
        }, { threshold: 0.08 });
        $$(".reveal").forEach(el => io.observe(el));
    }

    // Boot
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
