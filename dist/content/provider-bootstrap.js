"use strict";
(() => {
  // src/content/privacy-curtain.ts
  var CURTAIN_ID = "__multiAiRoundtablePrivacyCurtain";
  var masked = false;
  var originalTitle;
  var titleObserver;
  function ensureCurtainElement() {
    if (!masked || typeof document === "undefined" || typeof document.createElement !== "function") return;
    const host = document.documentElement ?? document.body;
    if (!host) return;
    if (!document.getElementById(CURTAIN_ID)) {
      const curtain = document.createElement("div");
      curtain.id = CURTAIN_ID;
      curtain.setAttribute("aria-hidden", "true");
      curtain.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:2147483647",
        "pointer-events:none",
        "user-select:none",
        "display:flex",
        "flex-direction:column",
        "align-items:center",
        "justify-content:center",
        "gap:10px",
        "padding:24px",
        "text-align:center",
        "background:radial-gradient(circle at 50% 38%, #1e293b 0%, #0f172a 78%)",
        "color:#e2e8f0",
        'font-family:system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif'
      ].join(";");
      const badge = document.createElement("div");
      badge.style.cssText = "font-size:15px;font-weight:700;letter-spacing:0.02em;color:#f8fafc;";
      badge.textContent = "\u{1F3AD} AI \u63A8\u7406\u5BF9\u5C40\u52A0\u5BC6\u63A8\u6F14\u4E2D";
      const desc = document.createElement("div");
      desc.style.cssText = "max-width:300px;font-size:12px;line-height:1.6;color:#94a3b8;";
      desc.textContent = "\u9632\u5267\u900F\u9690\u79C1\u906E\u7F69\u5DF2\u81EA\u52A8\u5F00\u542F\uFF0C\u5E95\u5C42\u9875\u9762\u6B63\u5E38\u6E32\u67D3\u3002\u8BF7\u5207\u56DE\u6269\u5C55\u4FA7\u8FB9\u680F\u89C2\u6218\u6216\u64CD\u4F5C\uFF0C\u8BF7\u52FF\u5173\u95ED\u6B64\u7A97\u53E3\u3002";
      curtain.append(badge, desc);
      host.appendChild(curtain);
    }
    const safeTitle = "AI \u6E38\u620F\u540E\u53F0 \xB7 \u9632\u5267\u900F\u4FDD\u62A4\u4E2D";
    if (typeof document.title === "string" && document.title !== safeTitle) {
      if (originalTitle === void 0 && document.title) originalTitle = document.title;
      try {
        document.title = safeTitle;
      } catch {
      }
    }
    if (!titleObserver && typeof MutationObserver === "function" && document.head) {
      titleObserver = new MutationObserver(() => {
        if (masked && document.title !== safeTitle) {
          if (originalTitle === void 0 && document.title) originalTitle = document.title;
          try {
            document.title = safeTitle;
          } catch {
          }
        }
      });
      titleObserver.observe(document.head, { subtree: true, childList: true, characterData: true });
    }
  }
  function setPrivateGameCurtain(enabled) {
    if (enabled) {
      masked = true;
      ensureCurtainElement();
      if (typeof document !== "undefined" && typeof document.addEventListener === "function" && document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", ensureCurtainElement, { once: true });
      }
      return;
    }
    if (!masked) return;
    masked = false;
    titleObserver?.disconnect();
    titleObserver = void 0;
    if (typeof document !== "undefined" && typeof document.getElementById === "function") {
      document.getElementById(CURTAIN_ID)?.remove();
      if (originalTitle !== void 0) {
        try {
          document.title = originalTitle;
        } catch {
        }
        originalTitle = void 0;
      }
    }
  }

  // src/content/provider-bootstrap.ts
  var providers = {
    "chat.deepseek.com": "deepseek",
    "www.kimi.com": "kimi",
    "www.qianwen.com": "qwen",
    "chatglm.cn": "zhipu",
    "original.chatglm.cn": "zhipu",
    "chatgpt.com": "gpt",
    "gemini.google.com": "gemini",
    "grok.com": "grok",
    "wenxin.baidu.com": "wenxin",
    "www.workbuddy.cn": "workbuddy",
    "workbuddy.cn": "workbuddy",
    "qwenwork.cn": "qwenwork",
    "www.qwenwork.cn": "qwenwork",
    "yuanbao.tencent.com": "yuanbao"
  };
  var provider = providers[location.hostname];
  if (provider) {
    void chrome.runtime.sendMessage({ type: "PROVIDER_PAGE_BOOTSTRAP", provider }).then((resp) => {
      if (resp?.privateGame) setPrivateGameCurtain(true);
    }).catch(() => void 0);
  }
})();
