GuYiApp.core = {
    _getJsOptions() {
        const options = {
            compact: true,
            simplify: true,
            identifierNamesGenerator: "hexadecimal",
            renameGlobals: false,
            reservedNames: [ "GuYiApp", "AppConfig", "AppUI_Template", "DOM", "JavaScriptObfuscator", "JSZip", "Terser" ],
            renameProperties: false,
            transformObjectKeys: true,
            controlFlowFlattening: true,
            controlFlowFlatteningThreshold: .25,
            deadCodeInjection: true,
            deadCodeInjectionThreshold: .2,
            stringArray: true,
            stringArrayThreshold: 1,
            stringArrayEncoding: [ "rc4", "base64" ],
            stringArrayIndexesType: [ "hexadecimal-number" ],
            stringArrayIndexShift: true,
            stringArrayRotate: true,
            stringArrayShuffle: true,
            stringArrayWrappersCount: 2,
            stringArrayWrappersType: "variable",
            stringArrayWrappersParametersMaxCount: 2,
            stringArrayWrappersChainedCalls: false,
            stringArrayCallsTransform: false,
            splitStrings: false,
            numbersToExpressions: false,
            debugProtection: true,
            debugProtectionInterval: 1500,
            selfDefending: true,
            disableConsoleOutput: true,
            use_vm: false,
            vmMode: "hybrid",
            constantPoolEncryption: true,
            opcodePolymorphism: true
        };
        const domainInput = document.getElementById("optDomainLock");
        if (domainInput && domainInput.value.trim()) {
            options.domainLock = domainInput.value.replace(/[\n\r，、]/g, ",").split(",").map((value => value.trim())).filter(Boolean);
        }
        const threatInput = document.getElementById("optThreatReport");
        options.threatReport = !!(threatInput && threatInput.checked);
        return options;
    },
    _filename(fallback) {
        const input = DOM.fileNameEls.find((element => element.value.trim())) || DOM.fileNameEls[0];
        return input ? input.value.trim() || fallback : fallback;
    },
    _download(blob, filename) {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        setTimeout((() => URL.revokeObjectURL(url)), 2e3);
    },
    triggerUpload() {
        DOM.fileInput.click();
    },
    async generate() {
        GuYiApp.ui.haptics();
        const mode = GuYiApp.state.mode;
        const code = DOM.input.value;
        if (mode !== "webclip" && !code.trim()) return GuYiApp.utils.toast("请先输入需要处理的代码", "error");
        const options = this._getJsOptions();
        const useVm = mode === "html" && !!document.getElementById("optVM")?.checked;
        options.use_vm = useVm;
        options.nesting = Math.max(1, Math.min(50, parseInt(document.getElementById("optNesting")?.value || "1", 10) || 1));
        if (mode === "html2js") {
            const jsName = document.getElementById("h2j_jsName")?.value.trim() || "app.js";
            options.js_name = jsName.toLowerCase().endsWith(".js") ? jsName : `${jsName}.js`;
        }
        if (mode === "webclip") {
            const name = document.getElementById("wcName")?.value.trim() || "";
            const url = document.getElementById("wcUrl")?.value.trim() || "";
            if (!name || !url) return GuYiApp.utils.toast("请输入应用名称和网页 URL 地址", "error");
            if (!/^https?:\/\//i.test(url)) return GuYiApp.utils.toast("URL 必须以 http:// 或 https:// 开头", "error");
            Object.assign(options, {
                name: name,
                url: url,
                org: document.getElementById("wcOrg")?.value.trim() || "楠神",
                desc: document.getElementById("wcDesc")?.value.trim() || "Created by 楠神工具站",
                icon: GuYiApp.state.webclipIconBase64 || "",
                fullscreen: !!document.getElementById("wc_fullscreen")?.checked,
                removable: !!document.getElementById("wc_removable")?.checked,
                precomposed: !!document.getElementById("wc_precomposed")?.checked,
                ignore_manifest: !!document.getElementById("wc_ignore_manifest")?.checked,
                target_safari: !!document.getElementById("wc_target_safari")?.checked,
                removal_disallowed: !!document.getElementById("wc_removal_disallowed")?.checked
            });
        }
        const localBuild = mode === "js" || mode === "html";
        GuYiApp.ui.showLoading(localBuild ? "正在浏览器本地构建…" : "正在浏览器本地构建…", true);
        GuYiApp.ui.updateProgress(15, "校验构建参数…");
        try {
            const filename = mode === "webclip" ? options.name : this._filename("bundle");
            let blob;
            if (localBuild) {
                await GuYiApp.ensureLocalEngine();
                const codeBytes = new TextEncoder().encode(code).byteLength;
                await GuYiApp.membership.authorizeLocalBuild({
                    action: "authorize_local",
                    mode,
                    code_bytes: codeBytes,
                    use_vm: useVm,
                    threat_report: options.threatReport
                });
                GuYiApp.ui.updateProgress(40, "浏览器正在处理代码…");
                const results = await GuYiApp.runLocalJobs([{ mode, code, options }]);
                blob = new Blob([results[0]], { type: mode === "html" ? "text/html;charset=utf-8" : "text/javascript;charset=utf-8" });
                GuYiApp.ui.updateProgress(100, "本地构建完成");
            } else {
                blob = await GuYiApp.membership.build({
                    action: "build",
                    mode: mode,
                    code: code,
                    filename: filename,
                    options: options,
                    use_vm: useVm,
                    threat_report: options.threatReport
                });
                GuYiApp.ui.updateProgress(100, "构建完成");
            }
            const extension = mode === "webclip" ? "mobileconfig" : mode === "html2js" ? "zip" : mode;
            this._download(blob, `${filename}.${extension}`);
            if (mode === "webclip") DOM.fileNameEls.forEach((element => {
                element.value = options.name;
            }));
            GuYiApp.utils.toast("构建完成");
            GuYiApp.membership.refresh();
        } catch (error) {
            GuYiApp.utils.toast(error.message || String(error), "error");
        } finally {
            GuYiApp.ui.hideLoading();
        }
    },
    triggerBatch() {
        DOM.batchFileInput.click();
    },
    async handleBatch(fileList) {
        if (!fileList || fileList.length === 0) return;
        const files = Array.from(fileList);
        GuYiApp.ui.haptics();
        GuYiApp.ui.showLoading("正在准备浏览器本地批量构建…", true);
        GuYiApp.ui.updateProgress(5, "检查文件列表…");
        try {
            const validFiles = files.filter((file => /\.(js|html|htm)$/i.test(file.name)));
            const skippedCssCount = files.filter((file => /\.css$/i.test(file.name))).length;
            if (!validFiles.length) throw new Error(skippedCssCount ? "CSS 混淆功能已移除，请选择 JS 或 HTML 文件。" : "目前批量处理只支持 JS 和 HTML 文件。");
            if (validFiles.length > 50) throw new Error("批量处理单次最多支持 50 个文件。");
            const totalBytes = validFiles.reduce(((total, file) => total + file.size), 0);
            if (validFiles.some((file => file.size > 100 * 1024 * 1024)) || totalBytes > 100 * 1024 * 1024) throw new Error("批量文件总大小不能超过 100MB。");
            const options = this._getJsOptions();
            options.use_vm = false;
            options.nesting = Math.max(1, Math.min(50, parseInt(document.getElementById("optNesting")?.value || "1", 10) || 1));
            const items = [];
            for (let index = 0; index < validFiles.length; index += 1) {
                const file = validFiles[index];
                const mode = /\.(html|htm)$/i.test(file.name) ? "html" : "js";
                items.push({
                    path: file.webkitRelativePath || file.name,
                    mode: mode,
                    code: await GuYiApp.utils.readFileAsTextAsync(file),
                    options: {
                        ...options
                    },
                    use_vm: false,
                    threat_report: options.threatReport
                });
                GuYiApp.ui.updateProgress(10 + (index + 1) / validFiles.length * 25, `读取文件 ${index + 1}/${validFiles.length}…`);
            }
            const authItems = items.map(item => ({
                mode: item.mode,
                code_bytes: new TextEncoder().encode(item.code).byteLength,
                use_vm: item.use_vm,
                threat_report: item.threat_report
            }));
            await GuYiApp.ensureLocalEngine();
            await GuYiApp.membership.authorizeLocalBuild({
                action: "authorize_local_batch",
                files: authItems
            });
            GuYiApp.ui.updateProgress(45, "浏览器正在处理文件…");
            const results = await GuYiApp.runLocalJobs(items.map(({ mode, code, options }) => ({ mode, code, options })));
            await GuYiApp.utils.loadJSZip();
            const zip = new JSZip();
            const usedPaths = new Set();
            let outputBytes = 0;
            items.forEach((item, index) => {
                const result = results[index];
                outputBytes += new TextEncoder().encode(result).byteLength;
                if (outputBytes > 100 * 1024 * 1024) throw new Error("批量构建结果总大小不能超过 100MB。");
                const rawPath = String(item.path || `file_${index + 1}.${item.mode}`)
                    .replace(/\\/g, "/")
                    .split("/")
                    .filter(part => part && part !== "." && part !== "..")
                    .map(part => part.replace(/[<>:"|?*\x00-\x1f]/g, "_"));
                let safePath = rawPath.join("/") || `file_${index + 1}.${item.mode}`;
                if (/\.htm$/i.test(safePath)) safePath = safePath.replace(/\.htm$/i, ".html");
                const originalPath = safePath;
                let suffix = 2;
                while (usedPaths.has(safePath.toLowerCase())) {
                    safePath = originalPath.replace(/(\.[^./]+)?$/, (_, ext = "") => `_${suffix++}${ext}`);
                }
                usedPaths.add(safePath.toLowerCase());
                zip.file(safePath, result);
                GuYiApp.ui.updateProgress(45 + (index + 1) / items.length * 35, `已处理 ${index + 1}/${items.length} 个文件…`);
            });
            const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
            GuYiApp.ui.updateProgress(100, "批量压缩包已生成");
            this._download(blob, `Nanshen_Batch_${Date.now()}.zip`);
            GuYiApp.utils.toast(`批量构建完成，共 ${validFiles.length} 个文件${skippedCssCount ? `，已跳过 ${skippedCssCount} 个 CSS 文件` : ""}`);
            GuYiApp.membership.refresh();
        } catch (error) {
            GuYiApp.utils.toast(error.message || String(error), "error");
        } finally {
            GuYiApp.ui.hideLoading();
        }
    }
};
