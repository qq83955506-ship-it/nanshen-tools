GuYiApp.qqchat = {
    isMobile() {
        const ua = navigator.userAgent || "";
        const ipad = ua.match(/(iPad).*OS\s([\d_]+)/);
        const isIphone = !ipad && ua.match(/(iPhone\sOS)\s([\d_]+)/);
        const isAndroid = ua.match(/(Android)\s+([\d.]+)/);
        return Boolean(isIphone || isAndroid || navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
    },
    jump(type) {
        const input = document.getElementById("qqChatUin");
        const feedback = document.getElementById("qqChatFeedback");
        const uin = input ? input.value.trim() : "";
        if (!/^\d{5,12}$/.test(uin)) {
            if (feedback) {
                feedback.textContent = "请输入有效的 QQ 号码（5–12 位数字）。";
                feedback.classList.add("is-error");
            }
            if (input) input.focus();
            return;
        }
        if (feedback) {
            feedback.classList.remove("is-error");
            feedback.textContent = "正在尝试打开对应的 QQ 功能……";
        }
        let url = "";
        if (type === "chat") {
            url = this.isMobile() ? "mqqwpa://im/chat?chat_type=wpa&version=1&src_type=web&web_src=oicqzone.com&uin=" + uin : "tencent://message/?uin=" + uin + "&Site=qq&Menu=yes";
            window.location.href = url;
        } else if (type === "add") {
            url = this.isMobile() ? "mqq://card/show_pslcard?src_type=internal&version=1&uin=" + uin + "&card_type=person&source=sharecard" : "tencent://AddContact/?fromId=45&fromSubId=1&subcmd=all&uin=" + uin + "&website=qq";
            window.location.href = url;
        } else if (type === "wpa") {
            url = "https://wpa.qq.com/msgrd?v=3&site=qq&menu=yes&uin=" + uin;
            window.open(url, "_blank", "noopener,noreferrer");
        }
    }
};
