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
        GuYiApp.ui.exitMobileHome();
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
        GuYiApp.ui.exitMobileHome();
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
        GuYiApp.ui.exitMobileHome();
        if (![ "whois", "icp", "idn", "qr", "watermark", "base64", "json", "imgzip", "emoji", "codeobf", "jsbeautify", "profit", "title", "contentcheck", "resize", "fullcut", "stack", "traffic", "titlecombo", "restock", "collage", "colorpick", "imgborder", "dedupe", "csvjson", "wordcount", "mortgage", "tax", "bmi", "toolbox" ].includes(tool)) return;
        GuYiApp.ui.exitMobileHome();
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
            watermark: "Watermark", base64: "Base64", json: "Json", imgzip: "Imgzip", emoji: "Emoji", codeobf: "Codeobf", jsbeautify: "Jsbeautify", profit: "Profit", title: "Title", contentcheck: "Contentcheck", resize: "Resize",
            fullcut: "Fullcut", stack: "Stack", traffic: "Traffic", titlecombo: "Titlecombo", restock: "Restock",
            collage: "Collage", colorpick: "Colorpick", imgborder: "Imgborder", dedupe: "Dedupe", csvjson: "Csvjson",
            wordcount: "Wordcount", mortgage: "Mortgage", tax: "Tax", bmi: "Bmi", toolbox: "Toolbox"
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
        GuYiApp.ui.exitMobileHome();
        GuYiApp.ui.switchQQChat();
        GuYiApp.ui.closeSheet();
    },
    returnToEditor() {
        GuYiApp.ui.showMobileHome();
    },
    switchModeSheet(mode) {
        GuYiApp.ui.exitMobileHome();
        GuYiApp.ui.switchMode(mode);
        GuYiApp.ui.closeSheet();
    },
    isMobileView() {
        return window.matchMedia("(max-width: 767px)").matches;
    },
    initMobileHome() {
        if (document.getElementById("mobileHomePage")) return;
        const groups = [
            { title: "电商运营", tools: [
                { action: "ui:switchUtilityTool:profit", icon: "ph-calculator", color: "#fcd34d", name: "电商利润/ROI 计算器", desc: "利润、利润率、保本ROI" },
                { action: "ui:switchUtilityTool:title", icon: "ph-text-aa", color: "#fda4af", name: "标题字数+违禁词检测", desc: "淘宝口径字数与违禁词" },
                { action: "ui:switchUtilityTool:contentcheck", icon: "ph-shield-warning", color: "#fda4af", name: "内容违禁词检测", desc: "全文六类违禁词标红" },
                { action: "ui:switchUtilityTool:titlecombo", icon: "ph-text-aa", color: "#c4b5fd", name: "关键词标题组合器", desc: "拼标题标字数查违禁" },
                { action: "ui:switchUtilityTool:fullcut", icon: "ph-shopping-cart", color: "#fcd34d", name: "跨店满减凑单", desc: "凑满差额与折扣率" },
                { action: "ui:switchUtilityTool:stack", icon: "ph-tag", color: "#f9a8d4", name: "到手价/优惠叠加", desc: "券+金币+红包叠加" },
                { action: "ui:switchUtilityTool:traffic", icon: "ph-chart-line", color: "#67e8f9", name: "流量目标反推", desc: "访客点击与推广预算" },
                { action: "ui:switchUtilityTool:restock", icon: "ph-package", color: "#86efac", name: "库存补货测算", desc: "补货点与建议量" },
                { action: "ui:switchUtilityTool:resize", icon: "ph-crop", color: "#86efac", name: "主图批量改尺寸", desc: "800/1600 居中裁剪" }
            ] },
            { title: "图片处理", tools: [
                { action: "ui:switchUtilityTool:imgzip", icon: "ph-image", color: "#86efac", name: "图片压缩转换", desc: "压缩转 JPG/PNG/WebP" },
                { action: "ui:switchUtilityTool:watermark", icon: "ph-stamp", color: "#f9a8d4", name: "图片文字水印", desc: "批量平铺水印" },
                { action: "ui:switchUtilityTool:collage", icon: "ph-squares-four", color: "#93c5fd", name: "拼图/九宫格切图", desc: "多图拼一张或切九宫格" },
                { action: "ui:switchUtilityTool:colorpick", icon: "ph-eyedropper", color: "#fde68a", name: "图片取色+主色", desc: "点击取色提取主色" },
                { action: "ui:switchUtilityTool:imgborder", icon: "ph-frame-corners", color: "#c4b5fd", name: "边框/圆角/阴影", desc: "主图美化导出" },
                { action: "ui:switchUtilityTool:qr", icon: "ph-qr-code", color: "#fcd34d", name: "二维码生成", desc: "文本链接生成二维码" },
                { action: "ui:switchUtilityTool:emoji", icon: "ph-smiley", color: "#fde68a", name: "Emoji 大全", desc: "点击复制表情" }
            ] },
            { title: "文本与数据", tools: [
                { action: "ui:switchUtilityTool:base64", icon: "ph-code", color: "#93c5fd", name: "Base64 编解码", desc: "文本 Base64 互转" },
                { action: "ui:switchUtilityTool:json", icon: "ph-brackets-curly", color: "#fda4af", name: "JSON 工具", desc: "格式化校验压缩" },
                { action: "ui:switchUtilityTool:dedupe", icon: "ph-list-bullets", color: "#67e8f9", name: "文本去重/排序/替换", desc: "关键词表清洗" },
                { action: "ui:switchUtilityTool:csvjson", icon: "ph-table", color: "#86efac", name: "CSV ↔ JSON", desc: "表格数据互转" },
                { action: "ui:switchUtilityTool:wordcount", icon: "ph-text-t", color: "#f9a8d4", name: "字数统计+阅读时长", desc: "写稿自查" },
                { action: "ui:switchUtilityTool:toolbox", icon: "ph-wrench", color: "#d1d5db", name: "时间戳+密码+颜色", desc: "三合一小工具" }
            ] },
            { title: "代码处理", tools: [
                { action: "ui:switchModeSheet:js", icon: "ph-file-js", color: "#facc15", name: "JS 混淆", desc: "本地混淆加密" },
                { action: "ui:switchModeSheet:html", icon: "ph-file-html", color: "#fb923c", name: "HTML 混淆", desc: "整页加密防扒" },
                { action: "ui:switchModeSheet:html2js", icon: "ph-file-js", color: "#4ade80", name: "HTML 转 JS", desc: "生成 ZIP 包" },
                { action: "ui:switchModeSheet:webclip", icon: "ph-apple-logo", color: "#ffffff", name: "免签 WebClip", desc: "iOS 桌面图标" },
                { action: "ui:switchUtilityTool:codeobf", icon: "ph-file-code", color: "#c4b5fd", name: "Python/Shell/PHP 混淆", desc: "代码封装混淆" },
                { action: "ui:switchUtilityTool:jsbeautify", icon: "ph-magic-wand", color: "#67e8f9", name: "JS 美化反混淆", desc: "压缩代码展开" }
            ] },
            { title: "查询与生活", tools: [
                { action: "ui:switchQQChatSheet", icon: "ph-chat-circle-dots", color: "#7dd3fc", name: "QQ 强制聊天搜索", desc: "输入 QQ 号发起聊天" },
                { action: "ui:switchUtilityTool:whois", icon: "ph-globe-hemisphere-west", color: "#67e8f9", name: "域名 Whois 查询", desc: "注册商到期状态" },
                { action: "ui:switchUtilityTool:icp", icon: "ph-certificate", color: "#6ee7b7", name: "ICP 备案查询", desc: "备案号与主体" },
                { action: "ui:switchUtilityTool:idn", icon: "ph-translate", color: "#c4b5fd", name: "中文域名转码", desc: "Punycode 互转" },
                { action: "ui:switchUtilityTool:mortgage", icon: "ph-house", color: "#86efac", name: "房贷计算", desc: "月供与总利息" },
                { action: "ui:switchUtilityTool:tax", icon: "ph-receipt", color: "#fda4af", name: "个税计算", desc: "应纳税额与到手" },
                { action: "ui:switchUtilityTool:bmi", icon: "ph-heart", color: "#f9a8d4", name: "BMI+日期差/倒计时", desc: "健康与日期" }
            ] }
        ];
        const groupHtml = groups.map(group => `
            <section class="mobile-home-card">
                <div class="mobile-home-group-title">${group.title}<span class="mobile-home-count">${group.tools.length}</span></div>
                <div class="mobile-home-grid">
                ${group.tools.map(tool => `
                <button type="button" class="mobile-home-tile" data-action="${tool.action}" title="${tool.desc}">
                    <span class="mobile-home-tool-icon" style="color:${tool.color}"><i class="ph ${tool.icon}"></i></span>
                    <span class="mobile-home-tile-name">${tool.name}</span>
                </button>`).join("")}
                </div>
            </section>`).join("");
        const style = document.createElement("style");
        style.textContent = `
            #mobileHomePage { display: none; }
            #mobileHomeBtn { display: none; }
            @media (max-width: 767px) {
                #mobileHomeBtn { display: flex; }
                body.mobile-home-open #mobileTopBar,
                body.mobile-home-open #workspaceBody,
                body.mobile-home-open #qqChatPage,
                body.mobile-home-open #utilityToolsPage,
                body.mobile-home-open #floatingNav { display: none !important; }
                body.mobile-home-open #mobileHomePage {
                    display: flex; flex-direction: column; position: fixed; inset: 0; z-index: 60;
                    overflow-y: auto; -webkit-overflow-scrolling: touch;
                    padding: calc(env(safe-area-inset-top, 0px) + 20px) 16px calc(env(safe-area-inset-bottom, 0px) + 32px);
                }
                .mobile-home-header { display: flex; align-items: center; gap: 12px; padding: 4px 4px 18px; }
                .mobile-home-header img { width: 48px; height: 48px; border-radius: 14px; }
                .mobile-home-title { font-size: 21px; font-weight: 900; color: #fff; letter-spacing: 0.5px; }
                .mobile-home-subtitle { font-size: 12px; color: rgba(255,255,255,0.45); margin-top: 2px; }
                .mobile-home-announce {
                    margin-left: auto; width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
                    display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.75);
                    background: rgba(255,255,255,0.05); border: 0.5px solid rgba(255,255,255,0.14); font-size: 17px;
                }
                .mobile-home-group-title {
                    font-size: 12px; font-weight: 800; color: rgba(255,255,255,0.55);
                    letter-spacing: 1px; margin: 18px 4px 10px;
                }
                .mobile-home-tool {
                    display: flex; align-items: center; gap: 14px; width: 100%; text-align: left;
                    padding: 14px 16px; margin-bottom: 10px; border-radius: 20px; cursor: pointer;
                    background: rgba(255,255,255,0.04); border: 0.5px solid rgba(255,255,255,0.1);
                    box-shadow: inset 0 1px 0 rgba(255,255,255,0.06); transition: transform 0.15s ease, background 0.15s ease;
                }
                .mobile-home-tool:active { transform: scale(0.98); background: rgba(255,255,255,0.08); }
                .mobile-home-tool-icon {
                    width: 46px; height: 46px; border-radius: 15px; flex-shrink: 0; font-size: 24px;
                    display: flex; align-items: center; justify-content: center;
                    background: rgba(255,255,255,0.05); border: 0.5px solid rgba(255,255,255,0.12);
                }
                .mobile-home-tool-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
                .mobile-home-tool-name { font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.94); }
                .mobile-home-tool-desc { font-size: 12px; color: rgba(255,255,255,0.42); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .mobile-home-tool-arrow { color: rgba(255,255,255,0.3); font-size: 15px; flex-shrink: 0; }

                .mobile-home-card { margin: 0 0 16px; padding: 16px 14px 14px; border-radius: 24px;
                    background: rgba(255,255,255,0.07); border: 0.5px solid rgba(255,255,255,0.14);
                    box-shadow: inset 0 1px 0 rgba(255,255,255,0.1), 0 12px 32px -12px rgba(0,0,0,0.35);
                    backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
                .mobile-home-card .mobile-home-group-title { margin: 0 2px 12px; font-size: 14px; color: rgba(255,255,255,0.9); display:flex; align-items:center; gap:8px; }
                .mobile-home-count { font-size: 11px; font-weight: 700; color: #7dd3fc; background: rgba(125,211,252,0.14); padding: 1px 8px; border-radius: 999px; letter-spacing: 0; }
                .mobile-home-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
                .mobile-home-tile { display: flex; flex-direction: column; align-items: center; gap: 8px;
                    padding: 14px 6px 12px; border-radius: 16px; cursor: pointer; text-align: center;
                    background: rgba(255,255,255,0.06); border: 0.5px solid rgba(255,255,255,0.09);
                    transition: transform 0.15s ease, background 0.15s ease; }
                .mobile-home-tile:active { transform: scale(0.96); background: rgba(255,255,255,0.14); }
                .mobile-home-tile .mobile-home-tool-icon { width: 40px; height: 40px; font-size: 22px; border-radius: 13px; background: rgba(255,255,255,0.08); }
                .mobile-home-tile-name { font-size: 12px; font-weight: 600; line-height: 1.35; color: rgba(255,255,255,0.92);
                    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
                .mobile-home-footer { text-align: center; font-size: 11px; color: rgba(255,255,255,0.3); padding: 22px 0 4px; }
                .mobile-home-footer a { color: inherit; text-decoration: none; }
            }
            @media (min-width: 768px) {
                body.mobile-home-open #mobileTopBar,
                body.mobile-home-open #workspaceBody,
                body.mobile-home-open #qqChatPage,
                body.mobile-home-open #utilityToolsPage,
                body.mobile-home-open #floatingNav,
                body.mobile-home-open #liquidSidebar { display: none !important; }
                body.mobile-home-open #mobileHomePage {
                    display: flex; flex-direction: column; align-items: center; position: fixed; inset: 0; z-index: 60;
                    overflow-y: auto; padding: 44px 24px 48px;
                }
                .mobile-home-header, .mobile-home-card, .mobile-home-footer { width: min(1120px, 100%); }
                .mobile-home-header { display: flex; align-items: center; gap: 14px; padding: 0 4px 24px; }
                .mobile-home-header img { width: 54px; height: 54px; border-radius: 16px; }
                .mobile-home-title { font-size: 26px; font-weight: 900; color: #fff; letter-spacing: 0.5px; }
                .mobile-home-subtitle { font-size: 13px; color: rgba(255,255,255,0.5); margin-top: 3px; }
                .mobile-home-announce { margin-left: auto; width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0;
                    display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.8);
                    background: rgba(255,255,255,0.07); border: 0.5px solid rgba(255,255,255,0.16); font-size: 18px; cursor: pointer; }
                .mobile-home-card { margin: 0 0 18px; padding: 20px 20px 18px; border-radius: 26px;
                    background: rgba(255,255,255,0.07); border: 0.5px solid rgba(255,255,255,0.14);
                    box-shadow: inset 0 1px 0 rgba(255,255,255,0.1), 0 16px 40px -16px rgba(0,0,0,0.4);
                    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
                .mobile-home-card .mobile-home-group-title { margin: 0 2px 14px; font-size: 15px; font-weight: 800; color: rgba(255,255,255,0.92); display: flex; align-items: center; gap: 8px; letter-spacing: 1px; }
                .mobile-home-count { font-size: 11px; font-weight: 700; color: #7dd3fc; background: rgba(125,211,252,0.14); padding: 1px 8px; border-radius: 999px; }
                .mobile-home-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(158px, 1fr)); gap: 12px; }
                .mobile-home-tile { display: flex; flex-direction: column; align-items: center; gap: 9px;
                    padding: 18px 8px 15px; border-radius: 18px; cursor: pointer; text-align: center;
                    background: rgba(255,255,255,0.06); border: 0.5px solid rgba(255,255,255,0.09);
                    transition: transform 0.16s ease, background 0.16s ease; }
                .mobile-home-tile:hover { transform: translateY(-2px); background: rgba(255,255,255,0.13); }
                .mobile-home-tile:active { transform: scale(0.97); }
                .mobile-home-tool-icon { width: 44px; height: 44px; border-radius: 14px; flex-shrink: 0; font-size: 24px;
                    display: flex; align-items: center; justify-content: center;
                    background: rgba(255,255,255,0.08); border: 0.5px solid rgba(255,255,255,0.12); }
                .mobile-home-tile-name { font-size: 13px; font-weight: 600; line-height: 1.35; color: rgba(255,255,255,0.94); }
                .mobile-home-footer { text-align: center; font-size: 12px; color: rgba(255,255,255,0.35); padding: 10px 0 4px; }
                .mobile-home-footer a { color: inherit; text-decoration: none; }
            }
`;
        document.head.appendChild(style);
        const page = document.createElement("section");
        page.id = "mobileHomePage";
        page.setAttribute("aria-label", "全部工具");
        page.innerHTML = `
            <div class="mobile-home-header">
                <img src="logo.png" alt="楠神工具站">
                <div>
                    <div class="mobile-home-title">楠神工具站</div>
                    <div class="mobile-home-subtitle">全部工具 · 本地运行 · 免登录</div>
                </div>
                <button type="button" class="mobile-home-announce" data-action="ui:toggleLog" title="系统公告">
                    <i class="ph ph-megaphone"></i>
                </button>
            </div>
            ${groupHtml}
            <div class="mobile-home-footer">by <a href="https://83955506.xyz" target="_blank" rel="noopener">楠神</a> · 83955506.xyz</div>`;
        const workspace = document.getElementById("mainWorkspace");
        if (workspace) workspace.prepend(page); else document.body.appendChild(page);
        const topBar = document.getElementById("mobileTopBar");
        if (topBar) {
            const homeBtn = document.createElement("button");
            homeBtn.type = "button";
            homeBtn.id = "mobileHomeBtn";
            homeBtn.className = "editor-action-btn";
            homeBtn.title = "全部工具";
            homeBtn.dataset.action = "ui:showMobileHome";
            homeBtn.style.cssText = "padding: 8px 10px; margin-right: 10px; align-items: center; justify-content: center;";
            homeBtn.innerHTML = '<i class="ph ph-squares-four text-[15px]"></i>';
            topBar.prepend(homeBtn);
        }
        const sheetBtn = document.querySelector("#floatingNav .nav-item");
        if (sheetBtn) {
            sheetBtn.dataset.action = "ui:showMobileHome";
            sheetBtn.title = "全部工具";
        }

    },
    showMobileHome() {
        GuYiApp.ui.haptics();
        GuYiApp.ui.closeSheet();
        document.body.classList.add("mobile-home-open");
        const page = document.getElementById("mobileHomePage");
        if (page) page.scrollTop = 0;
    },
    exitMobileHome() {
        document.body.classList.remove("mobile-home-open");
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
