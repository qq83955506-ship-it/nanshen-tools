GuYiApp.utils = {
    escapeHtml(str) {
        return String(str || "").replace(/[&<>"']/g, (tag => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[tag] || tag)));
    },
    handleIconUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) return GuYiApp.utils.toast("图标大小不能超过 2MB", "error");
        const reader = new FileReader;
        reader.onload = e => {
            const b64 = e.target.result;
            document.getElementById("iconPreview").src = b64;
            document.getElementById("iconPreview").classList.remove("hidden");
            document.getElementById("iconPlus").classList.add("hidden");
            GuYiApp.state.webclipIconBase64 = b64.split(",")[1];
        };
        reader.readAsDataURL(file);
        event.target.value = "";
    },
    readFile(file) {
        if (!file) return;
        if (file.size > 100 * 1024 * 1024) {
            return GuYiApp.utils.toast(`文件大小不能超过 100MB: ${file.name}`, "error");
        }
        const ext = file.name.split(".").pop().toLowerCase();
        let targetMode = {
            js: "js",
            html: "html",
            htm: "html"
        }[ext];
        if (!targetMode) {
            const message = ext === "css" ? "CSS 混淆功能已移除，目前支持 JS 和 HTML 文件。" : `不支持的文件类型：.${ext}`;
            return GuYiApp.utils.toast(message, "error");
        }
        const reader = new FileReader;
        reader.onload = e => {
            DOM.input.value = e.target.result;
            if ((ext === "html" || ext === "htm") && GuYiApp.state.mode === "html2js") {
                targetMode = "html2js";
            }
            GuYiApp.ui.switchMode(targetMode);
            const parts = file.name.split(".");
            parts.pop();
            const baseName = parts.join(".") || "bundle";
            DOM.fileNameEls.forEach((el => {
                el.value = baseName;
            }));
            if (DOM.editorTitle) DOM.editorTitle.textContent = file.name;
            if (DOM.editorTitleMob) DOM.editorTitleMob.textContent = file.name;
            GuYiApp.ui.updateStats();
            GuYiApp.utils.toast(`成功载入 ${file.name}`);
        };
        reader.readAsText(file, "UTF-8");
    },
    readFileAsTextAsync(file) {
        return new Promise(((resolve, reject) => {
            const r = new FileReader;
            r.onload = e => resolve(e.target.result);
            r.onerror = reject;
            r.readAsText(file, "UTF-8");
        }));
    },
    loadJSZip() {
        return new Promise(((resolve, reject) => {
            if (window.JSZip) return resolve();
            const s = document.createElement("script");
            s.src = "./assets/vendor/jszip.min.js";
            s.onload = resolve;
            s.onerror = () => reject(new Error("无法加载依赖"));
            document.head.appendChild(s);
        }));
    },
    download(content, ext) {
        const mimeMap = {
            js: "text/javascript",
            html: "text/html",
            mobileconfig: "application/x-apple-aspen-config"
        };
        const blob = new Blob([ content ], {
            type: `${mimeMap[ext] || "text/plain"};charset=utf-8`
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const nameEl = DOM.fileNameEls.find((el => el.value.trim())) || DOM.fileNameEls[0];
        a.download = `${nameEl ? nameEl.value.trim() || "bundle" : "bundle"}.${ext}`;
        a.click();
        setTimeout((() => URL.revokeObjectURL(url)), 1e3);
    },
    formatBytes(bytes) {
        if (bytes === 0) return "0 B";
        const k = 1024, sizes = [ "B", "KB", "MB", "GB" ];
        const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
        return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
    },
    debounce(fn, wait) {
        let t;
        return (...args) => {
            clearTimeout(t);
            t = setTimeout((() => fn(...args)), wait);
        };
    },
    toast(msg, type = "success") {
        clearTimeout(GuYiApp.state._toastTimer);
        DOM.toastMsg.textContent = msg;
        DOM.toastIcon.className = type === "error" ? "ph ph-warning text-red-400 text-lg" : "ph ph-check-circle text-pink-400 text-lg";
        DOM.toast.classList.remove("opacity-0", "scale-95", "pointer-events-none");
        GuYiApp.state._toastTimer = setTimeout((() => DOM.toast.classList.add("opacity-0", "scale-95", "pointer-events-none")), 2500);
    },
    copy(text) {
        navigator.clipboard.writeText(text).then((() => GuYiApp.utils.toast("已复制"))).catch((() => GuYiApp.utils.toast("复制失败", "error")));
    },
    initDomainTagInput() {
        const container = document.getElementById("domainTagsContainer");
        const input = document.getElementById("domainInput");
        const hiddenInput = document.getElementById("optDomainLock");
        if (!container || !input || !hiddenInput) return;
        let tags = [];
        let isComposing = false;
        const renderTags = () => {
            container.querySelectorAll(".domain-tag").forEach((el => el.remove()));
            tags.forEach(((tag, index) => {
                const tagEl = document.createElement("div");
                tagEl.className = "domain-tag flex items-center gap-0.5 bg-white/10 border border-white/10 rounded-md pl-2 pr-1 py-0.5 text-[10px] text-white/80 font-mono select-none shadow-sm";
                tagEl.innerHTML = `\n                    <span>${GuYiApp.utils.escapeHtml(tag)}</span>\n                    <i class="ph ph-x text-[10px] text-white/30 hover:text-white transition-colors cursor-pointer p-1 -mr-0.5 hover:bg-white/10 rounded" data-index="${index}"></i>\n                `;
                container.insertBefore(tagEl, input);
            }));
            hiddenInput.value = tags.join(",");
            input.placeholder = tags.length > 0 ? "" : "输入域名并按回车...";
        };
        const addTags = str => {
            const newTags = str.split(/[\s,，\n\r]+/).map((s => s.trim())).filter((s => s && !tags.includes(s)));
            if (newTags.length > 0) {
                tags.push(...newTags);
                renderTags();
            }
        };
        container.addEventListener("click", (e => {
            const closeBtn = e.target.closest(".ph-x");
            if (closeBtn) {
                const index = parseInt(closeBtn.getAttribute("data-index"));
                tags.splice(index, 1);
                renderTags();
            }
        }));
        input.addEventListener("compositionstart", (() => {
            isComposing = true;
        }));
        input.addEventListener("compositionend", (() => {
            isComposing = false;
            checkInputForSeparators();
        }));
        const checkInputForSeparators = () => {
            if (isComposing) return;
            const val = input.value;
            if (/[\s,，\n\r]/.test(val)) {
                addTags(val);
                input.value = "";
            }
        };
        input.addEventListener("input", checkInputForSeparators);
        input.addEventListener("keydown", (e => {
            if (isComposing) return;
            if (e.key === "Enter") {
                e.preventDefault();
                if (input.value.trim()) {
                    addTags(input.value);
                    input.value = "";
                }
            } else if (e.key === "Backspace" && input.value === "" && tags.length > 0) {
                tags.pop();
                renderTags();
            }
        }));
        input.addEventListener("blur", (() => {
            if (input.value.trim()) {
                addTags(input.value);
                input.value = "";
            }
        }));
        input.addEventListener("paste", (e => {
            e.preventDefault();
            const pasteData = (e.clipboardData || window.clipboardData).getData("text");
            addTags(pasteData);
        }));
    }
};
