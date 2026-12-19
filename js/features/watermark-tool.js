(function () {
    "use strict";

    const DEFAULT_CONFIG = {
        text: "楠神工具站",
        fontFamily: "Arial",
        color: "#FFFFFF",
        opacity: 28,
        size: 64,
        rotation: -25,
        density: 6,
        stagger: true,
        autosave: true
    };
    const COLORS = ["#FFFFFF", "#000000", "#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#00C7BE", "#007AFF", "#5856D6", "#AF52DE", "#FF2D55", "#6B7280"];
    const FONTS = ["Arial", "Helvetica", "Segoe UI", "Verdana", "Tahoma", "Georgia", "Times New Roman", "Courier New", "Microsoft YaHei", "PingFang SC", "SimHei", "KaiTi"];
    const CONFIG_KEY = "fullscreen-watermark-config";
    let memoryConfig = null;
    const state = {
        config: loadConfig(),
        items: [],
        currentIndex: -1,
        rendering: false,
        previewSequence: 0,
        globalEventsBound: false
    };

    const tool = {
        render(page, meta) {
            if (!page) return;
            page.innerHTML = `<div class="ut-shell ut-wm-shell">
                <header class="ut-heading">
                    <div class="ut-heading-main"><div class="ut-heading-icon"><i class="ph ${meta.icon}"></i></div><div><div class="ut-kicker">${meta.tag}</div><h1>${meta.title}</h1><p>${meta.subtitle}</p></div></div>
                    <button type="button" class="ut-back" data-action="ui:returnToEditor"><i class="ph ph-arrow-left"></i>返回工作台</button>
                </header>
                <div class="ut-wm-layout">
                    <aside class="ut-card ut-wm-controls">
                        <div class="ut-wm-section-title">图片</div>
                        <div class="ut-wm-drop" id="wmDropzone" role="button" tabindex="0">
                            <i class="ph ph-image"></i><strong>拖入图片，或点击选择</strong>
                            <span>支持 JPG、PNG、WebP 等浏览器可读取的图片；可多选</span>
                            <button type="button" class="ut-primary" data-action="watermarkTool:pickFiles"><i class="ph ph-upload-simple"></i>选择图片</button>
                        </div>
                        <p class="ut-hint">图片只在当前浏览器处理，不会上传。导出保留原图像素尺寸。</p>

                        <div class="ut-wm-section-title">水印内容</div>
                        <label class="ut-label" for="wmText">水印文字</label>
                        <input id="wmText" class="ut-input" type="text" maxlength="80" placeholder="输入水印文字">
                        <label class="ut-label ut-wm-spaced" for="wmFont">字体</label>
                        <select id="wmFont" class="ut-input">${FONTS.map(font => `<option value="${font}">${font}</option>`).join("")}</select>

                        <div class="ut-wm-section-title">样式</div>
                        <div class="ut-wm-label-row"><label class="ut-label" for="wmColorText">颜色</label><span id="wmColorValue" class="ut-wm-value">#FFFFFF</span></div>
                        <div class="ut-wm-swatches" id="wmSwatches"></div>
                        <div class="ut-wm-color-row"><input id="wmColorText" class="ut-input ut-mono" type="text" maxlength="7" value="#FFFFFF" aria-label="水印颜色十六进制值"><input id="wmColor" class="ut-color" type="color" value="#FFFFFF" aria-label="选择水印颜色"></div>
                        <div class="ut-wm-range"><label for="wmOpacity">透明度 <span id="wmOpacityValue">28%</span></label><input id="wmOpacity" type="range" min="1" max="100" value="28"></div>
                        <div class="ut-wm-range"><label for="wmSize">字号 <span id="wmSizeValue">64 px</span></label><input id="wmSize" type="range" min="12" max="220" value="64"></div>
                        <div class="ut-wm-range"><label for="wmRotation">旋转 <span id="wmRotationValue">-25°</span></label><input id="wmRotation" type="range" min="-90" max="90" value="-25"></div>
                        <div class="ut-wm-range"><label for="wmDensity">密度 <span id="wmDensityValue">6 × 6</span></label><input id="wmDensity" type="range" min="1" max="12" value="6"><small>数值越大，水印间距越小；预览会实时更新。</small></div>
                        <label class="ut-wm-check"><input id="wmStagger" type="checkbox"><span><b>斜向错位排列</b><small>奇偶行交错，让水印分布更均匀。</small></span></label>
                        <label class="ut-wm-check"><input id="wmAutosave" type="checkbox"><span><b>自动保存配置</b><small>在此浏览器中记住上次的水印设置。</small></span></label>

                        <div class="ut-wm-section-title">配置</div>
                        <div class="ut-form-actions ut-wm-config-actions">
                            <button type="button" class="ut-secondary" data-action="watermarkTool:importConfig"><i class="ph ph-upload-simple"></i>导入</button>
                            <button type="button" class="ut-secondary" data-action="watermarkTool:exportConfig"><i class="ph ph-download-simple"></i>导出</button>
                            <button type="button" class="ut-secondary" data-action="watermarkTool:resetConfig"><i class="ph ph-arrow-counter-clockwise"></i>重置</button>
                        </div>
                    </aside>

                    <section class="ut-card ut-wm-preview-card">
                            <div class="ut-wm-panel-head"><div><h2>预览</h2><p id="wmPreviewMeta">尚未添加图片</p></div><div class="ut-wm-stats"><span id="wmQueueCount">0 张</span><span id="wmCurrentIndex">当前 0 / 0</span></div></div>
                            <div class="ut-wm-preview" id="wmPreviewWrap"><div class="ut-wm-empty" id="wmEmpty"><span>还没有图片。选择图片、拖入图片，或直接粘贴剪贴板中的图片。</span><button type="button" class="ut-primary" data-action="watermarkTool:pickFiles"><i class="ph ph-upload-simple"></i>选择图片</button></div><canvas id="wmPreviewCanvas" class="hidden"></canvas></div>
                            <div class="ut-form-actions ut-wm-export-actions">
                                <button type="button" class="ut-secondary" data-action="watermarkTool:refreshPreview"><i class="ph ph-arrows-clockwise"></i>重新预览</button>
                                <button type="button" class="ut-secondary" data-action="watermarkTool:exportCurrent"><i class="ph ph-download-simple"></i>导出当前</button>
                                <button type="button" class="ut-primary" data-action="watermarkTool:exportAll"><i class="ph ph-stack"></i>批量导出</button>
                                <button type="button" class="ut-secondary" data-action="watermarkTool:removeCurrent"><i class="ph ph-trash"></i>移除当前</button>
                            </div>
                            <p class="ut-hint">批量导出会逐张下载图片；如果浏览器询问是否允许多个下载，请选择允许。</p>
                            <div id="wmStatus" class="ut-results" aria-live="polite"></div>
                    </section>
                    <section class="ut-card ut-wm-queue-card">
                            <div class="ut-wm-panel-head"><div><h2>图片队列</h2><p>点选图片可切换预览</p></div><div class="ut-wm-stats"><span id="wmDoneCount">完成 0</span><span id="wmReadyCount">待处理 0</span></div></div>
                            <div class="ut-wm-table-wrap"><table class="ut-wm-table"><thead><tr><th>#</th><th>图片</th><th>尺寸</th><th>状态</th><th></th></tr></thead><tbody id="wmQueueBody"></tbody></table><div id="wmQueueEmpty" class="ut-wm-queue-empty">队列还是空的</div></div>
                            <div class="ut-form-actions"><button type="button" class="ut-secondary" data-action="watermarkTool:clearQueue"><i class="ph ph-trash"></i>清空队列</button></div>
                    </section>
                </div>
                <input id="wmFileInput" type="file" accept="image/*" multiple hidden>
                <input id="wmConfigFile" type="file" accept="application/json,.json" hidden>
            </div>`;
            syncControls();
            buildSwatches();
            bindControls();
            bindGlobalEvents();
            updateQueue();
            renderPreview();
        },
        pickFiles() {
            document.getElementById("wmFileInput")?.click();
        },
        addFiles(files) {
            addFiles(files);
        },
        clearQueue() {
            state.items.forEach(item => URL.revokeObjectURL(item.url));
            state.items = [];
            state.currentIndex = -1;
            updateQueue();
            renderPreview();
        },
        selectItem(index) {
            const target = Number(index);
            if (!Number.isInteger(target) || target < 0 || target >= state.items.length) return;
            state.currentIndex = target;
            updateQueue();
            renderPreview();
        },
        removeItem(index) {
            const target = Number(index);
            if (!Number.isInteger(target) || target < 0 || target >= state.items.length) return;
            URL.revokeObjectURL(state.items[target].url);
            state.items.splice(target, 1);
            if (!state.items.length) state.currentIndex = -1;
            else if (state.currentIndex > target) state.currentIndex -= 1;
            else if (state.currentIndex === target) state.currentIndex = Math.min(target, state.items.length - 1);
            updateQueue();
            renderPreview();
        },
        removeCurrent() {
            if (state.currentIndex < 0) return toast("还没有选中的图片");
            this.removeItem(state.currentIndex);
        },
        refreshPreview() {
            renderPreview();
        },
        async exportCurrent() {
            const item = state.items[state.currentIndex];
            if (!item) return toast("请先添加图片");
            await exportItem(item);
        },
        async exportAll() {
            if (!state.items.length) return toast("请先添加图片");
            if (state.rendering) return;
            state.rendering = true;
            document.querySelectorAll('[data-action="watermarkTool:exportAll"]').forEach(button => { button.disabled = true; });
            try {
                for (const item of state.items) {
                    await exportItem(item);
                    await delay(120);
                }
            } finally {
                state.rendering = false;
                document.querySelectorAll('[data-action="watermarkTool:exportAll"]').forEach(button => { button.disabled = false; });
                updateQueue();
            }
        },
        exportConfig() {
            const payload = { app: "FullscreenWatermarkTool", version: 1, exportedAt: new Date().toISOString(), config: state.config };
            downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), "watermark-config.json");
            toast("水印配置已导出");
        },
        importConfig() {
            document.getElementById("wmConfigFile")?.click();
        },
        resetConfig() {
            state.config = { ...DEFAULT_CONFIG };
            syncControls();
            saveConfig();
            renderPreview();
            toast("已恢复默认水印配置");
        }
    };

    function loadConfig() {
        let raw = memoryConfig;
        try {
            raw = window.localStorage?.getItem(CONFIG_KEY) || raw;
        } catch (_) {}
        if (!raw) return { ...DEFAULT_CONFIG };
        try { return sanitizeConfig({ ...DEFAULT_CONFIG, ...JSON.parse(raw) }); }
        catch (_) { return { ...DEFAULT_CONFIG }; }
    }

    function sanitizeConfig(candidate) {
        const config = { ...DEFAULT_CONFIG, ...(candidate || {}) };
        config.text = String(config.text ?? DEFAULT_CONFIG.text).slice(0, 80);
        config.fontFamily = FONTS.includes(config.fontFamily) ? config.fontFamily : DEFAULT_CONFIG.fontFamily;
        config.color = normalizeHex(config.color) || DEFAULT_CONFIG.color;
        config.opacity = clamp(Number(config.opacity), 1, 100);
        config.size = clamp(Number(config.size), 12, 220);
        config.rotation = clamp(Number(config.rotation), -90, 90);
        config.density = clamp(Math.round(Number(config.density)), 1, 12);
        config.stagger = Boolean(config.stagger);
        config.autosave = Boolean(config.autosave);
        return config;
    }

    function saveConfig() {
        if (!state.config.autosave) return;
        const serialized = JSON.stringify(state.config);
        try {
            if (window.localStorage) window.localStorage.setItem(CONFIG_KEY, serialized);
            else memoryConfig = serialized;
        } catch (_) { memoryConfig = serialized; }
    }

    function syncControls() {
        const value = state.config;
        const setValue = (id, next) => { const field = document.getElementById(id); if (field) field.value = next; };
        const setChecked = (id, next) => { const field = document.getElementById(id); if (field) field.checked = next; };
        setValue("wmText", value.text);
        setValue("wmFont", value.fontFamily);
        setValue("wmColorText", value.color);
        setValue("wmColor", value.color);
        setValue("wmOpacity", value.opacity);
        setValue("wmSize", value.size);
        setValue("wmRotation", value.rotation);
        setValue("wmDensity", value.density);
        setChecked("wmStagger", value.stagger);
        setChecked("wmAutosave", value.autosave);
        updateLabels();
    }

    function updateLabels() {
        const config = state.config;
        const setText = (id, text) => { const element = document.getElementById(id); if (element) element.textContent = text; };
        setText("wmColorValue", config.color.toUpperCase());
        setText("wmOpacityValue", config.opacity + "%");
        setText("wmSizeValue", config.size + " px");
        setText("wmRotationValue", config.rotation + "°");
        setText("wmDensityValue", config.density + " × " + config.density);
        document.querySelectorAll(".ut-wm-swatch").forEach(button => button.classList.toggle("active", button.dataset.color === config.color));
    }

    function buildSwatches() {
        const container = document.getElementById("wmSwatches");
        if (!container) return;
        container.innerHTML = COLORS.map(color => `<button class="ut-wm-swatch" type="button" title="${color}" aria-label="水印颜色 ${color}" data-color="${color}" style="background:${color}"></button>`).join("");
        container.querySelectorAll(".ut-wm-swatch").forEach(button => button.addEventListener("click", () => setColor(button.dataset.color)));
        updateLabels();
    }

    function bindControls() {
        const configMap = [
            ["wmText", "text"], ["wmFont", "fontFamily"], ["wmOpacity", "opacity"],
            ["wmSize", "size"], ["wmRotation", "rotation"], ["wmDensity", "density"],
            ["wmStagger", "stagger"], ["wmAutosave", "autosave"]
        ];
        configMap.forEach(([id, key]) => {
            const field = document.getElementById(id);
            if (!field) return;
            const updateConfig = () => {
                state.config[key] = field.type === "checkbox" ? field.checked : field.type === "range" ? Number(field.value) : field.value;
                state.config = sanitizeConfig(state.config);
                updateLabels();
                saveConfig();
                renderPreview();
            };
            field.addEventListener("input", updateConfig);
            if (field.type === "range") field.addEventListener("change", updateConfig);
        });
        document.getElementById("wmColor")?.addEventListener("input", event => setColor(event.currentTarget.value));
        document.getElementById("wmColorText")?.addEventListener("change", event => {
            const color = normalizeHex(event.currentTarget.value);
            if (color) setColor(color);
            else event.currentTarget.value = state.config.color;
        });
        document.getElementById("wmFileInput")?.addEventListener("change", event => {
            addFiles(Array.from(event.target.files || []));
            event.target.value = "";
        });
        document.getElementById("wmConfigFile")?.addEventListener("change", importConfigFile);
        const dropzone = document.getElementById("wmDropzone");
        if (dropzone) {
            ["dragenter", "dragover"].forEach(name => dropzone.addEventListener(name, event => {
                event.preventDefault();
                event.stopPropagation();
                dropzone.classList.add("drag");
            }));
            ["dragleave", "drop"].forEach(name => dropzone.addEventListener(name, event => {
                event.preventDefault();
                event.stopPropagation();
                dropzone.classList.remove("drag");
                if (name === "drop") addFiles(Array.from(event.dataTransfer?.files || []));
            }));
            dropzone.addEventListener("click", event => {
                if (!event.target.closest("button, input")) tool.pickFiles();
            });
            dropzone.addEventListener("keydown", event => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    tool.pickFiles();
                }
            });
        }
    }

    function bindGlobalEvents() {
        if (state.globalEventsBound) return;
        state.globalEventsBound = true;
        document.addEventListener("paste", event => {
            if (GuYiApp.state.activeUtilityTool !== "watermark") return;
            const items = Array.from(event.clipboardData?.items || []);
            const files = items.filter(item => item.kind === "file" && item.type.startsWith("image/"))
                .map(item => item.getAsFile()).filter(Boolean);
            if (files.length) {
                event.preventDefault();
                addFiles(files);
            }
        });
        document.addEventListener("keydown", event => {
            if (GuYiApp.state.activeUtilityTool !== "watermark" || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "s") return;
            event.preventDefault();
            tool.exportCurrent();
        });
        window.addEventListener("beforeunload", () => state.items.forEach(item => URL.revokeObjectURL(item.url)));
    }

    function setColor(color) {
        const normalized = normalizeHex(color);
        if (!normalized) return;
        state.config.color = normalized;
        const text = document.getElementById("wmColorText");
        const picker = document.getElementById("wmColor");
        if (text) text.value = normalized;
        if (picker) picker.value = normalized;
        updateLabels();
        saveConfig();
        renderPreview();
    }

    function normalizeHex(value) {
        const match = String(value || "").trim().match(/^#?([0-9a-fA-F]{6})$/);
        return match ? "#" + match[1].toUpperCase() : null;
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
    }

    async function addFiles(files) {
        const images = files.filter(file => file && file.type.startsWith("image/"));
        if (!images.length) {
            if (files.length) toast("请选择图片文件");
            return;
        }
        for (const file of images) {
            const item = {
                id: window.crypto?.randomUUID ? window.crypto.randomUUID() : String(Date.now() + Math.random()),
                file,
                name: file.name,
                size: file.size,
                status: "ready",
                url: URL.createObjectURL(file),
                width: 0,
                height: 0
            };
            state.items.push(item);
            await loadItemDimensions(item);
        }
        if (state.currentIndex < 0 && state.items.length) state.currentIndex = 0;
        updateQueue();
        renderPreview();
        toast("已添加 " + images.length + " 张图片");
    }

    function loadItemDimensions(item) {
        return new Promise(resolve => {
            const image = new Image();
            image.onload = () => { item.width = image.naturalWidth; item.height = image.naturalHeight; resolve(); };
            image.onerror = () => { item.status = "error"; resolve(); };
            image.src = item.url;
        });
    }

    function updateQueue() {
        const body = document.getElementById("wmQueueBody");
        if (!body) return;
        const count = state.items.length;
        const done = state.items.filter(item => item.status === "done").length;
        const ready = state.items.filter(item => item.status === "ready" || item.status === "busy").length;
        setText("wmQueueCount", count + " 张");
        setText("wmCurrentIndex", "当前 " + (state.currentIndex >= 0 ? state.currentIndex + 1 : 0) + " / " + count);
        setText("wmDoneCount", "完成 " + done);
        setText("wmReadyCount", "待处理 " + ready);
        const empty = document.getElementById("wmQueueEmpty");
        if (empty) empty.classList.toggle("hidden", count > 0);
        body.innerHTML = state.items.map((item, index) => {
            const status = item.status === "done" ? "已完成" : item.status === "error" ? "读取失败" : item.status === "busy" ? "处理中…" : "待处理";
            return `<tr class="${index === state.currentIndex ? "active" : ""}" data-action="watermarkTool:selectItem:${index}">
                <td>${index + 1}</td><td><div class="ut-wm-file"><img src="${item.url}" alt=""><span title="${escapeHTML(item.name)}">${escapeHTML(item.name)}<small>${formatBytes(item.size)}</small></span></div></td>
                <td>${item.width && item.height ? item.width + " × " + item.height : "读取中"}</td><td><span class="ut-wm-status ${item.status}">${status}</span></td>
                <td><button type="button" class="ut-wm-remove" data-action="watermarkTool:removeItem:${index}" aria-label="移除 ${escapeHTML(item.name)}"><i class="ph ph-x"></i></button></td>
            </tr>`;
        }).join("");
    }

    function renderPreview() {
        const canvas = document.getElementById("wmPreviewCanvas");
        const empty = document.getElementById("wmEmpty");
        const meta = document.getElementById("wmPreviewMeta");
        if (!canvas || !empty || !meta) return;
        const item = state.items[state.currentIndex];
        const sequence = ++state.previewSequence;
        if (!item) {
            canvas.classList.add("hidden");
            canvas.width = 0;
            canvas.height = 0;
            empty.classList.remove("hidden");
            meta.textContent = "尚未添加图片";
            return;
        }
        loadImage(item.url).then(image => {
            if (sequence !== state.previewSequence || !canvas.isConnected) return;
            drawWatermarked(image, canvas, state.config, 1800);
            canvas.classList.remove("hidden");
            empty.classList.add("hidden");
            meta.textContent = `${item.name} · ${item.width || image.naturalWidth} × ${item.height || image.naturalHeight} · 原图尺寸`;
        }).catch(error => {
            if (sequence === state.previewSequence) meta.textContent = "预览失败：" + (error.message || "图片无法读取");
        });
    }

    function loadImage(url) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error("无法读取图片"));
            image.src = url;
        });
    }

    function drawWatermarked(image, canvas, config, maxDimension = Infinity) {
        const sourceWidth = image.naturalWidth;
        const sourceHeight = image.naturalHeight;
        const scale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight));
        const width = Math.max(1, Math.round(sourceWidth * scale));
        const height = Math.max(1, Math.round(sourceHeight * scale));
        canvas.width = width;
        canvas.height = height;
        canvas.style.aspectRatio = `${sourceWidth} / ${sourceHeight}`;
        const context = canvas.getContext("2d", { alpha: true, desynchronized: true });
        if (!context) throw new Error("浏览器无法创建图片画布");
        context.clearRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        const text = config.text.trim();
        if (!text) return;
        const fontSize = config.size * scale;
        context.save();
        context.font = `700 ${fontSize}px "${config.fontFamily}", sans-serif`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillStyle = hexToRgba(config.color, config.opacity / 100);
        const metrics = context.measureText(text);
        const textWidth = Math.max(metrics.width, fontSize * 1.6);
        const textHeight = fontSize * 1.25;
        const spacingScale = config.density <= 6
            ? 1 + (6 - config.density) * 0.16
            : 1 - (config.density - 6) * 0.05;
        const stepX = Math.max(fontSize * 1.6, (textWidth + fontSize * 0.55) * spacingScale);
        const stepY = Math.max(fontSize * 1.25, (textHeight + fontSize * 0.85) * spacingScale);
        const angle = config.rotation * Math.PI / 180;
        const diagonal = Math.sqrt(width * width + height * height);
        context.translate(width / 2, height / 2);
        context.rotate(angle);
        context.translate(-width / 2, -height / 2);
        for (let y = -diagonal, row = 0; y <= diagonal; y += stepY, row++) {
            const offset = config.stagger && row % 2 ? stepX / 2 : 0;
            for (let x = -diagonal + offset; x <= diagonal; x += stepX) context.fillText(text, x, y);
        }
        context.restore();
    }

    function hexToRgba(hex, alpha) {
        const value = hex.slice(1);
        const red = parseInt(value.slice(0, 2), 16);
        const green = parseInt(value.slice(2, 4), 16);
        const blue = parseInt(value.slice(4, 6), 16);
        return `rgba(${red},${green},${blue},${alpha})`;
    }

    async function exportItem(item) {
        try {
            item.status = "busy";
            updateQueue();
            const image = await loadImage(item.url);
            const canvas = document.createElement("canvas");
            drawWatermarked(image, canvas, state.config);
            const mime = item.file.type === "image/png" ? "image/png" : item.file.type === "image/webp" ? "image/webp" : "image/jpeg";
            const quality = mime === "image/jpeg" ? 0.96 : undefined;
            const blob = await canvasToBlob(canvas, mime, quality);
            downloadBlob(blob, makeOutputName(item.name, mime));
            item.status = "done";
        } catch (error) {
            item.status = "error";
            toast("导出失败：" + (error.message || error));
        } finally {
            updateQueue();
        }
    }

    function canvasToBlob(canvas, mime, quality) {
        return new Promise((resolve, reject) => {
            canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("浏览器无法生成图片")), mime, quality);
        });
    }

    function makeOutputName(name, mime) {
        const base = name.replace(/\.[^.]+$/, "") || "image";
        const extension = mime === "image/png" ? ".png" : mime === "image/webp" ? ".webp" : ".jpg";
        return base + "_watermark" + extension;
    }

    function downloadBlob(blob, name) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    function importConfigFile(event) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const payload = JSON.parse(reader.result);
                state.config = sanitizeConfig(payload?.config || payload || {});
                syncControls();
                saveConfig();
                renderPreview();
                toast("水印配置已导入");
            } catch (_) {
                toast("配置文件无效，请选择水印工具导出的 JSON");
            }
        };
        reader.readAsText(file, "utf-8");
    }

    function formatBytes(bytes) {
        if (!bytes) return "0 B";
        const units = ["B", "KB", "MB", "GB"];
        const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
        return (bytes / Math.pow(1024, exponent)).toFixed(2) + " " + units[exponent];
    }

    function escapeHTML(value) {
        return String(value || "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
    }

    function setText(id, text) {
        const node = document.getElementById(id);
        if (node) node.textContent = text;
    }

    function toast(message) {
        if (GuYiApp.utils?.toast) GuYiApp.utils.toast(message);
    }

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    GuYiApp.watermarkTool = tool;
})();
