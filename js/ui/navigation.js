GuYiApp.ui = {
    setActiveNavigation(sidebarId, sheetId) {
        const items = document.querySelectorAll("#sidebarNav .sidebar-nav-item, #appSheet .tool-item");
        items.forEach((item => {
            const active = item.id === sidebarId || item.id === sheetId;
            item.classList.toggle("active", active);
            if (active) item.setAttribute("aria-current", "page"); else item.removeAttribute("aria-current");
        }));
    },
    toggleSettingsPanel() {
        const workspaceBody = document.getElementById("workspaceBody");
        const toggle = document.getElementById("settingsPanelToggle");
        if (!workspaceBody || !toggle) return;
        const isOpening = workspaceBody.classList.contains("settings-panel-hidden");
        workspaceBody.classList.toggle("settings-panel-hidden", !isOpening);
        toggle.setAttribute("aria-expanded", isOpening ? "true" : "false");
        toggle.title = isOpening ? "关闭引擎配置" : "打开引擎配置";
        toggle.querySelector("span").textContent = isOpening ? "收起配置" : "配置";
        GuYiApp.ui.haptics();
    },
    switchMode(mode) {
        if (![ "js", "html", "webclip", "html2js" ].includes(mode)) return;
        GuYiApp.state.activePage = "editor";
        GuYiApp.state.activeUtilityTool = "";
        const mainWorkspace = document.getElementById("mainWorkspace");
        if (mainWorkspace) mainWorkspace.style.display = "flex";
        const qqPage = document.getElementById("qqChatPage");
        if (qqPage) qqPage.style.display = "none";
        const utilityPage = document.getElementById("utilityToolsPage");
        if (utilityPage) utilityPage.style.display = "none";
        [ "mobileTopBar", "workspaceTopBar", "workspaceBody" ].forEach((id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "";
        }));
        const mobileBuildButton = document.querySelector("#floatingNav .nav-run-btn");
        if (mobileBuildButton) mobileBuildButton.style.display = "";
        const isSameMode = GuYiApp.state.mode === mode && DOM.settingsCon && DOM.settingsCon.innerHTML.trim() !== "";
        GuYiApp.ui.haptics();
        GuYiApp.state.mode = mode;
        const modeIds = {
            js: [ "sidebarJs", "sheetJs" ],
            html: [ "sidebarHtml", "sheetHtml" ],
            webclip: [ "sidebarWebclip", "sheetWebclip" ],
            html2js: [ "sidebarHtml2js", "sheetHtml2js" ]
        }[mode];
        if (modeIds) this.setActiveNavigation(modeIds[0], modeIds[1]);
        const titleMap = {
            js: "Lotus Pavilion JavaScript.js",
            html: "待处理文件.html",
            webclip: "未命名.mobileconfig",
            html2js: "待处理文件.html"
        };
        const iconMap = {
            js: "ph ph-file-js text-white/75 text-xl flex-shrink-0",
            html: "ph ph-file-html text-white/75 text-xl flex-shrink-0",
            webclip: "ph ph-apple-logo text-white/75 text-xl flex-shrink-0",
            html2js: "ph ph-file-js text-white/75 text-xl flex-shrink-0"
        };
        const extMap = {
            js: ".js",
            html: ".html",
            webclip: ".mobileconfig",
            html2js: ".zip"
        };
        if (DOM.editorTitle) DOM.editorTitle.textContent = titleMap[mode];
        if (DOM.editorTitleMob) DOM.editorTitleMob.textContent = titleMap[mode];
        if (DOM.editorIcon) DOM.editorIcon.className = iconMap[mode];
        if (DOM.editorIconMob) DOM.editorIconMob.className = iconMap[mode];
        DOM.fileExtEls.forEach((el => {
            el.textContent = extMap[mode];
        }));
        const defaultName = mode === "webclip" ? "AppConfig" : mode === "html2js" ? "html2js_bundle" : "bundle";
        DOM.fileNameEls.forEach((el => {
            if (!el.value || [ "bundle", "AppConfig", "html2js_bundle" ].includes(el.value)) {
                el.value = defaultName;
            }
        }));
        const uploadBtn = document.getElementById("uploadBtn");
        const batchBtn = document.getElementById("btnBatch");
        if (mode === "webclip") {
            DOM.input.classList.add("hidden");
            DOM.webclipForm.classList.remove("hidden");
            if (uploadBtn) uploadBtn.style.display = "none";
            if (batchBtn) batchBtn.style.display = "none";
            if (DOM.btnGenDesk) DOM.btnGenDesk.textContent = "生成描述文件";
            if (DOM.btnGenMob) DOM.btnGenMob.textContent = "生成";
            DOM.sizeStatEls.forEach((el => {
                el.textContent = "XML";
            }));
            if (DOM.mSizeStat) DOM.mSizeStat.textContent = "XML";
        } else {
            DOM.input.classList.remove("hidden");
            DOM.webclipForm.classList.add("hidden");
            if (uploadBtn) uploadBtn.style.display = "";
            if (batchBtn) batchBtn.style.display = mode === "html2js" ? "none" : "";
            if (DOM.btnGenDesk) DOM.btnGenDesk.textContent = "开始构建";
            if (DOM.btnGenMob) DOM.btnGenMob.textContent = "构建";
            GuYiApp.ui.updateStats();
        }
        if (!isSameMode) {
            GuYiApp.ui.renderSettings(mode);
        }
        const isMaintain = GuYiApp.state.userInfo && !GuYiApp.state.userInfo.is_admin && GuYiApp.state.features && GuYiApp.state.features[mode] === 0;
        if (isMaintain) {
            if (DOM.input) {
                DOM.input.disabled = true;
                DOM.input.value = "";
                DOM.input.placeholder = "⚠️ 该功能模块当前正在维护中，暂停开放。管理员账号不受影响。";
            }
            if (DOM.webclipForm) {
                DOM.webclipForm.style.opacity = "0.5";
                DOM.webclipForm.style.pointerEvents = "none";
            }
            if (DOM.settingsCon) {
                DOM.settingsCon.style.opacity = "0.5";
                DOM.settingsCon.style.pointerEvents = "none";
            }
            if (DOM.btnGenDesk) {
                const btn = DOM.btnGenDesk.closest("button");
                if (btn) {
                    btn.disabled = true;
                    btn.style.pointerEvents = "none";
                    btn.style.background = "rgba(255,100,100,0.1)";
                    btn.style.color = "#ff6464";
                    btn.style.borderColor = "rgba(255,100,100,0.2)";
                    const icon = btn.querySelector("i");
                    if (icon) icon.className = "ph ph-warning text-lg";
                }
                DOM.btnGenDesk.textContent = "维护中";
            }
            if (DOM.btnGenMob) {
                DOM.btnGenMob.textContent = "维护中";
            }
            if (uploadBtn) uploadBtn.style.display = "none";
            if (batchBtn) batchBtn.style.display = "none";
        } else {
            if (DOM.input) {
                DOM.input.disabled = false;
                DOM.input.placeholder = "";
            }
            if (DOM.webclipForm) {
                DOM.webclipForm.style.opacity = "1";
                DOM.webclipForm.style.pointerEvents = "auto";
            }
            if (DOM.settingsCon) {
                DOM.settingsCon.style.opacity = "1";
                DOM.settingsCon.style.pointerEvents = "auto";
            }
            if (DOM.btnGenDesk) {
                const btn = DOM.btnGenDesk.closest("button");
                if (btn) {
                    btn.disabled = false;
                    btn.style.pointerEvents = "";
                    btn.style.background = "";
                    btn.style.color = "";
                    btn.style.borderColor = "";
                    const icon = btn.querySelector("i");
                    if (icon) icon.className = "ph ph-magic-wand text-lg";
                }
                DOM.btnGenDesk.textContent = mode === "webclip" ? "生成描述文件" : "开始构建";
            }
            if (DOM.btnGenMob) {
                DOM.btnGenMob.disabled = false;
                DOM.btnGenMob.textContent = mode === "webclip" ? "生成" : "构建";
            }
            if (uploadBtn) uploadBtn.style.display = mode === "webclip" ? "none" : "";
            if (batchBtn) batchBtn.style.display = mode === "webclip" || mode === "html2js" ? "none" : "";
        }
    },
    switchQQChat() {
        GuYiApp.ui.haptics();
        GuYiApp.state.activePage = "qqchat";
        GuYiApp.state.activeUtilityTool = "";
        const mainWorkspace = document.getElementById("mainWorkspace");
        if (mainWorkspace) mainWorkspace.style.display = "flex";
        [ "mobileTopBar", "workspaceTopBar", "workspaceBody" ].forEach((id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        }));
        const qqPage = document.getElementById("qqChatPage");
        if (qqPage) qqPage.style.display = "flex";
        const utilityPage = document.getElementById("utilityToolsPage");
        if (utilityPage) utilityPage.style.display = "none";
        const mobileBuildButton = document.querySelector("#floatingNav .nav-run-btn");
        if (mobileBuildButton) mobileBuildButton.style.display = "none";
        this.setActiveNavigation("sidebarQQChat", "sheetQQChat");
        const input = document.getElementById("qqChatUin");
        if (input) input.focus({
            preventScroll: true
        });
    },
    switchUtilityTool(tool) {
        if (![ "whois", "icp", "idn", "qr", "watermark" ].includes(tool)) return;
        GuYiApp.ui.haptics();
        GuYiApp.state.activePage = "utility";
        GuYiApp.state.activeUtilityTool = tool;
        const mainWorkspace = document.getElementById("mainWorkspace");
        if (mainWorkspace) mainWorkspace.style.display = "flex";
        [ "mobileTopBar", "workspaceTopBar", "workspaceBody" ].forEach((id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        }));
        const qqPage = document.getElementById("qqChatPage");
        if (qqPage) qqPage.style.display = "none";
        const utilityPage = document.getElementById("utilityToolsPage");
        if (utilityPage) utilityPage.style.display = "block";
        const mobileBuildButton = document.querySelector("#floatingNav .nav-run-btn");
        if (mobileBuildButton) mobileBuildButton.style.display = "none";
        const suffix = {
            whois: "Whois",
            icp: "ICP",
            idn: "IDN",
            qr: "QR",
            watermark: "Watermark"
        }[tool];
        this.setActiveNavigation("sidebar" + suffix, "sheet" + suffix);
        if (utilityPage) utilityPage.scrollTop = 0;
        if (GuYiApp.utility && typeof GuYiApp.utility.render === "function") {
            GuYiApp.utility.render(tool);
        } else {
            console.error("[楠神工具站] 实用工具模块未加载，无法打开：" + tool);
        }
        GuYiApp.ui.closeSheet();
    },
    switchQQChatSheet() {
        GuYiApp.ui.switchQQChat();
        GuYiApp.ui.closeSheet();
    },
    returnToEditor() {
        GuYiApp.ui.switchMode(GuYiApp.state.mode || "js");
    },
    switchModeSheet(mode) {
        GuYiApp.ui.switchMode(mode);
        GuYiApp.ui.closeSheet();
    },
    openDrawer() {
        GuYiApp.ui.haptics();
        const sidebar = document.getElementById("liquidSidebar");
        const overlay = document.getElementById("sidebarOverlay");
        if (sidebar) sidebar.classList.add("mob-open");
        if (overlay) {
            overlay.style.display = "block";
            requestAnimationFrame((() => overlay.classList.add("visible")));
        }
        document.body.style.overflow = "hidden";
    },
    openSheet() {
        GuYiApp.ui.haptics();
        if (DOM.sheetOverlay) DOM.sheetOverlay.classList.add("show");
        if (DOM.appSheet) DOM.appSheet.classList.add("show");
        document.body.style.overflow = "hidden";
        if (DOM.sheetSearchInput) DOM.sheetSearchInput.value = "";
        GuYiApp.ui.filterSheetTools();
    },
    closeSheet() {
        if (DOM.sheetOverlay) DOM.sheetOverlay.classList.remove("show");
        if (DOM.appSheet) DOM.appSheet.classList.remove("show");
        document.body.style.overflow = "";
    },
    filterSheetTools() {
        if (!DOM.sheetSearchInput) return;
        const keyword = DOM.sheetSearchInput.value.toLowerCase().trim();
        const items = document.querySelectorAll(".bottom-sheet .tool-item");
        const groups = document.querySelectorAll(".bottom-sheet .grid-title");
        items.forEach((item => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(keyword) ? "flex" : "none";
        }));
        groups.forEach((g => g.style.display = keyword ? "none" : "block"));
    },
    renderSettings(mode) {
        const container = DOM.settingsCon;
        const createToggle = (id, label, checked) => `\n                <div class="flex justify-between items-center py-1.5">\n                    <label for="${id}" class="text-[11px] font-bold text-white/80 cursor-pointer select-none">${label}</label>\n                    <input type="checkbox" id="${id}" ${checked ? "checked" : ""} class="${TOGGLE_CLASS_SM}">\n                </div>`;
        const isMember = GuYiApp.state.userInfo && (GuYiApp.state.userInfo.vip_active || GuYiApp.state.userInfo.is_admin);
        const disabledAttr = isMember ? "" : "disabled";
        const lockBadge = isMember ? `<span class="text-[9px] bg-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded font-bold border border-pink-500/30">可用</span>` : `<span class="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-bold border border-purple-500/30"><i class="ph ph-lock-key"></i> 会员专属</span>`;
        const threatHTML = `\n                <div class="mt-3 p-3 rounded-xl bg-black/20 border border-white/5 shadow-inner glass-panel glass-panel--dark">\n                    <div class="flex items-center justify-between mb-1.5">\n                        <div>\n                            <label for="optThreatReport" class="text-[11px] font-bold text-pink-400 flex items-center gap-1 cursor-pointer">\n                                <i class="ph ph-radar"></i> 开启运行时威胁感知监控\n                            </label>\n                            <span class="text-[9px] text-white/40 block mt-0.5">代码运行触发调试/劫持时，回传统传告警看板</span>\n                        </div>\n                        ${lockBadge}\n                    </div>\n                    <div class="flex justify-end mt-2">\n                        <input type="checkbox" id="optThreatReport" ${disabledAttr} class="${TOGGLE_CLASS_SM}">\n                    </div>\n                </div>`;
        if (mode === "js") {
            container.innerHTML = `\n                    <div class="mt-2 p-3 rounded-xl bg-black/20 border border-white/5 shadow-inner glass-panel glass-panel--dark">\n                        <div class="flex items-center justify-between mb-1.5">\n                            <label for="optNesting" class="text-[11px] font-bold text-pink-400 flex items-center gap-1">\n                                <i class="ph ph-layers"></i> 深度嵌套加密层数\n                            </label>\n                            <span class="text-[9px] bg-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded font-bold border border-pink-500/30">可用</span>\n                        </div>\n                        <input type="number" id="optNesting" placeholder="输入嵌套层数 (默认为 1，极限支持 50)" min="1" max="50" value="1"\n                               class="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-[10px] text-white outline-none focus:border-pink-500 font-mono transition-colors">\n                    </div>\n                    <div class="mt-3 p-3 rounded-xl bg-black/20 border border-white/5 shadow-inner glass-panel glass-panel--dark">\n                        <div class="flex items-center justify-between mb-1.5">\n                            <label class="text-[11px] font-bold text-pink-400 flex items-center gap-1">\n                                <i class="ph ph-lock-key"></i> 专属域名锁定\n                                <i class="ph ph-info text-white/30 text-xs ml-0.5" title="留空则不限制"></i>\n                            </label>\n                            <span class="text-[9px] bg-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded font-bold border border-pink-500/30">可用</span>\n                        </div>\n                        <div id="domainTagsContainer" class="w-full bg-black/30 border border-white/10 rounded-lg px-2 py-1.5 min-h-[42px] flex flex-wrap gap-1.5 items-center transition-colors focus-within:border-pink-500 cursor-text" onclick="document.getElementById('domainInput') && document.getElementById('domainInput').focus()">\n                            <input type="text" id="domainInput" placeholder="输入域名并按回车..." class="bg-transparent border-none outline-none text-[10px] text-white flex-1 min-w-[80px] font-mono p-0.5 placeholder-white/40">\n                        </div>\n                        <input type="hidden" id="optDomainLock" value="">\n                    </div>\n                    ${threatHTML}`;
        } else if (mode === "html") {
            container.innerHTML = `\n                    <div class="p-4 rounded-2xl bg-gradient-to-br from-pink-500/20 to-purple-500/10 border border-pink-500/30 text-white text-xs leading-loose font-bold shadow-[inset_0_0_20px_rgba(255,105,180,0.1)]">\n                        <div class="flex items-center gap-2 mb-1"><i class="ph ph-shield-check text-pink-400 text-lg"></i>自动高强度JS渲染转换</div>\n                        <span class="text-white/50 font-normal font-mono text-[11px]">系统将自动提取原始网页的 Title 与 Favicon 以利于 SEO。底层代码将通过强力混淆算法加密并转为 JS 渲染执行，彻底杜绝各类逆向与代码泄露。当前已默认调用最顶配的高强 JS 防护参数，拥有绝佳的防御力与兼容性。</span>\n                    </div>\n                    <div class="flex justify-between items-center glass-panel glass-panel--dark p-4 mt-2">\n                        <label for="optVM" class="text-xs font-bold cursor-pointer text-pink-400">附加 VM 运行时保护</label>\n                        <input type="checkbox" id="optVM" class="${TOGGLE_CLASS}">\n                    </div>\n                    <div class="mt-2 p-3 rounded-xl bg-black/20 border border-white/5 shadow-inner glass-panel glass-panel--dark">\n                        <div class="flex items-center justify-between mb-1.5">\n                            <label for="optNesting" class="text-[11px] font-bold text-pink-400 flex items-center gap-1">\n                                <i class="ph ph-layers"></i> 深度嵌套加密层数\n                            </label>\n                            <span class="text-[9px] bg-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded font-bold border border-pink-500/30">可用</span>\n                        </div>\n                        <input type="number" id="optNesting" placeholder="输入嵌套层数 (默认为 1，极限支持 50)" min="1" max="50" value="1"\n                               class="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-[10px] text-white outline-none focus:border-pink-500 font-mono transition-colors">\n                    </div>\n                    <div class="mt-2 p-3 rounded-xl bg-black/20 border border-white/5 shadow-inner glass-panel glass-panel--dark">\n                        <div class="flex items-center justify-between mb-1.5">\n                            <label class="text-[11px] font-bold text-pink-400 flex items-center gap-1">\n                                <i class="ph ph-lock-key"></i> 专属域名锁定\n                                <i class="ph ph-info text-white/30 text-xs ml-0.5" title="留空则不限制"></i>\n                            </label>\n                            <span class="text-[9px] bg-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded font-bold border border-pink-500/30">可用</span>\n                        </div>\n                        <div id="domainTagsContainer" class="w-full bg-black/30 border border-white/10 rounded-lg px-2 py-1.5 min-h-[42px] flex flex-wrap gap-1.5 items-center transition-colors focus-within:border-pink-500 cursor-text" onclick="document.getElementById('domainInput') && document.getElementById('domainInput').focus()">\n                            <input type="text" id="domainInput" placeholder="输入域名并按回车..." class="bg-transparent border-none outline-none text-[10px] text-white flex-1 min-w-[80px] font-mono p-0.5 placeholder-white/40">\n                        </div>\n                        <input type="hidden" id="optDomainLock" value="">\n                    </div>\n                    ${threatHTML}`;
        } else if (mode === "html2js") {
            container.innerHTML = `\n                    <div class="p-4 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/10 border border-green-500/30 text-white text-xs leading-loose font-bold shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]">\n                        <div class="flex items-center gap-2 mb-1"><i class="ph ph-file-js text-green-400 text-lg"></i>HTML 转 JS 动态生成</div>\n                        <span class="text-white/50 font-normal font-mono text-[11px]">转换后将输出一个包含引用代码的 HTML 壳文件以及包含所有原文内容的 JS 文件。JS 默认不加密，方便后续二次开发或快速调用。生成格式为 ZIP 压缩包。</span>\n                    </div>\n                    <div class="space-y-2 mt-3">\n                        <label for="h2j_jsName" class="block text-xs font-bold px-1 text-green-400">输出的 JS 文件名</label>\n                        <input type="text" id="h2j_jsName" value="app.js" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-green-500 transition-colors shadow-inner font-mono">\n                    </div>`;
        } else if (mode === "webclip") {
            container.innerHTML = `\n                    <div class="glass-panel glass-panel--dark p-4 border border-white/10 shadow-inner">\n                        <div class="text-[10px] text-pink-500 font-black mb-3 uppercase tracking-[0.2em] border-b border-white/5 pb-1 flex items-center gap-1">\n                            <i class="ph ph-apple-logo"></i> iOS 设备特性</div>\n                        <div class="space-y-1">\n                            ${createToggle("wc_fullscreen", "全屏无边框沉浸模式", true)}\n                            ${createToggle("wc_precomposed", "禁用系统默认高光蒙层", true)}\n                            ${createToggle("wc_removable", "允许用户长按桌面图标卸载", true)}\n                            ${createToggle("wc_ignore_manifest", "忽略 Manifest 作用域(防跳出)", true)}\n                            ${createToggle("wc_target_safari", "强制使用 Safari 引擎渲染", false)}\n                            ${createToggle("wc_removal_disallowed", "禁止删除此描述文件(高危慎用)", false)}\n                        </div>\n                    </div>\n                    <div class="p-4 rounded-xl bg-black/20 border border-white/5 text-xs text-white/40 leading-relaxed font-mono mt-1">\n                        * 生成的 .mobileconfig 需通过 Safari 浏览器下载并安装。</div>`;
        }
        if (mode === "js" || mode === "html") {
            GuYiApp.utils.initDomainTagInput();
        }
    },
    switchLogTab(tab) {
        GuYiApp.state.logTab = "announce";
        GuYiApp.ui.renderAnnouncements();
    },
    async renderAnnouncements() {
        if (!DOM.logContainer) return;
        const announcementUrl = null;
        DOM.logContainer.innerHTML = `<div class="text-center py-12"><div class="w-8 h-8 border-2 border-pink-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div><span class="text-xs text-white/30">正在获取云公告...</span></div>`;
        if (typeof GuYiApp.state.announcementsCache === "string") {
            GuYiApp.ui._renderCloudAnnouncement(GuYiApp.state.announcementsCache);
            return;
        }
        if (!announcementUrl) {
            const localText = "楠神工具站已上线。\nJS / HTML 混淆、HTML 转 JS、免签 WebClip、图片文字水印、QQ 强制聊天、中文域名转码、二维码生成、域名 Whois、ICP 备案查询，全部免费使用，代码处理在浏览器本地完成，不上传服务器。\n\nby 楠神 · 83955506.xyz";
            GuYiApp.state.announcementsCache = localText;
            GuYiApp.state.announcementsLoaded = true;
            GuYiApp.ui._renderCloudAnnouncement(localText);
            return;
        }
        try {
            const response = await fetch(announcementUrl, {
                cache: "no-store"
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const content = await response.text();
            GuYiApp.state.announcementsCache = content;
            GuYiApp.state.announcementsLoaded = true;
            GuYiApp.ui._renderCloudAnnouncement(content);
        } catch (error) {
            DOM.logContainer.innerHTML = `<div class="text-center py-12"><i class="ph ph-cloud-warning text-3xl text-white/20 mb-3 block"></i><div class="text-sm text-white/60 font-bold">云公告加载失败</div><div class="text-xs text-white/30 mt-2">请检查网络后重新打开公告</div><button type="button" class="mt-4 px-4 py-2 rounded-xl border border-white/15 text-xs text-white/70" onclick="GuYiApp.state.announcementsCache = null; GuYiApp.ui.renderAnnouncements()">重新加载</button></div>`;
        }
    },
    _renderCloudAnnouncement(content) {
        const safeContent = GuYiApp.utils.escapeHtml(content || "暂无公告").trim();
        DOM.logContainer.innerHTML = `<div class="space-y-3">\n                <div class="flex items-center gap-2 text-[10px] text-pink-300/80 font-bold tracking-widest"><i class="ph ph-cloud-check text-base"></i> 站点公告</div>\n                <div class="p-4 rounded-2xl bg-white/[0.035] border border-white/10">\n                    <div class="text-sm font-black text-white mb-3 flex items-center gap-2"><i class="ph ph-megaphone text-pink-400"></i> 楠神工具站公告</div>\n                    <div class="text-xs text-white/65 leading-7 whitespace-pre-wrap break-words">${safeContent}</div>\n                </div>\n                <div class="text-center text-[10px] text-white/25">by 楠神 · 83955506.xyz</div>\n            </div>`;
        const dot = document.getElementById("announceDot");
        if (dot) dot.style.display = "none";
        const badge = document.getElementById("announceCountBadge");
        if (badge) badge.classList.add("hidden");
    },
    _renderAnnouncementsList(list) {
        if (!list || list.length === 0) {
            DOM.logContainer.innerHTML = `<div class="text-center py-16"><i class="ph ph-chats-circle text-4xl text-white/10 mb-3 block"></i><div class="text-sm text-white/20 font-bold">本地运行模式</div><div class="text-xs text-white/10 mt-1">代码仅在当前浏览器中处理，不会上传到服务器</div></div>`;
            return;
        }
        const PIN_MARK = "​‌";
        list.forEach((a => {
            if (a.title.startsWith(PIN_MARK)) {
                a.is_top = 1;
                a.clean_title = a.title.substring(PIN_MARK.length);
            } else {
                a.is_top = 0;
                a.clean_title = a.title;
            }
        }));
        list.sort(((a, b) => b.is_top - a.is_top || b.id - a.id));
        const newestId = Math.max(...list.map((a => a.id)));
        localStorage.setItem("guyi_last_read_announce", newestId.toString());
        const dot = document.getElementById("announceDot");
        if (dot) dot.style.display = "none";
        const badge = document.getElementById("announceCountBadge");
        if (badge) badge.classList.add("hidden");
        DOM.logContainer.innerHTML = `<div class="space-y-5">${list.map(((a, i) => {
            const date = new Date(a.created_at);
            const timeStr = date.toLocaleDateString("zh-CN", {
                month: "short",
                day: "numeric"
            }) + " " + date.toLocaleTimeString("zh-CN", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false
            });
            const isNew = a.id === newestId;
            const authorName = a.author_name || "管理员";
            const authorAvatar = a.author_avatar || DEFAULT_AVATAR;
            return `<div class="relative">\n                    ${isNew ? '<div class="absolute -top-1 right-0 text-[9px] font-black text-pink-400 bg-pink-500/20 px-2 py-0.5 rounded-full border border-pink-500/30 animate-pulse z-10">NEW</div>' : ""}\n                    <div class="flex items-center gap-2.5 mb-2.5">\n                        <img src="${GuYiApp.utils.escapeHtml(authorAvatar)}" class="w-8 h-8 rounded-full border border-white/15 object-cover shadow-[0_0_8px_rgba(0,0,0,0.4)] flex-shrink-0">\n                        <div>\n                            <div class="flex items-center gap-1.5">\n                                <span class="text-xs font-black text-white">${GuYiApp.utils.escapeHtml(authorName)}</span>\n                                <span class="text-[9px] text-pink-400 bg-pink-500/15 px-1.5 py-0.5 rounded font-bold">站长</span>\n                            </div>\n                            <div class="text-[10px] text-white/25 font-mono">${timeStr}</div>\n                        </div>\n                    </div>\n                    <div class="ml-[42px] p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] transition-colors relative overflow-hidden">\n                        ${a.is_top == 1 ? '<div class="absolute top-0 right-0 border-t-[30px] border-t-pink-500/20 border-l-[30px] border-l-transparent"><i class="ph ph-push-pin text-[10px] text-pink-400 absolute bottom-1 right-[2px] transform translate-y-[-100%]"></i></div>' : ""}\n                        <div class="text-[13px] font-bold text-white mb-1.5 tracking-wide flex items-center gap-1.5">\n                            <span style="white-space: normal; line-height: 1.4; position:relative; z-index:1;">${GuYiApp.utils.escapeHtml(a.clean_title)}</span>\n                        </div>\n                        <div class="text-xs text-white/45 leading-relaxed whitespace-pre-wrap position:relative z-1">${GuYiApp.utils.escapeHtml(a.content)}</div>\n                    </div>\n                </div>`;
        })).join("")}</div>`;
    },
    renderLog() {
        this.switchLogTab("announce");
    },
    toggleLog() {
        GuYiApp.ui.haptics();
        const m = DOM.logModal, bg = DOM.logModalBg, c = DOM.logModalContent;
        if (m.classList.contains("hidden")) {
            m.classList.remove("hidden");
            requestAnimationFrame((() => {
                bg.classList.remove("opacity-0");
                c.classList.remove("scale-95", "opacity-0");
                c.classList.add("scale-100", "opacity-100");
            }));
            GuYiApp.state.announcementsCache = null;
            GuYiApp.ui.switchLogTab("announce");
        } else {
            bg.classList.add("opacity-0");
            c.classList.remove("scale-100", "opacity-100");
            c.classList.add("scale-95", "opacity-0");
            setTimeout((() => m.classList.add("hidden")), 300);
        }
    },
    updateStats() {
        if (GuYiApp.state.mode === "webclip") return;
        const text = GuYiApp.utils.formatBytes(new Blob([ DOM.input.value ]).size);
        DOM.sizeStatEls.forEach((el => {
            el.textContent = text;
        }));
        if (DOM.mSizeStat) DOM.mSizeStat.textContent = text;
    },
    showLoading(text = "PROCESSING", showProgress = false) {
        const loadTxt = document.getElementById("loadingText");
        if (loadTxt) loadTxt.textContent = text;
        DOM.processingLayer.classList.replace("hidden", "flex");
        const pCont = document.getElementById("progressContainer");
        const pText = document.getElementById("progressText");
        if (pCont && pText) {
            if (showProgress) {
                pCont.classList.remove("hidden");
                pText.classList.remove("hidden");
                GuYiApp.ui.updateProgress(0, text);
            } else {
                pCont.classList.add("hidden");
                pText.classList.add("hidden");
            }
        }
    },
    updateProgress(percent, text) {
        const bar = document.getElementById("progressBar");
        const txt = document.getElementById("progressText");
        const loadTxt = document.getElementById("loadingText");
        if (bar) bar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
        if (txt) txt.textContent = `${Math.floor(percent)}%`;
        if (text && loadTxt) loadTxt.textContent = text;
    },
    hideLoading() {
        DOM.processingLayer.classList.replace("flex", "hidden");
    },
    clear() {
        GuYiApp.ui.haptics();
        if (GuYiApp.state.mode === "webclip") {
            [ "wcName", "wcUrl", "wcOrg", "wcDesc" ].forEach((id => {
                document.getElementById(id).value = "";
            }));
            document.getElementById("iconPreview").classList.add("hidden");
            document.getElementById("iconPlus").classList.remove("hidden");
            GuYiApp.state.webclipIconBase64 = "";
        } else {
            DOM.input.value = "";
            GuYiApp.ui.updateStats();
            DOM.input.focus();
        }
    },
    haptics() {
        if (navigator.vibrate) navigator.vibrate(5);
    }
};
