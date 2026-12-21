/* 楠神工具站 · 动效层 JS（配合 css/features/motion.css）
   只做两件事，不碰任何工具功能与导航逻辑：
   1. Spotlight：精细指针移动时，把光标在卡片内的坐标写入 --mx/--my
      （Aceternity Card Spotlight 式光晕跟随），rAF 节流。
   2. Stagger：给工具列表项写入 --fx-i 序号，供 CSS 交错入场。
   尊重 prefers-reduced-motion；触屏设备不挂光标监听。 */
(function () {
    "use strict";
    if (window.__nanshenMotion) return;
    window.__nanshenMotion = true;

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    /* ---- 1. Spotlight 光标坐标（rAF 节流，只写 CSS 变量） ---- */
    var SPOT_SELECTOR = ".sidebar-nav-item, .mobile-home-tool, .ut-card";
    var pendingEvent = null;
    var rafId = 0;

    function applySpotlight() {
        rafId = 0;
        var event = pendingEvent;
        pendingEvent = null;
        if (!event || !event.target || !event.target.closest) return;
        var card = event.target.closest(SPOT_SELECTOR);
        if (!card) return;
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        card.style.setProperty("--mx", (event.clientX - rect.left).toFixed(1) + "px");
        card.style.setProperty("--my", (event.clientY - rect.top).toFixed(1) + "px");
    }

    function onPointerMove(event) {
        if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
        pendingEvent = event;
        if (!rafId) rafId = window.requestAnimationFrame(applySpotlight);
    }

    function syncSpotlightListener() {
        var enabled = finePointer.matches && !reduced.matches;
        document.removeEventListener("pointermove", onPointerMove);
        if (enabled) document.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    /* ---- 2. Stagger 序号（封顶 16，避免长列表等太久） ---- */
    var STAGGER_SELECTOR = ".sidebar-nav-item, .mobile-home-tool, .bottom-sheet .tool-item";

    function tagStagger() {
        var groups = {};
        document.querySelectorAll(STAGGER_SELECTOR).forEach(function (el) {
            if (el.dataset.fxTagged) return;
            var host = el.closest("#sidebarNav, #mobileHomePage, #appSheet");
            var key = (host ? host.id : "page") + ":" + el.classList[0];
            groups[key] = (groups[key] || 0);
            el.style.setProperty("--fx-i", String(Math.min(groups[key], 16)));
            groups[key] += 1;
            el.dataset.fxTagged = "1";
        });
    }

    function init() {
        syncSpotlightListener();
        tagStagger();
        /* 移动端工具列表 / 实用工具页是后注入的 DOM，盯住新增节点补序号。
           只在有未标记节点时才真正写样式，平时零开销。 */
        var scheduled = false;
        var observer = new MutationObserver(function () {
            if (scheduled) return;
            scheduled = true;
            window.requestAnimationFrame(function () {
                scheduled = false;
                tagStagger();
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
        if (reduced.addEventListener) reduced.addEventListener("change", syncSpotlightListener);
        if (finePointer.addEventListener) finePointer.addEventListener("change", syncSpotlightListener);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
