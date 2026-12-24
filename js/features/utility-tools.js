(function() {
    const TOOL_META = {
        whois: {
            title: "域名 Whois 查询",
            subtitle: "查询域名注册商、注册日期、到期时间、DNS 与状态信息。",
            icon: "ph-globe-hemisphere-west",
            tag: "RDAP / DOMAIN"
        },
        icp: {
            title: "ICP备案查询",
            subtitle: "查询网站域名对应的备案主体、备案号和主体性质。",
            icon: "ph-certificate",
            tag: "MIIT DATA"
        },
        idn: {
            title: "中文域名转码",
            subtitle: "在 Unicode 中文域名与 ASCII Punycode 格式之间互相转换。",
            icon: "ph-translate",
            tag: "IDN / PUNYCODE"
        },
        qr: {
            title: "二维码生成",
            subtitle: "将网址、文字或其他内容转换为可下载的 PNG 二维码。",
            icon: "ph-qr-code",
            tag: "QR CODE"
        },
        watermark: {
            title: "图片文字水印",
            subtitle: "在图片上平铺文字水印，支持批量导出与配置导入导出。",
            icon: "ph-stamp",
            tag: "IMAGE WATERMARK"
        },
        base64: { title: "Base64 编解码", subtitle: "文本与 Base64 互转，支持中文 UTF-8，本地运行。", icon: "ph-code", tag: "BASE64" },
        json: { title: "JSON 工具", subtitle: "JSON 格式化、压缩与校验，本地运行。", icon: "ph-brackets-curly", tag: "JSON" },
        imgzip: { title: "图片压缩转换", subtitle: "压缩图片并转换 JPG/PNG/WebP 格式，本地运行不上传。", icon: "ph-image", tag: "IMAGE COMPRESS" },
        emoji: { title: "Emoji 大全", subtitle: "常用表情符号分类浏览，点击复制。", icon: "ph-smiley", tag: "EMOJI" },
        codeobf: { title: "Python/Shell/PHP 混淆", subtitle: "代码 Base64 封装混淆，本地生成可运行脚本。", icon: "ph-file-code", tag: "CODE OBFUSCATOR" },
        jsbeautify: { title: "JS 美化/反混淆", subtitle: "压缩混淆的 JS 代码格式化展开，本地运行。", icon: "ph-magic-wand", tag: "JS BEAUTIFY" },
        profit: { title: "电商利润/ROI 计算器", subtitle: "输入售价、成本、佣金、运费、退货率与推广花费，实时计算利润与保本指标。", icon: "ph-calculator", tag: "E-COMMERCE ROI" },
        contentcheck: { title: "内容违禁词检测", subtitle: "粘贴笔记/详情/文案全文，按广告法极限词、医疗功效、虚假承诺、导流引流、平台敏感、夸大宣传六类词库检测并标红，本地运行不上传。", icon: "ph-shield-warning", tag: "CONTENT CHECK" },
        title: { title: "标题字数+违禁词检测", subtitle: "按淘宝口径统计标题字数，并检测广告法常见违禁词。", icon: "ph-text-aa", tag: "TITLE CHECK" },
        resize: { title: "主图批量改尺寸", subtitle: "多图居中裁剪缩放为 800×800 或 1600×1600，本地 Canvas 处理。", icon: "ph-crop", tag: "IMAGE RESIZE" },
        fullcut: { title: "跨店满减凑单计算器", subtitle: "多档满减门槛与商品价，计算凑满差额与凑单折扣率。", icon: "ph-shopping-cart", tag: "FULL CUT" },
        stack: { title: "到手价/优惠叠加计算", subtitle: "售价叠加店铺券、平台券、淘金币、红包，计算到手价与让利。", icon: "ph-tag", tag: "STACK PRICE" },
        traffic: { title: "流量目标反推", subtitle: "目标销售额反推访客、点击与推广预算。", icon: "ph-chart-line", tag: "TRAFFIC" },
        titlecombo: { title: "关键词标题组合器", subtitle: "核心词/属性词/场景词组合生成标题，标字数与违禁词。", icon: "ph-text-aa", tag: "TITLE COMBO" },
        restock: { title: "库存补货测算", subtitle: "日均销量与周期测算补货点与建议补货量。", icon: "ph-package", tag: "RESTOCK" },
        collage: { title: "图片拼图/九宫格切图", subtitle: "多图拼一张或单图切 3x3 九宫格，本地 Canvas。", icon: "ph-squares-four", tag: "COLLAGE" },
        colorpick: { title: "图片取色+主色提取", subtitle: "点击取色显示 HEX/RGB，自动提取 5 个主色。", icon: "ph-eyedropper", tag: "COLOR PICK" },
        imgborder: { title: "图片加边框/圆角/阴影", subtitle: "边框、圆角、阴影设置，Canvas 导出 PNG。", icon: "ph-frame-corners", tag: "IMAGE BORDER" },
        dedupe: { title: "文本去重/排序/批量替换", subtitle: "按行去重、排序、查找替换，显示行数变化。", icon: "ph-list-bullets", tag: "TEXT DEDUPE" },
        csvjson: { title: "CSV转JSON与JSON转CSV", subtitle: "粘贴文本互转，可复制下载。", icon: "ph-table", tag: "CSV JSON" },
        wordcount: { title: "字数统计+阅读时长", subtitle: "总字数、汉字数、段落与预计阅读分钟。", icon: "ph-text-t", tag: "WORD COUNT" },
        mortgage: { title: "房贷计算", subtitle: "等额本息/等额本金，月供与总利息。", icon: "ph-house", tag: "MORTGAGE" },
        tax: { title: "个税计算", subtitle: "月薪、五险一金、专项扣除，算应纳税额与到手。", icon: "ph-receipt", tag: "TAX" },
        bmi: { title: "BMI+日期差/倒计时", subtitle: "身高体重 BMI 分级；日期差与倒计时。", icon: "ph-heart", tag: "BMI DATE" },
        toolbox: { title: "时间戳+密码+颜色转换", subtitle: "秒/毫秒互转；密码生成；HEX/RGB/HSL 互转。", icon: "ph-wrench", tag: "TOOLBOX" }
    };
    const IANA_RDAP_BOOTSTRAP = "https://data.iana.org/rdap/dns.json";
    const ICP_API_BASE = "https://icp.cowmc.net/query/web";
    let rdapBootstrapPromise = null;
    let currentTool = "";
    function escapeHTML(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, (ch => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[ch])));
    }
    function escapeRegExp(value) {
        return String(value == null ? "" : value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    function normalizeDomain(value) {
        let input = String(value || "").trim().replace(/[。．｡]/g, ".");
        if (!input) throw new Error("请先输入域名。");
        if (/^https?:\/\//i.test(input)) input = input.replace(/^https?:\/\//i, "");
        if (/[\s/@?#]/.test(input)) throw new Error("请输入纯域名，不要包含路径、账号或查询参数。");
        input = input.replace(/\.$/, "");
        let hostname;
        try {
            hostname = new URL("http://" + input).hostname.toLowerCase();
        } catch (_) {
            throw new Error("域名格式不正确，请检查输入内容。");
        }
        if (!hostname || hostname.length > 253 || !hostname.includes(".")) throw new Error("请输入完整域名，例如 example.com。");
        const labels = hostname.split(".");
        if (labels.some((label => !label || label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)))) {
            throw new Error("域名格式不正确，请检查各级域名。");
        }
        return hostname;
    }
    async function getRdapBootstrap() {
        if (!rdapBootstrapPromise) {
            rdapBootstrapPromise = fetch(IANA_RDAP_BOOTSTRAP, {
                headers: {
                    Accept: "application/json"
                }
            }).then((response => {
                if (!response.ok) throw new Error("无法读取 IANA RDAP 注册表。");
                return response.json();
            })).catch((error => {
                rdapBootstrapPromise = null;
                throw error;
            }));
        }
        return rdapBootstrapPromise;
    }
    function findRdapBase(bootstrap, domain) {
        const matches = [];
        (bootstrap.services || []).forEach((service => {
            const suffixes = service[0] || [];
            const urls = service[1] || [];
            suffixes.forEach((suffix => {
                const normalizedSuffix = String(suffix).toLowerCase();
                if (domain === normalizedSuffix || domain.endsWith("." + normalizedSuffix)) {
                    const https = urls.find((url => /^https:\/\//i.test(url)));
                    if (https) matches.push({
                        suffix: normalizedSuffix,
                        base: https
                    });
                }
            }));
        }));
        matches.sort(((a, b) => b.suffix.length - a.suffix.length));
        return matches.length ? matches[0].base : "";
    }
    function eventValue(events, actionNames) {
        const event = (events || []).find((item => actionNames.includes(String(item.eventAction || "").toLowerCase())));
        if (!event || !event.eventDate) return "—";
        const date = new Date(event.eventDate);
        return Number.isNaN(date.getTime()) ? event.eventDate : date.toLocaleString("zh-CN", {
            hour12: false
        });
    }
    function entityName(entity) {
        const vcard = entity && entity.vcardArray && entity.vcardArray[1];
        if (!Array.isArray(vcard)) return "";
        const item = vcard.find((row => [ "fn", "org" ].includes(String(row[0]).toLowerCase())));
        if (!item) return "";
        const value = item[3];
        return Array.isArray(value) ? value.join(" ") : String(value || "");
    }
    const DOMAIN_STATUS_LABELS = {
        ok: "正常（域名状态正常）",
        active: "正常（域名处于活动状态）",
        inactive: "未激活（通常表示尚未配置 DNS）",
        locked: "已锁定",
        unlocked: "未锁定",
        clientdeleteprohibited: "客户端禁止删除",
        clienthold: "客户端暂停解析",
        clientrenewprohibited: "客户端禁止续费",
        clienttransferprohibited: "客户端禁止转移注册商",
        clientupdateprohibited: "客户端禁止修改域名信息",
        serverdeleteprohibited: "注册局禁止删除",
        serverhold: "注册局暂停解析",
        serverrenewprohibited: "注册局禁止续费",
        servertransferprohibited: "注册局禁止转移注册商",
        serverupdateprohibited: "注册局禁止修改域名信息",
        pendingcreate: "等待创建",
        pendingrenew: "等待续费",
        pendingtransfer: "等待转移",
        pendingupdate: "等待更新",
        pendingdelete: "等待删除",
        pendingrestore: "等待恢复",
        pendingverification: "等待验证",
        redemptionperiod: "赎回期（域名已到期，可向注册商申请赎回）",
        addperiod: "新注册宽限期",
        autorenewperiod: "自动续费宽限期",
        renewperiod: "续费宽限期",
        transferperiod: "转移宽限期",
        associated: "已关联",
        validated: "已验证",
        renewprohibited: "禁止续费",
        transferprohibited: "禁止转移注册商",
        deleteprohibited: "禁止删除",
        updateprohibited: "禁止修改域名信息"
    };
    function translateDomainStatus(status) {
        const raw = String(status == null ? "" : status).trim();
        if (!raw) return "";
        const key = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
        const label = DOMAIN_STATUS_LABELS[key];
        return label || "其他状态（可在下方原始 JSON 中查看）";
    }
    function whoisResultHTML(domain, data, rdapUrl) {
        const entities = Array.isArray(data.entities) ? data.entities : [];
        let registrar = "";
        for (const entity of entities) {
            if ((entity.roles || []).includes("registrar")) {
                registrar = entityName(entity);
                if (!registrar && Array.isArray(entity.publicIds)) {
                    const id = entity.publicIds.find((item => /IANA Registrar ID/i.test(item.type || "")));
                    if (id) registrar = "IANA Registrar ID: " + id.identifier;
                }
                if (registrar) break;
            }
        }
        const nameservers = (data.nameservers || []).map((item => item.ldhName || item.unicodeName || "")).filter(Boolean);
        const statuses = (data.status || []).map(translateDomainStatus).filter(Boolean).join("\n");
        const rows = [ [ "查询域名", domain ], [ "注册商", registrar || "注册局未公开" ], [ "注册时间", eventValue(data.events, [ "registration", "registered" ]) ], [ "更新时间", eventValue(data.events, [ "last changed", "last update of rdap database" ]) ], [ "到期时间", eventValue(data.events, [ "expiration", "expiry" ]) ], [ "域名状态", statuses || "—" ], [ "DNS 服务器", nameservers.length ? nameservers.join("\n") : "—" ] ];
        return `<div class="ut-result-top"><div><span class="ut-kicker">查询完成</span><h2>${escapeHTML(domain)}</h2><p>注册信息由对应域名注册局的 RDAP 服务返回。</p></div><a class="ut-text-link" href="${escapeHTML(rdapUrl)}" target="_blank" rel="noopener noreferrer">打开 RDAP 原始记录 ↗</a></div>\n            <div class="ut-result-grid">${rows.map((([label, value]) => `<div class="ut-result-item"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`)).join("")}</div>\n            <details class="ut-raw"><summary>查看原始 JSON</summary><pre id="whoisRawJson"></pre></details>`;
    }
    function getICPRecords(payload) {
        let data = payload && (payload.params !== undefined ? payload.params : payload.data !== undefined ? payload.data : payload.list);
        if (data && !Array.isArray(data) && typeof data === "object") {
            if (Array.isArray(data.list)) data = data.list; else if (Array.isArray(data.records)) data = data.records; else if (Array.isArray(data.rows)) data = data.rows; else if (Array.isArray(data.data)) data = data.data;
        }
        if (Array.isArray(data)) return data.filter((item => item && typeof item === "object"));
        if (data && typeof data === "object") return [ data ];
        return [];
    }
    function firstValue(object, names) {
        const keys = Object.keys(object || {});
        for (const name of names) {
            const found = keys.find((key => key.toLowerCase() === name.toLowerCase()));
            if (found && object[found] != null && object[found] !== "") return object[found];
        }
        return "";
    }
    function renderICPRecord(record, index) {
        const company = firstValue(record, [ "unitName", "company", "unit", "主办单位", "主办单位名称" ]);
        const subjectType = firstValue(record, [ "natureName", "type", "subjectType", "主体性质", "性质" ]);
        const mainNo = firstValue(record, [ "mainLicence", "mainLicense", "icp_main", "mainIcp", "主体备案号" ]);
        const siteNo = firstValue(record, [ "serviceLicence", "serviceLicense", "icp", "备案号", "网站备案号" ]);
        const domain = firstValue(record, [ "domain", "website", "host", "域名" ]);
        const updateTime = firstValue(record, [ "updateRecordTime", "updateTime", "time", "审核时间", "更新时间" ]);
        const known = [ [ "域名", domain ], [ "主办单位", company ], [ "主体性质", subjectType ], [ "主体备案号", mainNo ], [ "网站备案号", siteNo ], [ "审核/更新时间", updateTime ] ].filter((([, value]) => value !== "" && value != null));
        const knownKeys = new Set([ "unitname", "company", "unit", "主办单位", "主办单位名称", "naturename", "type", "subjecttype", "主体性质", "性质", "mainlicence", "mainlicense", "icp_main", "mainicp", "主体备案号", "servicelicence", "servicelicense", "icp", "备案号", "网站备案号", "domain", "website", "host", "域名", "updaterecordtime", "updatetime", "time", "审核时间", "更新时间" ]);
        const extras = Object.entries(record).filter((([key, value]) => value != null && value !== "" && !knownKeys.has(key.toLowerCase())));
        return `<article class="ut-icp-record"><div class="ut-record-index">备案记录 ${index + 1}</div><div class="ut-result-grid">${known.map((([label, value]) => `<div class="ut-result-item"><span>${escapeHTML(label)}</span><strong>${escapeHTML(Array.isArray(value) ? value.join("、") : value)}</strong></div>`)).join("")}${extras.slice(0, 6).map((([key, value]) => `<div class="ut-result-item"><span>${escapeHTML(key)}</span><strong>${escapeHTML(typeof value === "object" ? JSON.stringify(value) : value)}</strong></div>`)).join("")}</div></article>`;
    }
    function decodePunycode(input) {
        const base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700, initialBias = 72, initialN = 128;
        const output = [];
        const basic = input.lastIndexOf("-");
        let index = 0, n = initialN, i = 0, bias = initialBias;
        if (basic >= 0) {
            for (let j = 0; j < basic; j++) output.push(input.charCodeAt(j));
            index = basic + 1;
        }
        function digit(code) {
            if (code >= 48 && code <= 57) return code - 22;
            if (code >= 65 && code <= 90) return code - 65;
            if (code >= 97 && code <= 122) return code - 97;
            return base;
        }
        function adapt(delta, points, first) {
            delta = first ? Math.floor(delta / damp) : Math.floor(delta / 2);
            delta += Math.floor(delta / points);
            let k = 0;
            const limit = Math.floor((base - tMin) * tMax / 2);
            while (delta > limit) {
                delta = Math.floor(delta / (base - tMin));
                k += base;
            }
            return k + Math.floor((base - tMin + 1) * delta / (delta + skew));
        }
        while (index < input.length) {
            const oldI = i;
            let weight = 1;
            for (let k = base; ;k += base) {
                if (index >= input.length) throw new Error("Punycode 编码无效。");
                const d = digit(input.charCodeAt(index++));
                if (d >= base) throw new Error("Punycode 编码包含非法字符。");
                const maxInt = Number.MAX_SAFE_INTEGER || 9007199254740991;
                if (d > Math.floor((maxInt - i) / weight)) throw new Error("Punycode 数值溢出。");
                i += d * weight;
                const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
                if (d < t) break;
                const factor = base - t;
                if (weight > Math.floor(maxInt / factor)) throw new Error("Punycode 数值溢出。");
                weight *= factor;
            }
            const outLength = output.length + 1;
            bias = adapt(i - oldI, outLength, oldI === 0);
            n += Math.floor(i / outLength);
            i %= outLength;
            output.splice(i, 0, n);
            i += 1;
        }
        return String.fromCodePoint.apply(String, output);
    }
    function toUnicodeDomain(asciiDomain) {
        return asciiDomain.split(".").map((label => {
            if (!label.toLowerCase().startsWith("xn--")) return label;
            try {
                return decodePunycode(label.slice(4));
            } catch (_) {
                return label;
            }
        })).join(".");
    }
    function domainToASCII(value) {
        const normalized = String(value || "").trim().replace(/[。．｡]/g, ".").replace(/\.$/, "");
        if (!normalized) throw new Error("请输入域名。");
        if (/[\s/@?#]/.test(normalized)) throw new Error("请输入纯域名，不要包含路径或查询参数。");
        let result;
        try {
            result = new URL("http://" + normalized).hostname.toLowerCase();
        } catch (_) {
            throw new Error("域名格式不正确，请检查输入内容。");
        }
        if (!result.includes(".") || result.length > 253 || result.split(".").some((label => !label || label.length > 63))) throw new Error("请输入完整且有效的域名。");
        return result;
    }
    function getPage() {
        return document.getElementById("utilityToolsPage");
    }
    function getResult() {
        return document.getElementById("utilityToolResult");
    }
    function setResult(html) {
        const result = getResult();
        if (result) result.innerHTML = html;
    }
    function setBusy(buttonId, busy, busyText) {
        const button = document.getElementById(buttonId);
        if (!button) return;
        if (busy) {
            button.dataset.originalHTML = button.innerHTML;
            button.disabled = true;
            button.innerHTML = `<i class="ph ph-spinner-gap ut-spin"></i>${escapeHTML(busyText || "查询中...")}`;
        } else {
            button.disabled = false;
            button.innerHTML = button.dataset.originalHTML || '<i class="ph ph-magnifying-glass"></i>开始查询';
        }
    }
    function errorHTML(message) {
        return `<div class="ut-message ut-error"><i class="ph ph-warning-circle"></i><span>${escapeHTML(message)}</span></div>`;
    }
    function infoHTML(message) {
        return `<div class="ut-message"><i class="ph ph-info"></i><span>${escapeHTML(message)}</span></div>`;
    }
    const FORBIDDEN_TITLE_WORDS = [
        "最", "第一", "国家级", "顶级", "极致", "唯一", "首选", "销量冠军", "100%", "永久", "绝对",
        "最佳", "最大", "最强", "最低", "最高", "全网最低", "史上最低", "第一品牌", "No.1", "万能",
        "顶级品质", "绝对正品", "永久有效", "100%纯", "第一选择", "极致体验", "国家级品质", "顶级享受",
        "销量第一", "全网第一", "行业第一", "全国第一", "独家", "仅此一家", "秒杀", "顶级工艺", "绝对超值"
    ];
    const CONTENT_WORDS = {"广告法极限词": ["最", "第一", "国家级", "顶级", "极致", "唯一", "首选", "销量冠军", "100%", "永久", "绝对", "最佳", "最大", "最强", "最低价", "最高", "全网最低", "史上最低", "第一品牌", "No.1", "万能", "独家", "仅此一家", "全网第一", "行业第一", "全国第一", "销量第一", "世界级", "全球首发", "全国首创", "填补空白", "前无古人", "绝无仅有", "史无前例", "无与伦比", "登峰造极", "极品", "至尊", "王者", "冠军", "销量之王", "人气之王", "口碑之王", "镇店之宝", "必买", "必备神器", "闭眼入", "错过后悔", "最后一天", "限时秒杀", "清仓甩卖", "跳楼价", "白菜价", "免费送", "0元购", "一折", "骨折价"], "医疗功效词": ["治疗", "治愈", "根治", "疗效", "药效", "消炎", "杀菌", "抗菌", "抗病毒", "排毒", "detox", "瘦身", "减肥", "燃脂", "丰胸", "壮阳", "补肾", "生发", "祛斑", "祛痘", "美白针", "抗衰老", "逆龄", "返老还童", "延年益寿", "包治百病", "祖传秘方", "偏方", "神药", "特效药", "处方", "临床验证", "医生推荐", "医院同款", "药妆", "械字号", "消字号", "降血压", "降血糖", "降血脂", "软化血管", "疏通经络", "活血化瘀", "调理内分泌", "增强免疫力", "提高抵抗力", "抗癌", "防癌", "抑制肿瘤", "杀死癌细胞", "无副作用", "纯天然无添加", "食品级安全", "孕妇可用", "婴儿可用", "敏感肌专用", "修复屏障", "淡化细纹", "紧致提拉", "去皱", "除皱", "溶脂", "抽脂", "埋线", "微整", "玻尿酸", "水光针", "瘦脸针"], "虚假承诺词": ["保证", "包过", "包会", "包就业", "包分配", "保过", "稳赚", "躺赚", "月入过万", "日赚", "轻松赚钱", "零风险", "无风险", "保本保息", "稳赚不赔", "一夜暴富", "财务自由", "保证收益", "年化收益", "翻倍", "暴富", "致富经", "赚钱秘籍", "内部消息", "内幕", "独家秘方", "快速致富", "兼职赚钱", "刷单", "刷信誉", "刷销量", "刷好评", "好评返现", "晒图返现", "五星好评返", "返现", "红包返", "加微信返", "私下交易", "线下交易", "站外交易", "绕过平台", "逃单", "免单", "全额退款保证", "假一赔十", "假一罚十", "正品保证", "官方认证", "权威认证", "国家认证", "质量免检", "免检产品"], "导流引流词": ["加微信", "加V", "加v信", "微信号", "薇信", "威信", "vx", "VX", "QQ号", "加QQ", "加qq", "私聊", "私信我", "进群", "加群", "扫码进群", "二维码", "淘宝搜索", "复制淘口令", "淘口令", "打开支付宝", "复制链接", "点击链接", "外部链接", "官网购买", "线下购买", "实体店购买", "电话订购", "拨打电话", "联系电话", "手机号", "加我好友", "主页有链接", "评论区见", "置顶评论", "私信领取", "免费领取", "点击领取", "扫码领取", "关注公众号", "公众号", "小程序搜索", "抖音搜索", "快手搜索", "小红书搜索", "B站搜索", "微博搜索", "百度搜索", "谷歌搜索"], "平台敏感词": ["小红书", "抖音", "快手", "淘宝", "天猫", "京东", "拼多多", "闲鱼", "转转", "得物", "唯品会", "苏宁", "美团", "饿了么", "大众点评", "知乎", "微博", "B站", "哔哩哔哩", "微信", "支付宝", "云闪付", "银行卡转账", "私下转账", "货到付款", "先款后货", "代购", "代充", "代刷", "代练", "外挂", "破解版", "盗版", "翻墙", "VPN", "梯子", "科学上网", "成人用品", "情趣", "赌博", "博彩", "彩票预测", "六合彩", "时时彩", "网贷", "套现", "花呗套现", "信用卡套现", "高利贷", "裸贷", "校园贷", "刷流水", "洗钱", "发票代开", "代开发票", "办证", "假证", "代考", "替考", "论文代写", "代写论文", "降重", "查重包过"], "夸大宣传词": ["神器", "黑科技", "高科技", "革命性", "颠覆性", "划时代", "里程碑", "奇迹", "神奇", "惊人效果", "立竿见影", "一次见效", "三天见效", "七天见效", "快速见效", "瞬间", "秒变", "一秒", "魔法", "魔力", "超强", "超凡", "卓越", "完美", "无可挑剔", "天花板", "天花板级别", "封神", "YYDS", "yyds", "绝绝子", "宝藏", "种草", "拔草", "安利", "墙裂推荐", "强烈推荐", "吐血推荐", "良心推荐", "闭眼买", "无脑入", "冲就完了", "买它", "必入", "人手一个", "人手必备", "全网都在用", "明星同款", "网红同款", "博主同款", "达人推荐", "专家推荐", "权威推荐"]};
    const utility = {
        render(tool) {
            if (!TOOL_META[tool]) return;
            currentTool = tool;
            const page = getPage();
            if (!page) return;
            const meta = TOOL_META[tool];
            if (tool === "watermark") {
                if (GuYiApp.watermarkTool) GuYiApp.watermarkTool.render(page, meta);
                else page.innerHTML = `<div class="ut-shell"><div class="ut-message ut-error"><i class="ph ph-warning-circle"></i><span>图片水印模块未加载，请刷新页面后重试。</span></div></div>`;
                return;
            }
            const panels = {
                whois: `<div class="ut-card"><label class="ut-label" for="whoisDomain">域名</label><div class="ut-input-row"><input id="whoisDomain" class="ut-input" type="text" autocomplete="url" placeholder="例如 example.com"><button id="whoisQueryBtn" class="ut-primary" type="button" data-action="utility:lookupWhois"><i class="ph ph-magnifying-glass"></i>查询 Whois</button></div><p class="ut-hint">基于 IANA RDAP 引导注册表定位权威 RDAP 服务器。部分注册局可能不提供公开 RDAP 服务。</p><div id="utilityToolResult" class="ut-results" aria-live="polite"></div></div>`,
                icp: `<div class="ut-card"><label class="ut-label" for="icpDomain">网站域名</label><div class="ut-input-row"><input id="icpDomain" class="ut-input" type="text" autocomplete="url" placeholder="例如 baidu.com"><button id="icpQueryBtn" class="ut-primary" type="button" data-action="utility:lookupICP"><i class="ph ph-magnifying-glass"></i>查询备案</button></div><p class="ut-hint">域名会发送至第三方查询服务，按服务方规则限流。查询结果仅供参考；接口异常或无匹配记录不等于官方确认未备案。</p><div id="utilityToolResult" class="ut-results" aria-live="polite"></div><div class="ut-provider-note">第三方查询服务：<a href="https://icp.cowmc.net/" target="_blank" rel="noopener noreferrer">icp.cowmc.net ↗</a><span class="ut-provider-separator"> · </span>官方核验：<a href="https://beian.miit.gov.cn/#/Integrated/index" target="_blank" rel="noopener noreferrer">工信部 ICP 备案查询 ↗</a></div></div>`,
                idn: `<div class="ut-card"><label class="ut-label" for="idnInput">输入中文域名或 Punycode</label><input id="idnInput" class="ut-input" type="text" placeholder="例如：你好.中国 或 xn--6qq79v.xn--fiqs8s"><div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:convertIDN"><i class="ph ph-arrows-left-right"></i>开始转换</button><button class="ut-secondary" type="button" data-action="utility:fillIDNSample">填入示例</button></div><div class="ut-output-group"><div><label class="ut-label" for="idnASCII">ASCII / Punycode</label><div class="ut-output-row"><input id="idnASCII" class="ut-input ut-mono" type="text" readonly placeholder="转换结果会显示在这里"><button type="button" class="ut-copy" data-action="utility:copyField:idnASCII" aria-label="复制 ASCII 域名"><i class="ph ph-copy"></i></button></div></div><div><label class="ut-label" for="idnUnicode">Unicode / 中文域名</label><div class="ut-output-row"><input id="idnUnicode" class="ut-input" type="text" readonly placeholder="转换结果会显示在这里"><button type="button" class="ut-copy" data-action="utility:copyField:idnUnicode" aria-label="复制 Unicode 域名"><i class="ph ph-copy"></i></button></div></div></div><div id="utilityToolResult" class="ut-results" aria-live="polite"></div><p class="ut-hint">转码在当前浏览器本地完成，不会上传域名内容。域名注册、解析和可用性不由转码结果保证。</p></div>`,
                qr: `<div class="ut-card"><label class="ut-label" for="qrContent">二维码内容</label><textarea id="qrContent" class="ut-input ut-textarea" rows="4" placeholder="输入网址、文字、联系方式或其他内容..."></textarea><p class="ut-hint ut-qr-content-hint">内容越长，二维码小方块通常越多；想让图案简单些，建议使用短网址或精简文字。</p><div class="ut-qr-options"><div class="ut-qr-level-field"><label class="ut-label" for="qrLevel">容错等级</label><select id="qrLevel" class="ut-input"><option value="L" selected>低（L · 约 7%）</option><option value="M">标准（M · 约 15%）</option><option value="Q">较高（Q · 约 25%）</option><option value="H">最高（H · 约 30%）</option></select><p class="ut-hint">默认低容错，点阵更简洁；需要二维码被遮挡或污损后仍能识别时，再调高等级。</p></div><div><label class="ut-label" for="qrForeground">前景色</label><input id="qrForeground" class="ut-color" type="color" value="#111827"></div><div><label class="ut-label" for="qrBackground">背景色</label><input id="qrBackground" class="ut-color" type="color" value="#ffffff"></div></div><div class="ut-form-actions"><button id="qrGenerateBtn" class="ut-primary" type="button" data-action="utility:generateQR"><i class="ph ph-qr-code"></i>生成二维码</button><button id="qrDownloadBtn" class="ut-secondary" type="button" data-action="utility:downloadQR" disabled><i class="ph ph-download-simple"></i>下载 PNG</button></div><div class="ut-qr-preview-wrap"><div id="qrPreview" class="ut-qr-preview"><span class="ut-qr-placeholder">生成后的二维码会显示在这里</span></div></div><div id="utilityToolResult" class="ut-results" aria-live="polite"></div><p class="ut-hint">二维码在浏览器本地生成，内容不会上传。下载后建议先用手机扫码测试，再正式使用。</p></div>`,
                base64: `<div class="ut-card"><label class="ut-label">输入文本或 Base64</label><textarea id="b64Input" class="ut-input ut-textarea" rows="6"></textarea><div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:b64Encode">编码</button><button class="ut-secondary" type="button" data-action="utility:b64Decode">解码</button></div><label class="ut-label">结果</label><textarea id="b64Output" class="ut-input ut-textarea" rows="6" readonly></textarea><div class="ut-form-actions"><button class="ut-secondary" type="button" data-action="utility:copyField:b64Output">复制结果</button></div><div id="utilityToolResult" class="ut-results"></div></div>`,
                json: `<div class="ut-card"><label class="ut-label">JSON 输入</label><textarea id="jsonInput" class="ut-input ut-textarea" rows="10" placeholder='{"a":1}'></textarea><div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:jsonFormat">格式化</button><button class="ut-secondary" type="button" data-action="utility:jsonMinify">压缩</button><button class="ut-secondary" type="button" data-action="utility:copyField:jsonOutput">复制结果</button></div><label class="ut-label">结果</label><textarea id="jsonOutput" class="ut-input ut-textarea" rows="10" readonly></textarea><div id="utilityToolResult" class="ut-results"></div></div>`,
                imgzip: `<div class="ut-card"><label class="ut-label">选择图片</label><input id="imgFile" class="ut-input" type="file" accept="image/*"><div class="ut-qr-options"><div><label class="ut-label">输出格式</label><select id="imgFormat" class="ut-input"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div><div><label class="ut-label">质量 0.1-1</label><input id="imgQuality" class="ut-input" type="number" min="0.1" max="1" step="0.05" value="0.8"></div><div><label class="ut-label">最大宽度(0原图)</label><input id="imgMaxW" class="ut-input" type="number" min="0" value="1920"></div></div><div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:imgCompress">压缩转换</button></div><div id="imgPreview"></div><div id="utilityToolResult" class="ut-results"></div></div>`,
                emoji: `<div class="ut-card"><div id="emojiGrid" style="font-size:28px;line-height:1.9;word-break:break-all"></div><div id="utilityToolResult" class="ut-results"></div><p class="ut-hint">点击任意表情复制。</p></div>`,
                codeobf: `<div class="ut-card"><label class="ut-label">语言</label><select id="obfLang" class="ut-input"><option value="python">Python</option><option value="shell">Shell</option><option value="php">PHP</option></select><label class="ut-label">源代码</label><textarea id="obfInput" class="ut-input ut-textarea" rows="10"></textarea><div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:codeObfuscate">混淆</button><button class="ut-secondary" type="button" data-action="utility:copyField:obfOutput">复制结果</button></div><label class="ut-label">结果</label><textarea id="obfOutput" class="ut-input ut-textarea" rows="8" readonly></textarea><div id="utilityToolResult" class="ut-results"></div></div>`,
                jsbeautify: `<div class="ut-card"><label class="ut-label">JS 代码</label><textarea id="jsInput" class="ut-input ut-textarea" rows="12"></textarea><div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:jsBeautify">美化展开</button><button class="ut-secondary" type="button" data-action="utility:copyField:jsOutput">复制结果</button></div><label class="ut-label">结果</label><textarea id="jsOutput" class="ut-input ut-textarea" rows="12" readonly></textarea><div id="utilityToolResult" class="ut-results"></div></div>`,

                            profit: `<div class="ut-card"><div class="ut-qr-options"><div><label class="ut-label" for="profitPrice">售价</label><input id="profitPrice" class="ut-input" type="number" min="0" step="0.01" value="99" oninput="GuYiApp.utility.calcProfit()"></div><div><label class="ut-label" for="profitCost">商品成本</label><input id="profitCost" class="ut-input" type="number" min="0" step="0.01" value="40" oninput="GuYiApp.utility.calcProfit()"></div><div><label class="ut-label" for="profitCommission">平台佣金扣点%</label><input id="profitCommission" class="ut-input" type="number" min="0" max="100" step="0.1" value="5" oninput="GuYiApp.utility.calcProfit()"></div><div><label class="ut-label" for="profitShipping">运费</label><input id="profitShipping" class="ut-input" type="number" min="0" step="0.01" value="8" oninput="GuYiApp.utility.calcProfit()"></div><div><label class="ut-label" for="profitReturn">退货率%</label><input id="profitReturn" class="ut-input" type="number" min="0" max="100" step="0.1" value="3" oninput="GuYiApp.utility.calcProfit()"></div><div><label class="ut-label" for="profitAd">单均推广花费</label><input id="profitAd" class="ut-input" type="number" min="0" step="0.01" value="10" oninput="GuYiApp.utility.calcProfit()"></div></div><div id="profitResult" class="ut-results" aria-live="polite"></div><p class="ut-hint">实时计算；百分比范围 0-100，空值/负数/非法数字会提示错误，分母≤0 显示无法计算。</p></div>`,
                title: `<div class="ut-card"><label class="ut-label" for="titleInput">粘贴宝贝标题</label><textarea id="titleInput" class="ut-input ut-textarea" rows="4" placeholder="输入或粘贴标题..." oninput="GuYiApp.utility.checkTitle()"></textarea><div id="titleStats" class="ut-results" aria-live="polite"></div><div id="titleForbidden" class="ut-results" aria-live="polite"></div><div id="titleHighlight" class="ut-results" aria-live="polite"></div><p class="ut-hint">字符数按淘宝口径：汉字计 1，字母/数字计 0.5；标题建议不超过 60。违禁词命中会在原文中标红并列出。</p></div>`,
                contentcheck: `<div class="ut-card"><label class="ut-label" for="contentInput">粘贴要检测的全文（笔记/详情页/朋友圈文案）</label><textarea id="contentInput" class="ut-input ut-textarea" rows="10" placeholder="把全文粘贴进来，自动检测六类违禁词并标红..."></textarea><div class="ut-form-actions"><button class="ut-primary" type="button" onclick="GuYiApp.utility.checkContent()"><i class="ph ph-shield-warning"></i>立即检测</button><button class="ut-secondary" type="button" onclick="GuYiApp.utility.cleanContent()">一键删除违禁词</button><button class="ut-secondary" type="button" onclick="GuYiApp.utility.copyField('contentClean')">复制净化版</button></div><div id="contentStats" class="ut-results" aria-live="polite"></div><div id="contentHits" class="ut-results" aria-live="polite"></div><label class="ut-label">标红预览</label><div id="contentHighlight" class="ut-results"></div><label class="ut-label">净化版（删除命中词后）</label><textarea id="contentClean" class="ut-input ut-textarea" rows="6" readonly></textarea><p class="ut-hint">词库为本地六类常用违禁/敏感词（广告法极限词、医疗功效、虚假承诺、导流引流、平台敏感、夸大宣传），检测全在浏览器本地完成不上传；平台规则常变，结果仅供自查参考。</p></div>`,
                resize: `<div class="ut-card"><label class="ut-label">选择图片（可多选）</label><input id="resizeFiles" class="ut-input" type="file" accept="image/*" multiple><label class="ut-label" for="resizeSize">目标尺寸</label><select id="resizeSize" class="ut-input"><option value="800">800×800</option><option value="1600">1600×1600</option></select><div class="ut-form-actions"><button class="ut-primary" type="button" data-action="utility:resizeImages"><i class="ph ph-crop"></i>处理并下载</button></div><div id="resizePreview" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin-top:12px"></div><div id="utilityToolResult" class="ut-results" aria-live="polite"></div><p class="ut-hint">居中裁剪缩放，处理全在本地 Canvas；多图时打包为 ZIP 下载，单图直接下载。</p></div>`
};
            page.innerHTML = `<div class="ut-shell"><header class="ut-heading"><div class="ut-heading-main"><div class="ut-heading-icon"><i class="ph ${meta.icon}"></i></div><div><div class="ut-kicker">${escapeHTML(meta.tag)}</div><h1>${escapeHTML(meta.title)}</h1><p>${escapeHTML(meta.subtitle)}</p></div></div><button type="button" class="ut-back" data-action="ui:returnToEditor"><i class="ph ph-arrow-left"></i>返回工作台</button></header>${panels[tool] || (GuYiApp.utilityPanels && GuYiApp.utilityPanels[tool]) || `<div class=\"ut-card\"><div class=\"ut-message ut-error\"><i class=\"ph ph-warning-circle\"></i><span>工具面板未加载。</span></div></div>`}</div>`;
            if (tool === "emoji") this.renderEmoji();
            if (tool === "whois") this.bindEnter("whoisDomain", (() => this.lookupWhois()));
            if (tool === "icp") this.bindEnter("icpDomain", (() => this.lookupICP()));
            if (tool === "idn") this.bindEnter("idnInput", (() => this.convertIDN()));
            if (tool === "qr") this.bindEnter("qrContent", (() => this.generateQR()), true);
            if (tool === "profit") this.calcProfit();
            if (tool === "title") this.checkTitle();
            if (tool === "contentcheck") { const ci=document.getElementById("contentInput"); if(ci) ci.addEventListener("input",()=>this.checkContent()); this.checkContent(); }
            if (typeof GuYiApp.utilityExtraSetup === "function") GuYiApp.utilityExtraSetup(tool);
        },
        bindEnter(id, callback, multiline) {
            const field = document.getElementById(id);
            if (!field) return;
            field.addEventListener("keydown", (event => {
                if (event.key === "Enter" && (!multiline || event.ctrlKey || event.metaKey)) {
                    event.preventDefault();
                    callback.call(this);
                }
            }));
        },
        async lookupWhois() {
            const input = document.getElementById("whoisDomain");
            if (!input) return;
            let domain;
            try {
                domain = normalizeDomain(input.value);
            } catch (error) {
                setResult(errorHTML(error.message));
                return;
            }
            setBusy("whoisQueryBtn", true, "正在查询...");
            setResult(infoHTML("正在定位该域名的 RDAP 注册服务并读取注册数据..."));
            let rdapUrl = "";
            try {
                const bootstrap = await getRdapBootstrap();
                if (currentTool !== "whois") return;
                const base = findRdapBase(bootstrap, domain);
                if (!base) throw new Error(`IANA RDAP 注册表中没有找到 .${domain.split(".").pop()} 对应的服务。当前查询工具无法直接连接传统 WHOIS TCP 服务器；可改用公开 Whois 查询页面。`);
                const rdapBase = base.replace(/\/+$/, "");
                let queryDomain = domain;
                let response = null;
                while (queryDomain.split(".").length >= 2) {
                    rdapUrl = rdapBase + "/domain/" + encodeURIComponent(queryDomain);
                    response = await fetch(rdapUrl, {
                        headers: {
                            Accept: "application/rdap+json, application/json"
                        }
                    });
                    if (response.ok || response.status !== 404 || queryDomain.split(".").length === 2) break;
                    queryDomain = queryDomain.split(".").slice(1).join(".");
                }
                if (!response || !response.ok) {
                    let message = `RDAP 服务返回 HTTP ${response ? response.status : "未知"}。`;
                    try {
                        const problem = await response.json();
                        if (problem.title || problem.description) message += " " + (problem.title || problem.description);
                    } catch (_) {}
                    throw new Error(message);
                }
                const data = await response.json();
                if (currentTool !== "whois") return;
                const result = getResult();
                if (result) {
                    result.innerHTML = whoisResultHTML(queryDomain, data, rdapUrl);
                    const raw = document.getElementById("whoisRawJson");
                    if (raw) raw.textContent = JSON.stringify(data, null, 2);
                }
            } catch (error) {
                if (currentTool !== "whois") return;
                const fallback = `https://www.whois.com/whois/${encodeURIComponent(domain)}`;
                setResult(`${errorHTML(error.message || "Whois 查询失败。")}<div class="ut-fallback-link"><a href="${fallback}" target="_blank" rel="noopener noreferrer">改用 Whois.com 查询 ${escapeHTML(domain)} ↗</a></div>`);
            } finally {
                setBusy("whoisQueryBtn", false);
            }
        },
        async lookupICP() {
            const input = document.getElementById("icpDomain");
            if (!input) return;
            let domain;
            try {
                domain = normalizeDomain(input.value);
            } catch (error) {
                setResult(errorHTML(error.message));
                return;
            }
            setBusy("icpQueryBtn", true, "正在查询...");
            setResult(infoHTML("正在请求第三方 ICP 查询服务，请稍候..."));
            try {
                const url = new URL(ICP_API_BASE);
                url.searchParams.set("search", domain);
                url.searchParams.set("pageNum", "1");
                url.searchParams.set("pageSize", "10");
                const response = await fetch(url.toString(), {
                    headers: {
                        Accept: "application/json"
                    }
                });
                if (currentTool !== "icp") return;
                let payload;
                try {
                    payload = await response.json();
                } catch (_) {
                    throw new Error("查询服务没有返回有效 JSON，可能暂时不可用。");
                }
                if (response.status === 429 || payload.code === 429) throw new Error("查询过于频繁，已触发服务方的频率限制，请稍后再试。");
                if (!response.ok) throw new Error(`查询服务返回 HTTP ${response.status}。`);
                if (payload.code != null && ![ 200, "200", 0, "0" ].includes(payload.code)) {
                    throw new Error(payload.message || payload.msg || `查询服务返回错误码 ${payload.code}。`);
                }
                const records = getICPRecords(payload);
                if (!records.length) {
                    setResult(`<div class="ut-message"><i class="ph ph-info"></i><span>接口请求成功，但没有返回匹配备案记录。此结果不等于工信部官方确认“未备案”。</span></div>`);
                    return;
                }
                setResult(`<div class="ut-result-top"><div><span class="ut-kicker">查询完成</span><h2>${escapeHTML(domain)}</h2><p>服务返回 ${records.length} 条记录</p></div><span class="ut-record-count">${records.length} 条</span></div>${records.map(renderICPRecord).join("")}<details class="ut-raw"><summary>查看接口原始 JSON</summary><pre id="icpRawJson"></pre></details>`);
                const raw = document.getElementById("icpRawJson");
                if (raw) raw.textContent = JSON.stringify(payload, null, 2);
            } catch (error) {
                if (currentTool !== "icp") return;
                const provider = "https://icp.cowmc.net/";
                setResult(`${errorHTML(error.message || "ICP备案查询失败。")}<div class="ut-fallback-link"><a href="${provider}" target="_blank" rel="noopener noreferrer">打开 ICP 查询服务 ↗</a></div>`);
            } finally {
                setBusy("icpQueryBtn", false);
            }
        },
        convertIDN() {
            const input = document.getElementById("idnInput");
            if (!input) return;
            try {
                const ascii = domainToASCII(input.value);
                const unicode = toUnicodeDomain(ascii);
                document.getElementById("idnASCII").value = ascii;
                document.getElementById("idnUnicode").value = unicode;
                setResult(`<div class="ut-message ut-success"><i class="ph ph-check-circle"></i><span>转换完成。ASCII 格式可用于 DNS、注册商和网络协议。</span></div>`);
            } catch (error) {
                document.getElementById("idnASCII").value = "";
                document.getElementById("idnUnicode").value = "";
                setResult(errorHTML(error.message));
            }
        },
        fillIDNSample() {
            const input = document.getElementById("idnInput");
            if (input) input.value = "你好.中国";
            this.convertIDN();
        },
        generateQR() {
            const input = document.getElementById("qrContent");
            const preview = document.getElementById("qrPreview");
            const download = document.getElementById("qrDownloadBtn");
            if (!input || !preview) return;
            const value = input.value.trim();
            if (!value) {
                setResult(errorHTML("请输入要生成二维码的内容。"));
                return;
            }
            if (typeof window.qrcode !== "function") {
                setResult(errorHTML("二维码组件未能加载。请检查网络后刷新页面，再尝试生成。"));
                return;
            }
            try {
                const level = document.getElementById("qrLevel").value;
                const foreground = document.getElementById("qrForeground").value;
                const background = document.getElementById("qrBackground").value;
                const qr = window.qrcode(0, level);
                qr.addData(value, "Byte");
                qr.make();
                const count = qr.getModuleCount();
                const margin = 4;
                const scale = Math.max(4, Math.floor(420 / (count + margin * 2)));
                const side = (count + margin * 2) * scale;
                const canvas = document.createElement("canvas");
                canvas.width = side;
                canvas.height = side;
                const context = canvas.getContext("2d");
                context.fillStyle = background;
                context.fillRect(0, 0, side, side);
                context.fillStyle = foreground;
                for (let row = 0; row < count; row++) {
                    for (let col = 0; col < count; col++) {
                        if (qr.isDark(row, col)) context.fillRect((col + margin) * scale, (row + margin) * scale, scale, scale);
                    }
                }
                preview.innerHTML = "";
                preview.appendChild(canvas);
                preview.classList.add("has-qr");
                download.disabled = false;
                setResult(`<div class="ut-message ut-success"><i class="ph ph-check-circle"></i><span>二维码已生成，尺寸 ${side} × ${side} 像素。</span></div>`);
            } catch (error) {
                setResult(errorHTML("生成失败：内容可能过长，或二维码组件无法处理该内容。请减少文字后重试。"));
            }
        },
        downloadQR() {
            const canvas = document.querySelector("#qrPreview canvas");
            if (!canvas) {
                setResult(errorHTML("请先生成二维码。"));
                return;
            }
            const link = document.createElement("a");
            link.download = "guyi-qrcode.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
        },

        b64Encode(){try{document.getElementById("b64Output").value=btoa(String.fromCharCode(...new TextEncoder().encode(document.getElementById("b64Input").value)));setResult(infoHTML("编码完成"))}catch(e){setResult(errorHTML(e.message))}},
        b64Decode(){try{const bin=atob(document.getElementById("b64Input").value.trim());document.getElementById("b64Output").value=new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0)));setResult(infoHTML("解码完成"))}catch(e){setResult(errorHTML("Base64 无效"))}},
        jsonFormat(){try{document.getElementById("jsonOutput").value=JSON.stringify(JSON.parse(document.getElementById("jsonInput").value),null,2);setResult(infoHTML("JSON 有效，已格式化"))}catch(e){setResult(errorHTML("JSON 无效: "+e.message))}},
        jsonMinify(){try{document.getElementById("jsonOutput").value=JSON.stringify(JSON.parse(document.getElementById("jsonInput").value));setResult(infoHTML("已压缩"))}catch(e){setResult(errorHTML("JSON 无效: "+e.message))}},
        imgCompress(){const f=document.getElementById("imgFile").files[0];if(!f){setResult(errorHTML("先选图片"));return}const img=new Image();img.onload=()=>{const maxW=+document.getElementById("imgMaxW").value||0;const scale=maxW&&img.width>maxW?maxW/img.width:1;const c=document.createElement("canvas");c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext("2d").drawImage(img,0,0,c.width,c.height);const fmt=document.getElementById("imgFormat").value;c.toBlob(b=>{const url=URL.createObjectURL(b);document.getElementById("imgPreview").innerHTML=`<img src="${url}" style="max-width:100%;border-radius:12px"><p><a class="ut-text-link" href="${url}" download="nanshen-img.${fmt.split("/")[1]}">下载 (${(b.size/1024).toFixed(1)} KB，原图 ${(f.size/1024).toFixed(1)} KB)</a></p>`;setResult(infoHTML("完成"))},fmt,+document.getElementById("imgQuality").value||0.8)};img.src=URL.createObjectURL(f)},
        renderEmoji(){const ranges=[[0x1F600,0x1F64F],[0x1F300,0x1F5FF],[0x1F680,0x1F6FF],[0x2600,0x26FF],[0x2700,0x27BF]];let h="";for(const[a,b]of ranges)for(let i=a;i<=b;i++)h+=`<span style="cursor:pointer" data-emoji="${String.fromCodePoint(i)}">${String.fromCodePoint(i)}</span>`;const g=document.getElementById("emojiGrid");g.innerHTML=h;g.onclick=e=>{const v=e.target.dataset&&e.target.dataset.emoji;if(v&&navigator.clipboard)navigator.clipboard.writeText(v).then(()=>setResult(infoHTML("已复制 "+v)))}},
        codeObfuscate(){const lang=document.getElementById("obfLang").value;const code=document.getElementById("obfInput").value;const b=btoa(String.fromCharCode(...new TextEncoder().encode(code)));let out="";if(lang==="python")out=`import base64\nexec(base64.b64decode("${b}").decode())`;else if(lang==="shell")out=`echo ${b}|base64 -d|bash`;else out=`<?php eval(base64_decode("${b}"));`;document.getElementById("obfOutput").value=out;setResult(infoHTML("混淆完成"))},
        jsBeautify(){let s=document.getElementById("jsInput").value,out="",ind=0;for(let i=0;i<s.length;i++){const ch=s[i];if(ch==="{"){out+=" {\n"+"  ".repeat(++ind)}else if(ch==="}"){out+="\n"+"  ".repeat(--ind)+"}"}else if(ch===";"){out+=";\n"+"  ".repeat(ind)}else out+=ch}document.getElementById("jsOutput").value=out;setResult(infoHTML("美化完成"))},
        calcProfit(){const g=id=>{const e=document.getElementById(id);if(!e)return{ok:false};const r=String(e.value||"").trim();if(r==="")return{ok:false};const n=Number(r);if(!Number.isFinite(n)||n<0)return{ok:false};return{ok:true,v:n};};const p=g("profitPrice"),c=g("profitCost"),m=g("profitCommission"),sh=g("profitShipping"),r=g("profitReturn"),a=g("profitAd");const R=document.getElementById("profitResult");if(!p.ok||!c.ok||!m.ok||!sh.ok||!r.ok||!a.ok){if(R)R.innerHTML=`<div class="ut-message ut-error"><i class="ph ph-warning-circle"></i><span>请填写有效的非负数字。</span></div>`;return;}if(p.v<=0){if(R)R.innerHTML=`<div class="ut-message ut-error"><i class="ph ph-warning-circle"></i><span>售价必须大于 0。</span></div>`;return;}if(m.v>100||r.v>100){if(R)R.innerHTML=`<div class="ut-message ut-error"><i class="ph ph-warning-circle"></i><span>百分比不能超过 100。</span></div>`;return;}const rr=r.v/100,rev=p.v*(1-rr),comm=rev*(m.v/100),profit=rev-c.v-sh.v-comm-a.v,margin=profit/p.v*100,gross=rev-c.v-sh.v-comm,be=gross>0?(rev/gross).toFixed(2)+":1":"无法计算";let tip=profit>=0?"当前单均利润非负，推广可保本。":"当前单均利润为负，需降低成本/佣金/退货率或提高售价。";if(gross<=0)tip+=" 毛利≤0，无法通过推广盈利。";if(R)R.innerHTML=`<div class="ut-result-grid"><div class="ut-result-item"><span>单均利润</span><strong>${profit.toFixed(2)}</strong></div><div class="ut-result-item"><span>利润率</span><strong>${margin.toFixed(2)}%</strong></div><div class="ut-result-item"><span>保本 ROI</span><strong>${escapeHTML(be)}</strong></div><div class="ut-result-item"><span>保本转化率提示</span><strong>${escapeHTML(tip)}</strong></div></div>`;},
        checkTitle(){const input=document.getElementById("titleInput");const text=input?input.value:"";let count=0;for(const ch of text){if(/\p{Script=Han}/u.test(ch))count+=1;else if(/[a-zA-Z0-9]/.test(ch))count+=0.5;else count+=1;}const over=count>60;const stats=document.getElementById("titleStats");if(stats)stats.innerHTML=`<div class="ut-message ${over?"ut-error":""}"><i class="ph ph-text-aa"></i><span>字符数：${count}（汉字 1，字母/数字 0.5）/ 60 ${over?"· 已超限":"· 未超限"}</span></div>`;const hits=[];for(const w of FORBIDDEN_TITLE_WORDS){if(text.includes(w)&&!hits.includes(w))hits.push(w);}const fb=document.getElementById("titleForbidden");if(fb){if(hits.length)fb.innerHTML=`<div class="ut-message ut-error"><i class="ph ph-warning-circle"></i><span>命中违禁词：${hits.map(escapeHTML).join("、")}</span></div>`;else fb.innerHTML=`<div class="ut-message ut-success"><i class="ph ph-check-circle"></i><span>未检测到常见违禁词。</span></div>`;}const hl=document.getElementById("titleHighlight");if(hl){const escaped=escapeHTML(text);if(!hits.length){hl.innerHTML=`<pre style="white-space:pre-wrap;word-break:break-word;margin:0">${escaped}</pre>`;}else{const sorted=hits.slice().sort((a,b)=>b.length-a.length);const regex=new RegExp(`(${sorted.map(escapeRegExp).join("|")})`,"gi");const highlighted=escaped.replace(regex,"<mark style=\"background:#ff375f33;color:#ff9aa2;border-radius:4px;padding:0 2px\">$&</mark>");hl.innerHTML=`<div style="white-space:pre-wrap;word-break:break-word">${highlighted}</div>`;}}},
        checkContent(){const input=document.getElementById("contentInput");const text=input?input.value:"";const stats=document.getElementById("contentStats");const hitsEl=document.getElementById("contentHits");const hl=document.getElementById("contentHighlight");const clean=document.getElementById("contentClean");if(!text.trim()){if(stats)stats.innerHTML="";if(hitsEl)hitsEl.innerHTML="";if(hl)hl.innerHTML="";if(clean)clean.value="";return;}const byCat={};let total=0;const allHits=[];for(const cat of Object.keys(CONTENT_WORDS)){const found=[];for(const w of CONTENT_WORDS[cat]){let idx=0,cnt=0;while(true){const i=text.indexOf(w,idx);if(i<0)break;cnt++;idx=i+w.length;}if(cnt){found.push({w,cnt});total+=cnt;allHits.push(w);}}if(found.length)byCat[cat]=found;}const chars=[...text].length;if(stats)stats.innerHTML=total?`<div class="ut-message ut-error"><i class="ph ph-warning-circle"></i><span>全文 ${chars} 字，命中违禁词 ${total} 处（${allHits.length} 个词），建议修改后再发布。</span></div>`:`<div class="ut-message ut-success"><i class="ph ph-check-circle"></i><span>全文 ${chars} 字，未检测到词库内违禁词。</span></div>`;if(hitsEl){hitsEl.innerHTML=Object.keys(byCat).map(cat=>`<div class="ut-message ut-error"><i class="ph ph-tag"></i><span><b>${escapeHTML(cat)}</b>：${byCat[cat].map(f=>escapeHTML(f.w)+(f.cnt>1?"×"+f.cnt:"")).join("、")}</span></div>`).join("");}const uniq=[...new Set(allHits)].sort((a,b)=>b.length-a.length);let highlighted=escapeHTML(text);let cleaned=text;if(uniq.length){const regex=new RegExp(`(${uniq.map(escapeRegExp).join("|")})`,"g");highlighted=highlighted.replace(regex,"<mark style=\"background:#ff375f33;color:#ff9aa2;border-radius:4px;padding:0 2px\">$&</mark>");cleaned=text.replace(regex,"");}if(hl)hl.innerHTML=`<div style="white-space:pre-wrap;word-break:break-word">${highlighted}</div>`;if(clean)clean.value=cleaned;},
        cleanContent(){this.checkContent();const clean=document.getElementById("contentClean");const input=document.getElementById("contentInput");if(clean&&input&&clean.value){input.value=clean.value;this.checkContent();}},
        async resizeImages(){const input=document.getElementById("resizeFiles");const files=Array.from((input&&input.files)||[]);if(!files.length){setResult(errorHTML("请先选择图片。"));return;}const target=parseInt(document.getElementById("resizeSize").value,10)||800;const preview=document.getElementById("resizePreview");if(preview)preview.innerHTML="";setResult(infoHTML("处理中..."));const processed=[];
        for(const file of files){try{const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=URL.createObjectURL(file);});const canvas=document.createElement("canvas");canvas.width=target;canvas.height=target;const ctx=canvas.getContext("2d");const scale=Math.max(target/img.width,target/img.height);const w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(target-w)/2,(target-h)/2,w,h);const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));URL.revokeObjectURL(img.src);const name=file.name.replace(/\.[^.]+$/,"")+`_${target}x${target}.png`;processed.push({name,blob});if(preview){const url=URL.createObjectURL(blob);const im=document.createElement("img");im.src=url;im.style.width="100%";im.style.borderRadius="8px";preview.appendChild(im);}}catch(e){}}
        if(!processed.length){setResult(errorHTML("图片处理失败。"));return;}if(processed.length===1){const{ name,blob}=processed[0];const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setResult(infoHTML(`已处理 ${processed.length} 张，已下载。`));}else{try{await GuYiApp.utils.loadJSZip();const zip=new window.JSZip();for(const{name,blob}of processed)zip.file(name,blob);const content=await zip.generateAsync({type:"blob"});const url=URL.createObjectURL(content);const a=document.createElement("a");a.href=url;a.download=`nanshen-resize-${target}x${target}.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setResult(infoHTML(`已处理 ${processed.length} 张，已打包下载。`));}catch(e){for(const{name,blob}of processed){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();await new Promise(r=>setTimeout(r,200));URL.revokeObjectURL(url);}setResult(infoHTML(`已处理 ${processed.length} 张，已逐张下载。`));}}},
        async copyField(id) {
            const field = document.getElementById(id);
            if (!field) return;
            const text = "value" in field ? field.value : field.textContent;
            if (!text) {
                setResult(infoHTML("当前没有可复制的内容。"));
                return;
            }
            try {
                if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text); else {
                    field.focus();
                    field.select();
                    if (!document.execCommand("copy")) throw new Error("copy failed");
                }
                if (GuYiApp.utils && GuYiApp.utils.toast) GuYiApp.utils.toast("已复制到剪贴板"); else setResult(`<div class="ut-message ut-success"><i class="ph ph-check-circle"></i><span>已复制。</span></div>`);
            } catch (_) {
                setResult(errorHTML("复制失败，请手动选择并复制内容。"));
            }
        }
    };
    GuYiApp.utility = utility;
})();
