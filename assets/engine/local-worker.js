"use strict";

self.window = self;
importScripts("acorn.min.js", "astring.min.js", "javascript-obfuscator.js", "runtime-engine.js");

const MAX_FILE_BYTES = 100 * 1024 * 1024;
const MAX_BATCH_FILES = 50;
const utf8Bytes = value => new TextEncoder().encode(value).byteLength;

function encodePayload(value) {
    const encoded = encodeURIComponent(value).replace(/%([0-9A-F]{2})/g, (_, pair) => String.fromCharCode(parseInt(pair, 16)));
    const key = Math.floor(Math.random() * 255) + 1;
    let binary = "";
    for (let index = 0; index < encoded.length; index += 1) binary += String.fromCharCode(encoded.charCodeAt(index) ^ key);
    return { key, payload: btoa(binary) };
}

async function obfuscate(code, options) {
    const result = await self.GuyiLocalEngine.process({ data: { code, options } });
    if (!result || result.error) throw new Error(result?.error || "本地引擎没有返回结果");
    return result.code;
}

function nestingLevel(options) {
    const parsed = Number.parseInt(options.nesting, 10);
    return Math.max(1, Math.min(50, Number.isFinite(parsed) ? parsed : 1));
}

async function buildJs(code, options) {
    let current = code;
    const nesting = nestingLevel(options);
    for (let layer = 0; layer < nesting; layer += 1) {
        if (utf8Bytes(current) > MAX_FILE_BYTES) throw new Error(`第 ${layer + 1} 层输入超过 100MB 限制`);
        if (layer === 0) {
            current = await obfuscate(current, options);
        } else {
            const encoded = encodePayload(current);
            const variableName = `__gy_js_${Math.random().toString(36).slice(2, 8)}`;
            const wrapper = `(function(){try{var p=window[${JSON.stringify(variableName)}],k=${encoded.key};delete window[${JSON.stringify(variableName)}];var s=atob(p),r='';for(var i=0;i<s.length;i++)r+=String.fromCharCode(s.charCodeAt(i)^k);var h=decodeURIComponent(escape(r));if(typeof document!=='undefined'){var n=document.createElement('script');n.textContent=h;document.head.appendChild(n);n.parentNode.removeChild(n);}else{(window.execScript||window.eval)(h);}}catch(e){}})();`;
            current = `window[${JSON.stringify(variableName)}]=${JSON.stringify(encoded.payload)};\n${await obfuscate(wrapper, options)}`;
        }
        if (utf8Bytes(current) > MAX_FILE_BYTES) throw new Error("生成结果超过 100MB 限制");
    }
    return current;
}

function webappMeta() {
    return '<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no,viewport-fit=cover">' +
        '<meta name="apple-mobile-web-app-capable" content="yes">' +
        '<meta name="mobile-web-app-capable" content="yes">' +
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">' +
        '<meta name="theme-color" content="#000000">';
}

async function buildHtml(code, options) {
    const titleMatch = code.match(/<title[^>]*>(.*?)<\/title>/is);
    const title = (titleMatch && titleMatch[1].trim()) || "安全验证";
    const faviconMatch = code.match(/<link[^>]*rel="(?:shortcut )?icon"[^>]*>/is);
    const favicon = (faviconMatch && faviconMatch[0]) || "";
    let current = code;
    const nesting = nestingLevel(options);
    for (let layer = 0; layer < nesting; layer += 1) {
        if (utf8Bytes(current) > MAX_FILE_BYTES) throw new Error(`第 ${layer + 1} 层输入超过 100MB 限制`);
        const encoded = encodePayload(current);
        const variableName = `__gy_htm_${Math.random().toString(36).slice(2, 8)}`;
        const wrapper = `(function(){try{var p=window[${JSON.stringify(variableName)}],k=${encoded.key};delete window[${JSON.stringify(variableName)}];var s=atob(p),r='';for(var i=0;i<s.length;i++)r+=String.fromCharCode(s.charCodeAt(i)^k);var h=decodeURIComponent(escape(r));if(document.readyState==='loading'){document.open();document.write(h);document.close();}else{var n=document.createElement('html');n.innerHTML=h;document.replaceChild(n,document.documentElement);}}catch(e){}})();`;
        const obfuscated = await obfuscate(wrapper, options);
        if (utf8Bytes(obfuscated) > MAX_FILE_BYTES) throw new Error("生成结果超过 100MB 限制");
        const output = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">${webappMeta()}<title>${String(title).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]))}</title>${favicon}</head><body><script>window[${JSON.stringify(variableName)}]=${JSON.stringify(encoded.payload)};\n${obfuscated}</script></body></html>`;
        if (utf8Bytes(output) > MAX_FILE_BYTES) throw new Error("生成结果超过 100MB 限制");
        if (layer === nesting - 1) return output;
        current = output;
    }
    throw new Error("HTML 处理失败");
}

async function processJob(job) {
    if (!job || typeof job.code !== "string" || !job.options || typeof job.options !== "object") throw new Error("构建参数不完整");
    if (job.mode === "js") return buildJs(job.code, job.options);
    if (job.mode === "html") return buildHtml(job.code, job.options);
    throw new Error("本地引擎只支持 JS 和 HTML");
}

self.onmessage = async event => {
    const { id, jobs } = event.data || {};
    try {
        if (!Array.isArray(jobs) || jobs.length < 1 || jobs.length > MAX_BATCH_FILES) throw new Error("构建任务数量无效");
        const inputBytes = jobs.reduce((total, job) => total + utf8Bytes(String(job?.code || "")), 0);
        if (inputBytes > MAX_FILE_BYTES) throw new Error("批量输入总大小不能超过 100MB");
        const results = [];
        let outputBytes = 0;
        for (const job of jobs) {
            const result = await processJob(job);
            outputBytes += utf8Bytes(result);
            if (outputBytes > MAX_FILE_BYTES) throw new Error("批量构建结果总大小不能超过 100MB");
            results.push(result);
        }
        self.postMessage({ id, type: "success", results });
    } catch (error) {
        self.postMessage({ id, type: "error", message: String(error?.message || error || "本地构建失败") });
    }
};

self.postMessage({ type: "ready" });
