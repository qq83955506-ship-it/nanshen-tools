const GuYiApp = {
    state: {
        mode: "js",
        worker: null,
        workerReady: null,
        workerReadyResolve: null,
        workerReadyReject: null,
        workerResolvers: Object.create(null),
        workerSequence: 0,
        _toastTimer: null,
        webclipIconBase64: "",
        userInfo: null,
        features: null,
        logTab: "announce",
        announcementsCache: null,
        announcementsLoaded: false
    },
    init() {
        document.body.insertAdjacentHTML("afterbegin", AppUI_Template);
        this._initVideoWallpaper();
        DOM.input = document.getElementById("sourceInput");
        DOM.webclipForm = document.getElementById("webclipForm");
        DOM.editorActions = document.getElementById("editorHeaderActions");
        DOM.sizeStatEls = [ document.getElementById("sizeStat"), document.getElementById("sizeStat2") ].filter(Boolean);
        DOM.sizeStat = document.getElementById("sizeStat");
        DOM.mSizeStat = document.getElementById("mobileSizeStat");
        DOM.toast = document.getElementById("toast");
        DOM.toastMsg = document.getElementById("toastMsg");
        DOM.toastIcon = document.getElementById("toastIcon");
        DOM.fileNameEls = [ document.getElementById("fileName"), document.getElementById("fileName2") ].filter(Boolean);
        DOM.fileName = document.getElementById("fileName");
        DOM.fileExtEls = [ document.getElementById("fileExt"), document.getElementById("fileExt2") ].filter(Boolean);
        DOM.fileExt = document.getElementById("fileExt");
        DOM.editorTitle = document.getElementById("editorTitle");
        DOM.editorTitleMob = document.getElementById("editorTitleMob");
        DOM.editorIcon = document.getElementById("editorIcon");
        DOM.editorIconMob = document.getElementById("editorIconMob");
        DOM.processingLayer = document.getElementById("processingLayer");
        DOM.settingsCon = document.getElementById("settingsContainer");
        DOM.fileInput = document.getElementById("fileInput");
        DOM.btnGenDesk = document.getElementById("btnGenTextDesk");
        DOM.btnGenMob = document.getElementById("btnGenTextMob");
        DOM.batchFileInput = document.getElementById("batchFileInput");
        DOM.btnBatch = document.getElementById("btnBatch");
        DOM.sheetOverlay = document.getElementById("sheetOverlay");
        DOM.appSheet = document.getElementById("appSheet");
        DOM.sheetSearchInput = document.getElementById("sheetSearchInput");
        DOM.pcSidebarSearch = document.getElementById("pcSidebarSearch");
        if (DOM.input) {
            DOM.input.setAttribute("placeholder", "");
        }
        this._injectDynamicUI();
        this._initSidebar();
        this._initWorker();
        this._initEvents();
        this.ui.switchMode("js");
        this.ui.initMobileHome();
        if (this.ui.isMobileView()) this.ui.showMobileHome();
        if (this.membership) this.membership.init();
    },
    _initVideoWallpaper() {
        const pcV = document.getElementById("video-pc");
        const mobV = document.getElementById("video-mobile");
        const pcWallpaper = "assets/wallpaper/DesktopWallpaper.mp4";
        const mobileWallpaper = "assets/wallpaper/MobileWallpaper.mp4";
        const pcPoster = "assets/wallpaper/DesktopPoster.jpg";
        const mobilePoster = "assets/wallpaper/MobilePoster.jpg";
        const desktopQuery = window.matchMedia("(min-width: 768px)");
        const showRandomWallpaper = () => {
            const desktop = desktopQuery.matches;
            const active = desktop ? pcV : mobV;
            const inactive = desktop ? mobV : pcV;
            const wallpaper = desktop ? pcWallpaper : mobileWallpaper;
            if (inactive) {
                inactive.pause();
                inactive.removeAttribute("src");
                inactive.load();
            }
            if (!active) return;
            active.muted = true;
            active.poster = desktop ? pcPoster : mobilePoster;
            active.src = wallpaper;
            active.preload = "auto";
            active.load();
            const playback = active.play();
            if (playback && playback.catch) playback.catch((() => {}));
        };
        showRandomWallpaper();
        if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", showRandomWallpaper); else if (desktopQuery.addListener) desktopQuery.addListener(showRandomWallpaper);
    },
    _initWorker() {
        if (!window.Worker) return;
        try {
            const worker = new Worker(AppConfig.workerUrl);
            this.state.worker = worker;
            this.state.workerReady = new Promise((resolve, reject) => {
                this.state.workerReadyResolve = resolve;
                this.state.workerReadyReject = reject;
            });
            this.state.workerReady.catch(() => {});
            worker.onmessage = event => {
                const message = event.data || {};
                if (message.type === "ready") {
                    if (this.state.workerReadyResolve) this.state.workerReadyResolve();
                    this.state.workerReadyResolve = null;
                    this.state.workerReadyReject = null;
                    return;
                }
                const resolver = this.state.workerResolvers[message.id];
                if (!resolver) return;
                delete this.state.workerResolvers[message.id];
                if (message.type === "success") resolver.resolve(message.results || []);
                else resolver.reject(new Error(message.message || "本地构建失败"));
            };
            worker.onerror = event => {
                const message = event.message || "本地引擎加载失败，请刷新页面后重试。";
                if (this.state.workerReadyReject) this.state.workerReadyReject(new Error(message));
                this.state.workerReadyResolve = null;
                this.state.workerReadyReject = null;
                Object.values(this.state.workerResolvers).forEach(resolver => resolver.reject(new Error(message)));
                this.state.workerResolvers = Object.create(null);
                worker.terminate();
                if (this.state.worker === worker) this.state.worker = null;
            };
        } catch (_) {
            this.state.worker = null;
        }
    },
    ensureLocalEngine() {
        if (!this.state.workerReady) return Promise.reject(new Error("浏览器本地引擎未启动，请刷新页面后重试。"));
        return this.state.workerReady;
    },
    runLocalJobs(jobs) {
        const worker = this.state.worker;
        if (!worker) return Promise.reject(new Error("浏览器本地引擎未启动，请刷新页面后重试。"));
        const id = ++this.state.workerSequence;
        return new Promise((resolve, reject) => {
            this.state.workerResolvers[id] = { resolve, reject };
            try {
                worker.postMessage({ id, jobs });
            } catch (error) {
                delete this.state.workerResolvers[id];
                reject(error);
            }
        });
    },
    _initSidebar() {
        const sidebar = document.getElementById("liquidSidebar");
        const toggleBtn = document.getElementById("sidebarToggle");
        const overlay = document.getElementById("sidebarOverlay");
        let overlayTimer = null;
        if (!sidebar) return;
        if (toggleBtn) {
            const KEY = "guyi_sidebar_collapsed";
            if (localStorage.getItem(KEY) === "1") sidebar.classList.add("collapsed");
            toggleBtn.addEventListener("click", (() => {
                sidebar.classList.toggle("collapsed");
                localStorage.setItem(KEY, sidebar.classList.contains("collapsed") ? "1" : "0");
                this.ui.haptics();
            }));
        }
        const closeDrawer = () => {
            sidebar.classList.remove("mob-open");
            if (overlay) {
                overlay.classList.remove("visible");
                const onEnd = () => {
                    if (!sidebar.classList.contains("mob-open")) {
                        overlay.style.display = "none";
                    }
                };
                overlay.addEventListener("transitionend", onEnd, {
                    once: true
                });
                overlayTimer = setTimeout(onEnd, 400);
            }
            document.body.style.overflow = "";
        };
        if (overlay) overlay.addEventListener("click", closeDrawer);
        sidebar.querySelectorAll(".sidebar-nav-item").forEach((btn => {
            btn.addEventListener("click", (() => {
                if (window.innerWidth < 768) closeDrawer();
            }));
        }));
        sidebar.querySelectorAll(".sidebar-action-btn").forEach((btn => {
            btn.addEventListener("click", (() => {
                if (window.innerWidth < 768) closeDrawer();
            }));
        }));
        this._closeDrawer = closeDrawer;
    },
    _injectDynamicUI() {
        const logHtml = `\n            <div id="logModal" class="fixed inset-0 z-[90] hidden flex items-center justify-center">\n                <div id="logModalBg" class="absolute inset-0 bg-black/10 backdrop-blur-none opacity-0 transition-opacity duration-300" data-action="ui:toggleLog"></div>\n                <div id="logModalContent" class="relative w-[90%] max-w-md max-h-[85vh] bg-[#14141a]/20 backdrop-blur-none border border-white/20 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] flex flex-col transform scale-95 opacity-0 transition-all duration-300">\n                    <div class="p-5 border-b border-white/10 bg-white/5 rounded-t-3xl flex justify-between items-center shrink-0">\n                        <div class="flex items-center gap-2">\n                            <i class="ph ph-megaphone text-2xl text-pink-500"></i>\n                            <h3 class="text-base font-bold text-white tracking-widest">系统公告</h3>\n                            <span id="announceCountBadge" class="hidden bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full"></span>\n                        </div>\n                        <button data-action="ui:toggleLog" class="text-white/40 hover:text-white transition-colors bg-black/20 w-8 h-8 rounded-full flex items-center justify-center">\n                            <i class="ph ph-x"></i>\n                        </button>\n                    </div>\n                    <div class="p-5 overflow-y-auto custom-scrollbar flex-1" id="logContainer"></div>\n                </div>\n            </div>`;
        document.getElementById("app").insertAdjacentHTML("beforeend", logHtml);
        DOM.logModal = document.getElementById("logModal");
        DOM.logModalBg = document.getElementById("logModalBg");
        DOM.logModalContent = document.getElementById("logModalContent");
        DOM.logContainer = document.getElementById("logContainer");
        this.ui.switchLogTab("announce");
    },
    _initEvents() {
        DOM.input.addEventListener("input", GuYiApp.utils.debounce((() => GuYiApp.ui.updateStats()), 300));
        DOM.fileInput.addEventListener("change", (e => {
            const file = e.target.files[0];
            if (file) GuYiApp.utils.readFile(file);
            e.target.value = "";
        }));
        if (DOM.batchFileInput) {
            DOM.batchFileInput.addEventListener("change", (e => {
                const files = e.target.files;
                if (files && files.length > 0) GuYiApp.core.handleBatch(files);
                e.target.value = "";
            }));
        }
        const fn1 = document.getElementById("fileName");
        const fn2 = document.getElementById("fileName2");
        if (fn1 && fn2) {
            fn1.addEventListener("input", (() => {
                fn2.value = fn1.value;
            }));
            fn2.addEventListener("input", (() => {
                fn1.value = fn2.value;
            }));
        }
        document.getElementById("app").addEventListener("click", (e => {
            const btn = e.target.closest("[data-action]");
            if (!btn) return;
            const [ns, fn, ...args] = btn.dataset.action.split(":");
            if (GuYiApp[ns] && typeof GuYiApp[ns][fn] === "function") GuYiApp[ns][fn](...args);
        }));
        document.getElementById("app").addEventListener("change", (e => {
            if (e.target.type === "range") {
                const valSpan = document.getElementById(`${e.target.id}_val`);
                if (valSpan) valSpan.textContent = e.target.value;
            }
        }));
        document.addEventListener("keydown", (e => {
            if (e.key === "Escape") {
                if (DOM.logModal && !DOM.logModal.classList.contains("hidden")) GuYiApp.ui.toggleLog();
                GuYiApp._closeUserModal();
                if (GuYiApp._closeDrawer) GuYiApp._closeDrawer();
                GuYiApp.ui.closeSheet();
            }
        }));
        DOM.input.addEventListener("dragover", (e => e.preventDefault()));
        DOM.input.addEventListener("drop", (e => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) GuYiApp.utils.readFile(f);
        }));
        if (DOM.sheetSearchInput) {
            DOM.sheetSearchInput.addEventListener("input", (() => GuYiApp.ui.filterSheetTools()));
        }
        if (DOM.sheetOverlay) {
            DOM.sheetOverlay.addEventListener("click", (() => GuYiApp.ui.closeSheet()));
        }
        document.querySelectorAll(".sidebar-group-title").forEach((title => {
            title.addEventListener("click", (e => {
                const group = e.currentTarget.closest(".sidebar-group");
                group.classList.toggle("closed");
            }));
        }));
        if (DOM.pcSidebarSearch) {
            DOM.pcSidebarSearch.addEventListener("input", (e => {
                const keyword = e.target.value.toLowerCase().trim();
                const groups = document.querySelectorAll(".sidebar-group");
                groups.forEach((group => {
                    let hasVisibleItem = false;
                    const items = group.querySelectorAll(".sidebar-nav-item");
                    items.forEach((item => {
                        const text = item.textContent.toLowerCase();
                        if (text.includes(keyword)) {
                            item.style.display = "flex";
                            hasVisibleItem = true;
                        } else {
                            item.style.display = "none";
                        }
                    }));
                    if (keyword) {
                        group.style.display = hasVisibleItem ? "flex" : "none";
                        if (hasVisibleItem) group.classList.remove("closed");
                    } else {
                        group.style.display = "flex";
                    }
                }));
            }));
            document.addEventListener("keydown", (e => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                    e.preventDefault();
                    if (DOM.pcSidebarSearch) DOM.pcSidebarSearch.focus();
                }
            }));
        }
        const resizer = document.getElementById("settingsResizer");
        const settingsCard = document.getElementById("settingsCard");
        if (resizer && settingsCard) {
            let isResizing = false;
            resizer.addEventListener("mousedown", (e => {
                isResizing = true;
                document.body.style.cursor = "col-resize";
                document.body.style.userSelect = "none";
                settingsCard.style.transition = "none";
            }));
            document.addEventListener("mousemove", (e => {
                if (!isResizing) return;
                const containerRect = document.getElementById("workspaceBody").getBoundingClientRect();
                const newWidth = containerRect.right - e.clientX - 20;
                if (newWidth > 260 && newWidth < containerRect.width * .7) {
                    settingsCard.style.width = newWidth + "px";
                }
            }));
            document.addEventListener("mouseup", (() => {
                if (isResizing) {
                    isResizing = false;
                    document.body.style.cursor = "";
                    document.body.style.userSelect = "";
                    settingsCard.style.transition = "";
                }
            }));
        }
    }
};

document.addEventListener("DOMContentLoaded", (() => GuYiApp.init()));
