(function() {
    function esc(v) { return String(v == null ? "" : v).replace(/[&<>\"']/g, (ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[ch]))); }
    function setResult(html) { const r = document.getElementById("utilityToolResult"); if (r) r.innerHTML = html; }
    function info(m) { return `<div class="ut-message"><i class="ph ph-info"></i><span>${esc(m)}</span></div>`; }
    function error(m) { return `<div class="ut-message ut-error"><i class="ph ph-warning-circle"></i><span>${esc(m)}</span></div>`; }
    function num(id) { const el = document.getElementById(id); if (!el) return NaN; const v = String(el.value || "").trim(); if (v === "") return NaN; const n = Number(v); return Number.isFinite(n) ? n : NaN; }
    function fmt(n, d) { d = d == null ? 2 : d; if (!Number.isFinite(n)) return "—"; return n.toFixed(d); }
    function lines(id) { const el = document.getElementById(id); if (!el) return []; return String(el.value || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean); }

    GuYiApp.utilityPanels = GuYiApp.utilityPanels || {};
    Object.assign(GuYiApp.utilityPanels, {
        fullcut: `<div class="ut-card">
            <label class="ut-label" for="fullcutTiers">满减档位（每行：门槛,优惠，如 200,20）</label>
            <textarea id="fullcutTiers" class="ut-input ut-textarea" rows="5">200,20\n300,40\n500,80</textarea>
            <label class="ut-label" for="fullcutPrice">商品价</label>
            <input id="fullcutPrice" class="ut-input" type="number" min="0" step="0.01" value="168">
            <div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:calcFullcut">计算</button></div>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
            <p class="ut-hint">门槛按金额从低到高自动排序；计算凑满下一档所需的差额与凑单折扣率。</p>
        </div>`,
        stack: `<div class="ut-card">
            <div class="ut-qr-options">
                <div><label class="ut-label" for="stackSale">售价</label><input id="stackSale" class="ut-input" type="number" min="0" step="0.01" value="199"></div>
                <div><label class="ut-label" for="stackShop">店铺券</label><input id="stackShop" class="ut-input" type="number" min="0" step="0.01" value="10"></div>
                <div><label class="ut-label" for="stackPlatform">平台券</label><input id="stackPlatform" class="ut-input" type="number" min="0" step="0.01" value="15"></div>
                <div><label class="ut-label" for="stackCoin">淘金币抵扣</label><input id="stackCoin" class="ut-input" type="number" min="0" step="0.01" value="5"></div>
                <div><label class="ut-label" for="stackRed">红包</label><input id="stackRed" class="ut-input" type="number" min="0" step="0.01" value="3"></div>
            </div>
            <div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:calcStack">计算</button></div>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
            <p class="ut-hint">到手价 = 售价 - 各项优惠；让利幅度 = 优惠合计 / 售价。</p>
        </div>`,
        traffic: `<div class="ut-card">
            <div class="ut-qr-options">
                <div><label class="ut-label" for="trafficSales">目标销售额</label><input id="trafficSales" class="ut-input" type="number" min="0" step="0.01" value="100000"></div>
                <div><label class="ut-label" for="trafficAov">客单价</label><input id="trafficAov" class="ut-input" type="number" min="0.01" step="0.01" value="120"></div>
                <div><label class="ut-label" for="trafficConv">转化率%</label><input id="trafficConv" class="ut-input" type="number" min="0.01" max="100" step="0.01" value="2.5"></div>
                <div><label class="ut-label" for="trafficCpc">CPC</label><input id="trafficCpc" class="ut-input" type="number" min="0" step="0.01" value="1.2"></div>
            </div>
            <div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:calcTraffic">计算</button></div>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
            <p class="ut-hint">订单数=销售额/客单价；访客=订单/转化率；预算=访客*CPC。</p>
        </div>`,
        titlecombo: `<div class="ut-card">
            <label class="ut-label" for="tcCore">核心词（每行一个）</label>
            <textarea id="tcCore" class="ut-input ut-textarea" rows="4" placeholder="连衣裙"></textarea>
            <label class="ut-label" for="tcAttr">属性词（每行一个）</label>
            <textarea id="tcAttr" class="ut-input ut-textarea" rows="4" placeholder="夏季\n新款"></textarea>
            <label class="ut-label" for="tcScene">场景词（每行一个）</label>
            <textarea id="tcScene" class="ut-input ut-textarea" rows="4" placeholder="通勤\n度假"></textarea>
            <div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:genTitleCombo">生成标题</button><button class="ut-secondary" type="button" data-action="utility:copyField:titlecomboOut">复制全部</button></div>
            <textarea id="titlecomboOut" class="ut-input ut-textarea" rows="10" readonly></textarea>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
            <p class="ut-hint">组合上限 2000 条；每条显示淘宝口径字数与违禁词标记。</p>
        </div>`,
        restock: `<div class="ut-card">
            <div class="ut-qr-options">
                <div><label class="ut-label" for="rsDaily">日均销量</label><input id="rsDaily" class="ut-input" type="number" min="0" step="0.01" value="20"></div>
                <div><label class="ut-label" for="rsLead">备货周期(天)</label><input id="rsLead" class="ut-input" type="number" min="0" step="1" value="7"></div>
                <div><label class="ut-label" for="rsSafety">安全库存(天)</label><input id="rsSafety" class="ut-input" type="number" min="0" step="1" value="3"></div>
                <div><label class="ut-label" for="rsCurrent">现库存</label><input id="rsCurrent" class="ut-input" type="number" min="0" step="1" value="80"></div>
            </div>
            <div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:calcRestock">计算</button></div>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
            <p class="ut-hint">补货点=日均×(备货周期+安全天数)；建议补货量=补货点-现库存（不小于0）。</p>
        </div>`
    });

    const FORBIDDEN = ["最","第一","国家级","顶级","极致","唯一","首选","销量冠军","100%","永久","绝对","最佳","最大","最强","最低","最高","全网最低","史上最低","第一品牌","No.1","万能","顶级品质","绝对正品","永久有效","100%纯","第一选择","极致体验","国家级品质","顶级享受","销量第一","全网第一","行业第一","全国第一","独家","仅此一家","秒杀","顶级工艺","绝对超值"];

    function taobaoCount(text) {
        let c = 0;
        for (const ch of text) {
            if (/\p{Script=Han}/u.test(ch)) c += 1;
            else if (/[a-zA-Z0-9]/.test(ch)) c += 0.5;
            else c += 1;
        }
        return c;
    }

    GuYiApp.utility.calcFullcut = function() {
        const tiersRaw = lines("fullcutTiers");
        const price = num("fullcutPrice");
        if (!Number.isFinite(price) || price < 0) { setResult(error("商品价必须为非负数。")); return; }
        const tiers = [];
        for (const raw of tiersRaw) {
            const parts = raw.split(/[,，]/);
            if (parts.length < 2) { setResult(error("档位格式错误：" + raw)); return; }
            const x = Number(parts[0]); const y = Number(parts[1]);
            if (!Number.isFinite(x) || !Number.isFinite(y) || x <= 0 || y < 0 || y > x) { setResult(error("档位数值无效：" + raw)); return; }
            tiers.push({ x, y });
        }
        if (!tiers.length) { setResult(error("请至少输入一个满减档位。")); return; }
        tiers.sort((a,b) => a.x - b.x);
        let current = null;
        for (const t of tiers) { if (price >= t.x) current = t; else break; }
        let next = null;
        for (const t of tiers) { if (t.x > price) { next = t; break; } }
        const gap = next ? (next.x - price) : 0;
        const rate = next ? (next.y / next.x * 100) : (current ? (current.y / current.x * 100) : 0);
        const rows = [];
        rows.push(["商品价", fmt(price)]);
        rows.push(["已满足档位", current ? ("满" + fmt(current.x,0) + "减" + fmt(current.y,0)) : "无"]);
        if (next) {
            rows.push(["下一档", "满" + fmt(next.x,0) + "减" + fmt(next.y,0)]);
            rows.push(["还需凑单", fmt(gap)]);
            rows.push(["凑单后折扣率", fmt(rate) + "%"]);
        } else {
            rows.push(["下一档", "已是最高等级"]);
            rows.push(["还需凑单", "0"]);
            rows.push(["凑单后折扣率", current ? fmt(current.y / current.x * 100) + "%" : "—"]);
        }
        rows.push(["全部档位", tiers.map(t => "满" + fmt(t.x,0) + "减" + fmt(t.y,0)).join("；")]);
        setResult(`<div class="ut-result-grid">${rows.map(([l,v]) => `<div class="ut-result-item"><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`).join("")}</div>`);
    };

    GuYiApp.utility.calcStack = function() {
        const sale = num("stackSale"); const shop = num("stackShop"); const platform = num("stackPlatform"); const coin = num("stackCoin"); const red = num("stackRed");
        if (![sale,shop,platform,coin,red].every(Number.isFinite)) { setResult(error("请输入有效的非负数字。")); return; }
        if ([sale,shop,platform,coin,red].some(v => v < 0)) { setResult(error("数值不能为负数。")); return; }
        const totalDiscount = shop + platform + coin + red;
        if (totalDiscount > sale) { setResult(error("优惠合计不能超过售价。")); return; }
        const finalPrice = sale - totalDiscount;
        const rate = sale > 0 ? (totalDiscount / sale * 100) : 0;
        const rows = [
            ["售价", fmt(sale)],
            ["优惠合计", fmt(totalDiscount)],
            ["到手价", fmt(finalPrice)],
            ["让利幅度", fmt(rate) + "%"]
        ];
        setResult(`<div class="ut-result-grid">${rows.map(([l,v]) => `<div class="ut-result-item"><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`).join("")}</div>`);
    };

    GuYiApp.utility.calcTraffic = function() {
        const sales = num("trafficSales"); const aov = num("trafficAov"); const conv = num("trafficConv"); const cpc = num("trafficCpc");
        if (![sales,aov,conv,cpc].every(Number.isFinite)) { setResult(error("请输入有效的数字。")); return; }
        if (sales < 0 || aov <= 0 || conv <= 0 || conv > 100 || cpc < 0) { setResult(error("客单价/转化率必须大于0，转化率≤100。")); return; }
        const orders = sales / aov;
        const visitors = orders / (conv / 100);
        const budget = visitors * cpc;
        const rows = [
            ["目标销售额", fmt(sales)],
            ["客单价", fmt(aov)],
            ["转化率", fmt(conv) + "%"],
            ["预计订单数", fmt(orders, 0)],
            ["所需访客/点击", fmt(visitors, 0)],
            ["CPC", fmt(cpc)],
            ["推广预算", fmt(budget)]
        ];
        setResult(`<div class="ut-result-grid">${rows.map(([l,v]) => `<div class="ut-result-item"><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`).join("")}</div>`);
    };

    GuYiApp.utility.genTitleCombo = function() {
        const core = lines("tcCore"); const attr = lines("tcAttr"); const scene = lines("tcScene");
        if (!core.length) { setResult(error("请至少输入一个核心词。")); return; }
        const groups = [core, attr.length ? attr : [""], scene.length ? scene : [""]];
        let combos = [""];
        for (const g of groups) {
            const next = [];
            for (const c of combos) for (const w of g) {
                const t = (c + " " + w).trim().replace(/\s+/g," ");
                next.push(t);
            }
            combos = next;
            if (combos.length > 2000) { combos = combos.slice(0,2000); break; }
        }
        const out = combos.filter(Boolean);
        const textarea = document.getElementById("titlecomboOut");
        if (textarea) textarea.value = out.join("\n");
        const badList = out.map(t => {
            const hits = FORBIDDEN.filter(w => t.includes(w));
            return `<div class="ut-result-item" style="grid-column:1/-1"><span>${esc(t)}（${taobaoCount(t)}字）</span><strong>${hits.length ? "违禁词：" + hits.join("、") : "无违禁词"}</strong></div>`;
        }).join("");
        setResult(`<div class="ut-message"><i class="ph ph-check-circle"></i><span>已生成 ${out.length} 条标题。</span></div><div class="ut-result-grid">${badList}</div>`);
    };

    GuYiApp.utility.copyField = GuYiApp.utility.copyField || async function(id) {
        const field = document.getElementById(id);
        if (!field) return;
        const text = "value" in field ? field.value : field.textContent;
        if (!text) { setResult(info("当前没有可复制的内容。")); return; }
        try {
            if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
            else { field.focus(); field.select(); if (!document.execCommand("copy")) throw new Error("copy failed"); }
            if (GuYiApp.utils && GuYiApp.utils.toast) GuYiApp.utils.toast("已复制到剪贴板");
            else setResult(`<div class="ut-message ut-success"><i class="ph ph-check-circle"></i><span>已复制。</span></div>`);
        } catch (_) { setResult(error("复制失败，请手动选择并复制内容。")); }
    };

    GuYiApp.utility.calcRestock = function() {
        const daily = num("rsDaily"); const lead = num("rsLead"); const safety = num("rsSafety"); const current = num("rsCurrent");
        if (![daily,lead,safety,current].every(Number.isFinite)) { setResult(error("请输入有效的数字。")); return; }
        if ([daily,lead,safety,current].some(v => v < 0)) { setResult(error("数值不能为负数。")); return; }
        const reorderPoint = daily * (lead + safety);
        const suggested = Math.max(0, reorderPoint - current);
        const coverage = daily > 0 ? (current / daily) : 0;
        const rows = [
            ["日均销量", fmt(daily)],
            ["备货周期(天)", fmt(lead,0)],
            ["安全库存(天)", fmt(safety,0)],
            ["补货点", fmt(reorderPoint)],
            ["现库存", fmt(current,0)],
            ["建议补货量", fmt(suggested)],
            ["现库存可销天数", fmt(coverage,1)]
        ];
        setResult(`<div class="ut-result-grid">${rows.map(([l,v]) => `<div class="ut-result-item"><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`).join("")}</div>`);
    };

    GuYiApp.utilityExtraSetup = function(tool) {
        if (tool === "fullcut") GuYiApp.utility.calcFullcut();
        if (tool === "stack") GuYiApp.utility.calcStack();
        if (tool === "traffic") GuYiApp.utility.calcTraffic();
        if (tool === "restock") GuYiApp.utility.calcRestock();
    };

    Object.assign(GuYiApp.utilityPanels, {
        collage: `<div class="ut-card">
            <label class="ut-label">拼图：选择多张图片</label>
            <input id="collageFiles" class="ut-input" type="file" accept="image/*" multiple>
            <div class="ut-qr-options">
                <div><label class="ut-label" for="collageRows">行数</label><input id="collageRows" class="ut-input" type="number" min="1" max="10" value="2"></div>
                <div><label class="ut-label" for="collageCols">列数</label><input id="collageCols" class="ut-input" type="number" min="1" max="10" value="2"></div>
                <div><label class="ut-label" for="collageGap">间距(px)</label><input id="collageGap" class="ut-input" type="number" min="0" max="50" value="4"></div>
            </div>
            <div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:stitchCollage">拼接下载</button></div>
            <label class="ut-label">九宫格切图：选择一张图片</label>
            <input id="splitFile" class="ut-input" type="file" accept="image/*">
            <div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:splitCollage">切 3x3 下载</button></div>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
            <p class="ut-hint">拼图将图片按行列拼成一张 PNG；九宫格将单图切为 9 张。</p>
        </div>`,
        colorpick: `<div class="ut-card">
            <label class="ut-label">选择图片</label>
            <input id="cpFile" class="ut-input" type="file" accept="image/*">
            <canvas id="cpCanvas" style="max-width:100%;border-radius:8px;margin-top:10px;cursor:crosshair"></canvas>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
            <p class="ut-hint">点击图片取色；自动提取 5 个主色。</p>
        </div>`,
        imgborder: `<div class="ut-card">
            <label class="ut-label">选择图片</label>
            <input id="ibFile" class="ut-input" type="file" accept="image/*">
            <div class="ut-qr-options">
                <div><label class="ut-label" for="ibBorder">边框(px)</label><input id="ibBorder" class="ut-input" type="number" min="0" max="100" value="12"></div>
                <div><label class="ut-label" for="ibColor">边框颜色</label><input id="ibColor" class="ut-input" type="color" value="#ffffff"></div>
                <div><label class="ut-label" for="ibRadius">圆角(px)</label><input id="ibRadius" class="ut-input" type="number" min="0" max="200" value="16"></div>
                <div><label class="ut-label" for="ibShadow">阴影</label><select id="ibShadow" class="ut-input"><option value="1">开启</option><option value="0">关闭</option></select></div>
            </div>
            <div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:applyBorder">导出 PNG</button></div>
            <canvas id="ibPreview" style="max-width:100%;margin-top:10px"></canvas>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
        </div>`
    });

    GuYiApp.utility.stitchCollage = async function() {
        const input = document.getElementById("collageFiles");
        const files = Array.from((input && input.files) || []);
        if (!files.length) { setResult(error("请先选择图片。")); return; }
        const rows = Math.max(1, Math.min(10, parseInt(document.getElementById("collageRows").value, 10) || 1));
        const cols = Math.max(1, Math.min(10, parseInt(document.getElementById("collageCols").value, 10) || 1));
        const gap = Math.max(0, Math.min(50, parseInt(document.getElementById("collageGap").value, 10) || 0));
        if (files.length < rows * cols) { setResult(error("图片数量不足，至少需要 " + (rows*cols) + " 张。")); return; }
        try {
            const imgs = await Promise.all(files.slice(0, rows*cols).map(f => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(f); })));
            const cellW = Math.max(...imgs.map(i => i.width));
            const cellH = Math.max(...imgs.map(i => i.height));
            const canvas = document.createElement("canvas");
            canvas.width = cols * cellW + (cols - 1) * gap;
            canvas.height = rows * cellH + (rows - 1) * gap;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            imgs.forEach((img, idx) => {
                const r = Math.floor(idx / cols), c = idx % cols;
                const x = c * (cellW + gap), y = r * (cellH + gap);
                const scale = Math.min(cellW / img.width, cellH / img.height);
                const w = img.width * scale, h = img.height * scale;
                ctx.drawImage(img, x + (cellW - w) / 2, y + (cellH - h) / 2, w, h);
            });
            imgs.forEach(i => URL.revokeObjectURL(i.src));
            const blob = await new Promise(res => canvas.toBlob(res, "image/png"));
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a"); a.href = url; a.download = "collage.png"; a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setResult(info("拼图完成，已下载 collage.png。"));
        } catch (e) { setResult(error("拼图失败：" + (e && e.message || e))); }
    };

    GuYiApp.utility.splitCollage = async function() {
        const input = document.getElementById("splitFile");
        const file = input && input.files && input.files[0];
        if (!file) { setResult(error("请先选择图片。")); return; }
        try {
            const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
            const pieceW = Math.floor(img.width / 3);
            const pieceH = Math.floor(img.height / 3);
            let count = 0;
            for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
                const canvas = document.createElement("canvas");
                canvas.width = pieceW; canvas.height = pieceH;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, c * pieceW, r * pieceH, pieceW, pieceH, 0, 0, pieceW, pieceH);
                const blob = await new Promise(res => canvas.toBlob(res, "image/png"));
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a"); a.href = url; a.download = `piece_${r}_${c}.png`; a.click();
                setTimeout(() => URL.revokeObjectURL(url), 500);
                count++;
                await new Promise(res => setTimeout(res, 120));
            }
            URL.revokeObjectURL(img.src);
            setResult(info("已切为 9 张，逐张下载中。"));
        } catch (e) { setResult(error("切图失败：" + (e && e.message || e))); }
    };

    // colorpick state
    let cpImg = null;
    GuYiApp.utilityExtraSetup = (function(orig) {
        return function(tool) {
            if (typeof orig === "function") orig(tool);
            if (tool === "colorpick") setupColorPick();
            if (tool === "imgborder") setupImgBorder();
        };
    })(GuYiApp.utilityExtraSetup);

    function setupColorPick() {
        const input = document.getElementById("cpFile");
        const canvas = document.getElementById("cpCanvas");
        if (!input || !canvas) return;
        input.onchange = function() {
            const file = input.files && input.files[0];
            if (!file) return;
            const img = new Image();
            img.onload = function() {
                const maxW = 480;
                const scale = Math.min(1, maxW / img.width);
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                cpImg = { img, scale };
                extractColors(ctx, canvas.width, canvas.height);
            };
            img.src = URL.createObjectURL(file);
        };
        canvas.onclick = function(e) {
            if (!cpImg) return;
            const rect = canvas.getBoundingClientRect();
            const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width));
            const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height));
            const ctx = canvas.getContext("2d");
            const d = ctx.getImageData(x, y, 1, 1).data;
            const hex = "#" + [d[0],d[1],d[2]].map(v => v.toString(16).padStart(2,"0")).join("");
            setResult(`<div class="ut-result-grid">
                <div class="ut-result-item"><span>HEX</span><strong>${esc(hex)}</strong></div>
                <div class="ut-result-item"><span>RGB</span><strong>rgb(${d[0]}, ${d[1]}, ${d[2]})</strong></div>
                <div class="ut-result-item"><span>坐标</span><strong>${x}, ${y}</strong></div>
            </div>`);
        };
    }
    function extractColors(ctx, w, h) {
        const data = ctx.getImageData(0, 0, w, h).data;
        const buckets = {};
        const step = 4 * 8;
        for (let i = 0; i < data.length; i += step) {
            const r = Math.round(data[i] / 32) * 32;
            const g = Math.round(data[i+1] / 32) * 32;
            const b = Math.round(data[i+2] / 32) * 32;
            const a = data[i+3];
            if (a < 128) continue;
            const key = r + "," + g + "," + b;
            buckets[key] = (buckets[key] || 0) + 1;
        }
        const sorted = Object.entries(buckets).sort((a,b) => b[1]-a[1]).slice(0,5);
        const colors = sorted.map(([k]) => {
            const [r,g,b] = k.split(",").map(Number);
            const hex = "#" + [r,g,b].map(v => v.toString(16).padStart(2,"0")).join("");
            return { hex, rgb: `rgb(${r}, ${g}, ${b})` };
        });
        let html = `<div class="ut-message"><i class="ph ph-palette"></i><span>已提取 ${colors.length} 个主色</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">`;
        colors.forEach(c => { html += `<div style="text-align:center"><div style="width:48px;height:48px;border-radius:8px;background:${c.hex};border:1px solid rgba(255,255,255,.2)"></div><div style="font-size:11px;margin-top:4px">${c.hex}</div></div>`; });
        html += `</div>`;
        const r = document.getElementById("utilityToolResult");
        if (r) r.innerHTML = (r.innerHTML || "") + html;
    }

    let ibImg = null;
    function setupImgBorder() {
        const input = document.getElementById("ibFile");
        if (!input) return;
        input.onchange = function() {
            const file = input.files && input.files[0];
            if (!file) return;
            const img = new Image();
            img.onload = function() { ibImg = img; drawBorderPreview(); };
            img.src = URL.createObjectURL(file);
        };
        ["ibBorder","ibColor","ibRadius","ibShadow"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.oninput = el.onchange = drawBorderPreview;
        });
    }
    function drawBorderPreview() {
        if (!ibImg) return;
        const canvas = document.getElementById("ibPreview");
        if (!canvas) return;
        const border = Math.max(0, parseInt(document.getElementById("ibBorder").value,10) || 0);
        const color = document.getElementById("ibColor").value || "#ffffff";
        const radius = Math.max(0, parseInt(document.getElementById("ibRadius").value,10) || 0);
        const shadow = document.getElementById("ibShadow").value === "1";
        const pad = shadow ? 20 : 0;
        canvas.width = ibImg.width + border*2 + pad*2;
        canvas.height = ibImg.height + border*2 + pad*2;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0,0,canvas.width,canvas.height);
        const x = border + pad, y = border + pad, w = ibImg.width, h = ibImg.height;
        if (shadow) { ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 6; }
        ctx.fillStyle = color;
        roundRect(ctx, x - border, y - border, w + border*2, h + border*2, radius + border);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.save();
        roundRect(ctx, x, y, w, h, radius);
        ctx.clip();
        ctx.drawImage(ibImg, x, y, w, h);
        ctx.restore();
        // store for export
        canvas.dataset.ready = "1";
    }
    function roundRect(ctx, x, y, w, h, r) {
        r = Math.min(r, w/2, h/2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }
    GuYiApp.utility.applyBorder = function() {
        const canvas = document.getElementById("ibPreview");
        if (!canvas || !canvas.dataset.ready) { setResult(error("请先选择图片。")); return; }
        canvas.toBlob(blob => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a"); a.href = url; a.download = "bordered.png"; a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setResult(info("已导出 bordered.png。"));
        }, "image/png");
    };

    Object.assign(GuYiApp.utilityPanels, {
        dedupe: `<div class="ut-card">
            <label class="ut-label" for="dedupeInput">输入文本（每行一条）</label>
            <textarea id="dedupeInput" class="ut-input ut-textarea" rows="8" oninput="GuYiApp.utility.runDedupe()"></textarea>
            <div class="ut-qr-options">
                <div><label class="ut-label" for="dedupeSort">排序</label><select id="dedupeSort" class="ut-input" onchange="GuYiApp.utility.runDedupe()"><option value="none">不排序</option><option value="asc">升序</option><option value="desc">降序</option></select></div>
                <div><label class="ut-label" for="dedupeFind">查找</label><input id="dedupeFind" class="ut-input" type="text" oninput="GuYiApp.utility.runDedupe()"></div>
                <div><label class="ut-label" for="dedupeReplace">替换</label><input id="dedupeReplace" class="ut-input" type="text" oninput="GuYiApp.utility.runDedupe()"></div>
            </div>
            <div class="ut-form-actions"><label style="display:flex;align-items:center;gap:6px"><input id="dedupeUnique" type="checkbox" checked onchange="GuYiApp.utility.runDedupe()"> 去重</label><button class="ut-secondary" type="button" data-action="utility:copyField:dedupeOutput">复制结果</button></div>
            <label class="ut-label" for="dedupeOutput">结果</label>
            <textarea id="dedupeOutput" class="ut-input ut-textarea" rows="8" readonly></textarea>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
        </div>`,
        csvjson: `<div class="ut-card">
            <label class="ut-label" for="csvInput">输入 CSV 或 JSON</label>
            <textarea id="csvInput" class="ut-input ut-textarea" rows="8"></textarea>
            <div class="ut-form-actions">
                <button class="ut-primary" type="button" data-action="utility:csvToJson">CSV → JSON</button>
                <button class="ut-primary" type="button" data-action="utility:jsonToCsv">JSON → CSV</button>
                <button class="ut-secondary" type="button" data-action="utility:copyField:csvOutput">复制结果</button>
                <button class="ut-secondary" type="button" data-action="utility:downloadCsvJson">下载</button>
            </div>
            <label class="ut-label" for="csvOutput">结果</label>
            <textarea id="csvOutput" class="ut-input ut-textarea" rows="8" readonly></textarea>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
        </div>`,
        wordcount: `<div class="ut-card">
            <label class="ut-label" for="wcInput">输入文本</label>
            <textarea id="wcInput" class="ut-input ut-textarea" rows="8" oninput="GuYiApp.utility.runWordCount()"></textarea>
            <div id="utilityToolResult" class="ut-results" aria-live="polite"></div>
            <p class="ut-hint">按 300 字/分钟估算阅读时长。</p>
        </div>`
    });

    GuYiApp.utility.runDedupe = function() {
        const raw = document.getElementById("dedupeInput").value || "";
        const before = raw === "" ? 0 : raw.split(/\r?\n/).length;
        let arr = raw.split(/\r?\n/);
        const find = document.getElementById("dedupeFind").value || "";
        const rep = document.getElementById("dedupeReplace").value || "";
        if (find) arr = arr.map(line => line.split(find).join(rep));
        if (document.getElementById("dedupeUnique").checked) {
            const seen = new Set(); const out = [];
            for (const line of arr) { if (seen.has(line)) continue; seen.add(line); out.push(line); }
            arr = out;
        }
        const sort = document.getElementById("dedupeSort").value;
        if (sort === "asc") arr.sort((a,b) => a.localeCompare(b, "zh-Hans-CN"));
        if (sort === "desc") arr.sort((a,b) => b.localeCompare(a, "zh-Hans-CN"));
        const outText = arr.join("\n");
        const field = document.getElementById("dedupeOutput");
        if (field) field.value = outText;
        const after = outText === "" ? 0 : outText.split(/\r?\n/).length;
        setResult(`<div class="ut-message"><i class="ph ph-check-circle"></i><span>行数：${before} → ${after}</span></div>`);
    };

    GuYiApp.utility.csvToJson = function() {
        const input = document.getElementById("csvInput").value || "";
        try {
            const rows = parseCSV(input);
            if (!rows.length) { setResult(error("CSV 为空。")); return; }
            const header = rows[0];
            const data = rows.slice(1).map(r => {
                const o = {};
                header.forEach((h, i) => { o[h] = r[i] != null ? r[i] : ""; });
                return o;
            });
            const out = JSON.stringify(data, null, 2);
            document.getElementById("csvOutput").value = out;
            setResult(info(`已转换 ${data.length} 行。`));
        } catch (e) { setResult(error("CSV 解析失败：" + (e && e.message || e))); }
    };
    GuYiApp.utility.jsonToCsv = function() {
        const input = document.getElementById("csvInput").value || "";
        try {
            const data = JSON.parse(input);
            if (!Array.isArray(data) || !data.length) { setResult(error("JSON 需为非空数组。")); return; }
            const header = Object.keys(data[0]);
            const lines = [header.join(",")];
            for (const row of data) {
                lines.push(header.map(h => csvEscape(row[h])).join(","));
            }
            const out = lines.join("\n");
            document.getElementById("csvOutput").value = out;
            setResult(info(`已转换 ${data.length} 行。`));
        } catch (e) { setResult(error("JSON 解析失败：" + (e && e.message || e))); }
    };
    GuYiApp.utility.downloadCsvJson = function() {
        const text = document.getElementById("csvOutput").value || "";
        if (!text) { setResult(error("没有可下载的内容。")); return; }
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = "converted.txt"; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setResult(info("已下载。"));
    };
    function parseCSV(text) {
        const rows = []; let row = []; let cur = ""; let inQ = false;
        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (inQ) {
                if (ch === '"') {
                    if (text[i+1] === '"') { cur += '"'; i++; } else inQ = false;
                } else cur += ch;
            } else {
                if (ch === '"') inQ = true;
                else if (ch === ',') { row.push(cur); cur = ""; }
                else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ""; }
                else if (ch === '\r') { /* skip */ }
                else cur += ch;
            }
        }
        if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
        return rows.filter(r => r.some(c => String(c).trim() !== ""));
    }
    function csvEscape(v) {
        const s = v == null ? "" : String(v);
        if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
        return s;
    }

    GuYiApp.utility.runWordCount = function() {
        const text = document.getElementById("wcInput").value || "";
        const chars = text.length;
        const han = (text.match(/\p{Script=Han}/gu) || []).length;
        const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter(Boolean).length : 0;
        const words = (text.match(/[a-zA-Z0-9]+/g) || []).length;
        const minutes = chars > 0 ? (chars / 300) : 0;
        const rows = [
            ["总字数", String(chars)],
            ["汉字数", String(han)],
            ["英文单词数", String(words)],
            ["段落数", String(paragraphs)],
            ["预计阅读时长(分钟)", minutes.toFixed(1)]
        ];
        setResult(`<div class="ut-result-grid">${rows.map(([l,v]) => `<div class="ut-result-item"><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`).join("")}</div>`);
    };

    GuYiApp.utilityExtraSetup = (function(orig) {
        return function(tool) {
            if (typeof orig === "function") orig(tool);
            if (tool === "dedupe") GuYiApp.utility.runDedupe();
            if (tool === "wordcount") GuYiApp.utility.runWordCount();
        };
    })(GuYiApp.utilityExtraSetup);

    // expose nothing else
})();


