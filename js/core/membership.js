// 楠神工具站：无会员门槛，WebClip / HTML转JS 均在浏览器本地构建
GuYiApp.membership = {
    init() {},
    refresh() {},
    async authorizeLocalBuild() { return {}; },
    _xmlEscape(v) {
        return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
    _uuid() {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID().toUpperCase();
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
            const r = Math.random() * 16 | 0;
            return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
        }).toUpperCase();
    },
    _webclipPlist(o) {
        const e = this._xmlEscape;
        const icon = o.icon ? `\n\t\t\t<key>Icon</key>\n\t\t\t<data>${String(o.icon).replace(/\s+/g, "")}</data>` : "";
        const bool = v => v ? "<true/>" : "<false/>";
        return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
\t<key>PayloadContent</key>
\t<array>
\t\t<dict>
\t\t\t<key>FullScreen</key>
\t\t\t${bool(o.fullscreen)}
\t\t\t<key>IgnoreManifestScope</key>
\t\t\t${bool(o.ignore_manifest)}${icon}
\t\t\t<key>IsRemovable</key>
\t\t\t${bool(o.removable)}
\t\t\t<key>Label</key>
\t\t\t<string>${e(o.name)}</string>
\t\t\t<key>PayloadDescription</key>
\t\t\t<string>${e(o.desc || "")}</string>
\t\t\t<key>PayloadDisplayName</key>
\t\t\t<string>${e(o.name)}</string>
\t\t\t<key>PayloadIdentifier</key>
\t\t\t<string>xyz.83955506.webclip.${this._uuid().toLowerCase()}</string>
\t\t\t<key>PayloadOrganization</key>
\t\t\t<string>${e(o.org || "楠神")}</string>
\t\t\t<key>PayloadType</key>
\t\t\t<string>com.apple.webClip.managed</string>
\t\t\t<key>PayloadUUID</key>
\t\t\t<string>${this._uuid()}</string>
\t\t\t<key>PayloadVersion</key>
\t\t\t<integer>1</integer>
\t\t\t<key>Precomposed</key>
\t\t\t${bool(o.precomposed)}
\t\t\t<key>RemovalDisallowed</key>
\t\t\t${bool(o.removal_disallowed)}
\t\t\t<key>TargetApplicationBundleIdentifier</key>
\t\t\t<string>${o.target_safari ? "com.apple.mobilesafari" : ""}</string>
\t\t\t<key>URL</key>
\t\t\t<string>${e(o.url)}</string>
\t\t</dict>
\t</array>
\t<key>PayloadDescription</key>
\t<string>${e(o.desc || "")}</string>
\t<key>PayloadDisplayName</key>
\t<string>${e(o.name)}</string>
\t<key>PayloadIdentifier</key>
\t<string>xyz.83955506.webclip.profile.${this._uuid().toLowerCase()}</string>
\t<key>PayloadOrganization</key>
\t<string>${e(o.org || "楠神")}</string>
\t<key>PayloadRemovalDisallowed</key>
\t${bool(o.removal_disallowed)}
\t<key>PayloadType</key>
\t<string>Configuration</string>
\t<key>PayloadUUID</key>
\t<string>${this._uuid()}</string>
\t<key>PayloadVersion</key>
\t<integer>1</integer>
</dict>
</plist>
`;
    },
    async build(payload) {
        const mode = payload.mode;
        const o = payload.options || {};
        if (mode === "webclip") {
            return new Blob([this._webclipPlist(o)], { type: "application/x-apple-aspen-config;charset=utf-8" });
        }
        if (mode === "html2js") {
            await GuYiApp.utils.loadJSZip();
            const jsName = o.js_name || "app.js";
            const html = String(payload.code || "");
            const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
            const title = titleMatch ? titleMatch[1].trim() : (payload.filename || "bundle");
            const js = "document.open();\ndocument.write(" + JSON.stringify(html) + ");\ndocument.close();\n";
            const shell = "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n<title>" +
                this._xmlEscape(title) + "</title>\n</head>\n<body>\n<script src=\"" + this._xmlEscape(jsName) + "\"><\/script>\n</body>\n</html>\n";
            const zip = new JSZip();
            zip.file("index.html", shell);
            zip.file(jsName, js);
            return zip.generateAsync({ type: "blob", compression: "DEFLATE" });
        }
        throw new Error("不支持的构建模式：" + mode);
    }
};
