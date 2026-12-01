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

  // src/content/common.ts
  var operationKeepAlive = /* @__PURE__ */ new Map();
  var operationPhases = /* @__PURE__ */ new Map();
  var privateGameOperations = /* @__PURE__ */ new Set();
  var terminalEvents = /* @__PURE__ */ new Map();
  var terminalDeliveries = /* @__PURE__ */ new Map();
  var pendingDomChecks = /* @__PURE__ */ new Set();
  var TERMINAL_KEY_PREFIX = "multiAiRoundtableTerminal:";
  var BASELINE_KEY_PREFIX = "multiAiRoundtableResponseBaseline:";
  var monitorActivity = /* @__PURE__ */ new Map();
  var monitorResumes = /* @__PURE__ */ new Map();
  var lastDeltaSentAt = /* @__PURE__ */ new Map();
  var pendingDeltaFlushes = /* @__PURE__ */ new Map();
  var DELTA_THROTTLE_MS = 90;
  var replyAccelerationEnabled = true;
  var pageFramesEnabled = false;
  var lastFrameRenewal = 0;
  function controlPageFrames(command) {
    if (!pageFramesEnabled) return;
    try {
      const eventName = command === "start" ? "__multiAiRoundtableFramesStartV2" : "__multiAiRoundtableFramesStopV2";
      document.dispatchEvent(new Event(eventName));
      document.dispatchEvent(new CustomEvent("__multiAiRoundtableFramesControlV2", { detail: command }));
    } catch {
    }
  }
  function noteMonitorActivity(operationId) {
    monitorActivity.set(operationId, Date.now());
    if (Date.now() - lastFrameRenewal >= 4e3) {
      lastFrameRenewal = Date.now();
      controlPageFrames("start");
    }
  }
  function checkDomNow() {
    for (const check of [...pendingDomChecks]) check();
  }
  function nudgeProviderPage() {
    try {
      document.dispatchEvent(new Event("visibilitychange"));
    } catch {
    }
    try {
      window.dispatchEvent(new Event("focus"));
    } catch {
    }
    checkDomNow();
  }
  function beginOperationKeepAlive(operationId) {
    if (!operationId || operationKeepAlive.has(operationId)) return;
    try {
      const port = chrome.runtime.connect({ name: "provider-operation" });
      const ping = () => {
        try {
          port.postMessage({ type: "keepalive", operationId });
        } catch {
        }
      };
      ping();
      const timer = window.setInterval(ping, 15e3);
      const lease = { port, timer };
      operationKeepAlive.set(operationId, lease);
      controlPageFrames("start");
      if (navigator.locks) {
        void navigator.locks.request(`multi-ai-roundtable:${crypto.randomUUID()}`, async () => {
          if (operationKeepAlive.get(operationId) !== lease) return;
          await new Promise((resolve) => {
            lease.releaseLock = resolve;
          });
        }).catch(() => void 0);
      }
      port.onDisconnect.addListener(() => {
        const current = operationKeepAlive.get(operationId);
        if (!current || current.port !== port) return;
        window.clearInterval(current.timer);
        current.releaseLock?.();
        operationKeepAlive.delete(operationId);
        if (!operationKeepAlive.size) controlPageFrames("stop");
      });
    } catch {
    }
  }
  function endOperationKeepAlive(operationId) {
    if (!operationId) return;
    const current = operationKeepAlive.get(operationId);
    if (!current) return;
    window.clearInterval(current.timer);
    current.releaseLock?.();
    try {
      current.port.disconnect();
    } catch {
    }
    operationKeepAlive.delete(operationId);
    if (!operationKeepAlive.size) controlPageFrames("stop");
  }
  function clearPendingDelta(operationId) {
    if (!operationId) return;
    const pending = pendingDeltaFlushes.get(operationId);
    if (pending) {
      clearTimeout(pending.timer);
      pendingDeltaFlushes.delete(operationId);
    }
    lastDeltaSentAt.delete(operationId);
  }
  function emitProviderEvent(event) {
    if (event.operationId) beginOperationKeepAlive(event.operationId);
    if (event.operationId && (event.type === "PROVIDER_RESPONSE_COMPLETED" || event.type === "PROVIDER_ERROR")) {
      clearPendingDelta(event.operationId);
      privateGameOperations.delete(event.operationId);
    }
    if (event.operationId && (event.type === "PROVIDER_RESPONSE_COMPLETED" || event.type === "PROVIDER_ERROR")) {
      if (event.type === "PROVIDER_ERROR" && (terminalEvents.get(event.operationId)?.type === "PROVIDER_RESPONSE_COMPLETED" || operationPhases.get(event.operationId) === "completed")) return;
      operationPhases.set(event.operationId, event.type === "PROVIDER_ERROR" ? "error" : "completed");
      terminalEvents.set(event.operationId, event);
      void deliverTerminalEvent(event);
      return;
    }
    if (event.operationId && event.type === "PROVIDER_RESPONSE_DELTA") {
      const opId = event.operationId;
      const now = Date.now();
      const elapsed = now - (lastDeltaSentAt.get(opId) ?? 0);
      if (elapsed >= DELTA_THROTTLE_MS) {
        const queued = pendingDeltaFlushes.get(opId);
        if (queued) {
          clearTimeout(queued.timer);
          pendingDeltaFlushes.delete(opId);
        }
        lastDeltaSentAt.set(opId, now);
        chrome.runtime.sendMessage({ source: "provider-content", event }).catch(() => void 0);
        return;
      }
      const existing = pendingDeltaFlushes.get(opId);
      if (existing) {
        existing.event = event;
        return;
      }
      const delay = Math.max(16, DELTA_THROTTLE_MS - elapsed);
      const timer = setTimeout(() => {
        const entry = pendingDeltaFlushes.get(opId);
        pendingDeltaFlushes.delete(opId);
        if (!entry || terminalEvents.has(opId)) return;
        lastDeltaSentAt.set(opId, Date.now());
        chrome.runtime.sendMessage({ source: "provider-content", event: entry.event }).catch(() => void 0);
      }, delay);
      pendingDeltaFlushes.set(opId, { timer, event });
      return;
    }
    chrome.runtime.sendMessage({ source: "provider-content", event }).catch(() => void 0);
  }
  async function deliverTerminalEvent(event) {
    const operationId = event.operationId;
    const existing = terminalDeliveries.get(operationId);
    if (existing) return existing;
    const delivery = (async () => {
      const key = `${TERMINAL_KEY_PREFIX}${operationId}`;
      await chrome.storage.local.set({ [key]: event }).catch(() => void 0);
      for (let attempt = 0; attempt < 8; attempt += 1) {
        try {
          const response = await chrome.runtime.sendMessage({ source: "provider-content", event });
          if (response?.success === true) {
            await chrome.storage.local.remove([key, `${BASELINE_KEY_PREFIX}${operationId}`]).catch(() => void 0);
            terminalEvents.delete(operationId);
            monitorActivity.delete(operationId);
            endOperationKeepAlive(operationId);
            return;
          }
        } catch {
        }
        await sleep(Math.min(1e3 * 2 ** attempt, 15e3));
      }
      endOperationKeepAlive(operationId);
    })();
    terminalDeliveries.set(operationId, delivery);
    try {
      await delivery;
    } finally {
      terminalDeliveries.delete(operationId);
    }
  }
  async function requestProviderWake(operationId) {
    const response = await chrome.runtime.sendMessage({ type: "WAKE_PROVIDER_OPERATION", operationId });
    if (response?.success !== true) throw new Error(response?.error || "\u65E0\u6CD5\u5524\u9192\u5F53\u524D AI \u6807\u7B7E\u9875");
    checkDomNow();
  }
  async function releaseProviderWake(operationId) {
    await chrome.runtime.sendMessage({ type: "RELEASE_PROVIDER_WAKE", operationId }).catch(() => void 0);
  }
  var pendingRecoveryChecks = /* @__PURE__ */ new Map();
  async function recoverStableProviderReply(options) {
    const previous = pendingRecoveryChecks.get(options.operationId);
    if (previous) return previous;
    const task = (async () => {
      const first = await options.readSnapshot();
      if (!first.owned || !first.text.trim() || first.generating) return false;
      await sleep(options.settleMs ?? 1800);
      const second = await options.readSnapshot();
      if (!second.owned || second.generating || !second.text.trim() || second.text !== first.text) return false;
      const terminal = {
        type: "PROVIDER_RESPONSE_COMPLETED",
        provider: options.provider,
        operationId: options.operationId,
        text: second.text
      };
      await chrome.storage.local.set({ [`${TERMINAL_KEY_PREFIX}${options.operationId}`]: terminal });
      await options.onFinalized();
      emitProviderEvent(terminal);
      return true;
    })();
    pendingRecoveryChecks.set(options.operationId, task);
    try {
      return await task;
    } finally {
      if (pendingRecoveryChecks.get(options.operationId) === task) pendingRecoveryChecks.delete(options.operationId);
    }
  }
  function composerTextMatches(actual, expected) {
    const normalize = (value) => value.replace(/\s+/g, " ").trim();
    return normalize(actual) === normalize(expected);
  }
  function markProviderSubmissionUnconfirmed(operationId) {
    if (operationPhases.get(operationId) === "sending") operationPhases.set(operationId, "unconfirmed");
  }
  function isPrivateGameOperation(operationId) {
    return privateGameOperations.has(operationId);
  }
  async function confirmProviderSubmission(operationId, options) {
    let woke = false;
    try {
      nudgeProviderPage();
      if (isPrivateGameOperation(operationId)) {
        const deadline = Date.now() + (options.privateGameTimeoutMs ?? 3e4);
        while (Date.now() < deadline) {
          if (!options.current()) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
          if (options.submitted()) return;
          if (!woke && Date.now() >= deadline - Math.min(12e3, (options.privateGameTimeoutMs ?? 3e4) / 2)) {
            woke = true;
            await requestProviderWake(operationId).catch(() => void 0);
          }
          await waitForDomMutation(500);
        }
        if (!options.current()) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
        if (options.submitted()) return;
        markProviderSubmissionUnconfirmed(operationId);
        return;
      }
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const deadline = Date.now() + (options.attemptTimeoutMs ?? 2500);
        while (Date.now() < deadline) {
          if (!options.current()) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
          if (options.submitted()) return;
          await waitForDomMutation(250);
        }
        if (!options.current()) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
        if (options.submitted()) return;
        if (attempt === 2) break;
        nudgeProviderPage();
        if (!woke) {
          await requestProviderWake(operationId);
          woke = true;
        }
        if (!options.current()) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
        if (options.submitted()) return;
        options.retry();
      }
      throw new Error("\u7F51\u9875\u6CA1\u6709\u786E\u8BA4\u672C\u6B21\u6D88\u606F\u5DF2\u53D1\u9001\uFF0C\u505C\u6B62\u63A5\u529B\u4EE5\u514D\u91CD\u590D\u53D1\u9001");
    } finally {
      if (woke) await releaseProviderWake(operationId);
    }
  }
  function visible(element) {
    if (!(element instanceof HTMLElement)) return false;
    const style = getComputedStyle(element);
    if (!element.isConnected || style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (parent.hidden || getComputedStyle(parent).display === "none") return false;
    }
    return true;
  }
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function waitForDomMutation(timeoutMs = 1e3) {
    const root = document.documentElement;
    if (!root) return sleep(timeoutMs);
    return new Promise((resolve) => {
      let settled = false;
      let timer = 0;
      const finish = () => {
        if (settled) return;
        settled = true;
        observer.disconnect();
        window.clearTimeout(timer);
        pendingDomChecks.delete(finish);
        resolve();
      };
      const observer = new MutationObserver(finish);
      observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true });
      pendingDomChecks.add(finish);
      timer = window.setTimeout(finish, timeoutMs);
    });
  }
  var PROVIDER_MONITOR_MAX_MS = 30 * 60 * 1e3;
  function responseCompletionReady(options) {
    if (options.generationActive) return false;
    const quietFor = Date.now() - options.lastChangeAt;
    if (options.explicitComplete && quietFor >= (options.agentMode ? 2200 : 1200)) return true;
    if (options.observedGenerationComplete && quietFor >= (options.agentMode ? 4e3 : 2e3)) return true;
    const defaultVisible = options.agentMode ? 35e3 : 1e4;
    const defaultHidden = options.agentMode ? 45e3 : 12e3;
    const fallbackMs = typeof document !== "undefined" && document.visibilityState === "hidden" ? options.hiddenFallbackMs ?? defaultHidden : options.visibleFallbackMs ?? defaultVisible;
    return quietFor >= fallbackMs;
  }
  async function waitForUploadReady(options = {}) {
    const timeoutMs = options.timeoutMs ?? 12e3;
    const start = Date.now();
    await sleep(400);
    while (Date.now() - start < timeoutMs) {
      const busy = options.uploading?.() ?? false;
      const ready2 = options.sendReady ? options.sendReady() : true;
      if (!busy && ready2) return;
      await sleep(250);
    }
  }
  function dataUrlToFile(attachment) {
    const [head, body] = attachment.dataUrl.split(",", 2);
    const mime = /data:([^;]+)/.exec(head)?.[1] || attachment.type || "application/octet-stream";
    const binary = atob(body ?? "");
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new File([bytes], attachment.name, { type: mime });
  }
  function setFileInputFiles(input, attachments) {
    if (!attachments.length) return;
    const transfer = new DataTransfer();
    attachments.forEach((attachment) => transfer.items.add(dataUrlToFile(attachment)));
    input.files = transfer.files;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function normalizeText(value) {
    return value.replace(/\u00a0/g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function escapeInline(value) {
    return value.replace(/\\/g, "\\\\").replace(/([*_`])/g, "\\$1");
  }
  function nodeToMarkdown(node, listDepth = 0) {
    if (node.nodeType === Node.TEXT_NODE) return escapeInline(node.textContent ?? "");
    if (!(node instanceof HTMLElement)) return "";
    const tag = node.tagName.toLowerCase();
    const children = () => [...node.childNodes].map((child) => nodeToMarkdown(child, listDepth)).join("");
    if (tag === "br") return "\n";
    if (/^h[1-6]$/.test(tag)) return `${"#".repeat(Number(tag[1]))} ${normalizeText(children())}

`;
    if (tag === "p") return `${normalizeText(children())}

`;
    if (tag === "strong" || tag === "b") return `**${normalizeText(children())}**`;
    if (tag === "em" || tag === "i") return `*${normalizeText(children())}*`;
    if (tag === "del" || tag === "s") return `~~${normalizeText(children())}~~`;
    if (tag === "code" && node.parentElement?.tagName.toLowerCase() !== "pre") return `\`${(node.textContent ?? "").replace(/`/g, "\\`")}\``;
    if (tag === "pre") {
      const code = node.textContent ?? "";
      const language = node.querySelector("code")?.className.match(/language-([\w-]+)/)?.[1] ?? "";
      return `

\`\`\`${language}
${code.replace(/\n$/, "")}
\`\`\`

`;
    }
    if (tag === "a") {
      const label = normalizeText(children()) || node.getAttribute("href") || "";
      const href = node.getAttribute("href") || "";
      return href ? `[${label}](${href})` : label;
    }
    if (tag === "img") {
      const src = node.getAttribute("src") || "";
      const alt = escapeInline(node.getAttribute("alt") || "\u56FE\u7247");
      return src ? `![${alt}](${src})` : alt;
    }
    if (tag === "blockquote") {
      return `${normalizeText(children()).split("\n").map((line) => `> ${line}`).join("\n")}

`;
    }
    if (tag === "ul" || tag === "ol") {
      const ordered = tag === "ol";
      const items = [...node.children].filter((child) => child.tagName.toLowerCase() === "li");
      return items.map((item, index) => {
        const body = normalizeText([...item.childNodes].map((child) => nodeToMarkdown(child, listDepth + 1)).join(""));
        const prefix = ordered ? `${index + 1}. ` : "- ";
        const indent = "  ".repeat(listDepth);
        return `${indent}${prefix}${body.replace(/\n/g, `
${indent}  `)}`;
      }).join("\n") + "\n\n";
    }
    if (tag === "table") {
      const rows = [...node.querySelectorAll("tr")].map((row) => [...row.querySelectorAll(":scope > th, :scope > td")].map((cell) => normalizeText(nodeToMarkdown(cell)).replace(/\|/g, "\\|")));
      if (!rows.length) return "";
      const width = Math.max(...rows.map((row) => row.length));
      const header = [...rows[0], ...Array(Math.max(0, width - rows[0].length)).fill("")];
      const body = rows.slice(1).map((row) => [...row, ...Array(Math.max(0, width - row.length)).fill("")]);
      return `| ${header.join(" | ")} |
| ${header.map(() => "---").join(" | ")} |
${body.map((row) => `| ${row.join(" | ")} |`).join("\n")}

`;
    }
    if (tag === "hr") return "\n---\n\n";
    if (tag === "li" || tag === "td" || tag === "th") return children();
    if (["div", "section", "article", "main"].includes(tag)) return children();
    return children();
  }
  function elementToMarkdown(element) {
    if (!(element instanceof HTMLElement)) return "";
    const clone = element.cloneNode(true);
    clone.querySelectorAll('button, time, [data-testid^="message_action_"], [data-testid="audio_play_button"]').forEach((item) => item.remove());
    return normalizeText(nodeToMarkdown(clone));
  }
  function setContentEditableText(input, text) {
    input.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(input);
    selection?.removeAllRanges();
    selection?.addRange(range);
    document.execCommand("delete");
    document.execCommand("insertText", false, text);
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function setTextareaText(input, text) {
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
    if (setter) setter.call(input, text);
    else input.value = text;
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function installProviderHarness(options) {
    const marker = `__multiAiRoundtableProvider_${options.provider}_v2`;
    const scope = globalThis;
    const installed = scope[marker];
    if (installed?.listener && chrome.runtime.onMessage.hasListener(installed.listener)) return;
    emitProviderEvent({ type: "PROVIDER_READY", provider: options.provider });
    const listener = (message, _sender, sendResponse) => {
      if (typeof message?.replyAcceleration === "boolean") replyAccelerationEnabled = message.replyAcceleration;
      if (typeof message?.privateGame === "boolean") {
        if (message.privateGame) setPrivateGameCurtain(true);
        else if (!privateGameOperations.size) setPrivateGameCurtain(false);
      }
      if (typeof message?.pageFramePump === "boolean") {
        if (pageFramesEnabled && !message.pageFramePump) controlPageFrames("stop");
        pageFramesEnabled = message.pageFramePump;
        if (pageFramesEnabled) controlPageFrames("start");
      }
      if (message?.type === "PROVIDER_CONFIG") {
        sendResponse({ success: true });
        return false;
      }
      if (message?.type === "PROVIDER_PING") {
        if (!options.ready) {
          sendResponse({ success: true, provider: options.provider, protocolVersion: 2 });
          return false;
        }
        Promise.resolve(options.ready()).then((ready2) => sendResponse({ success: Boolean(ready2), provider: options.provider, protocolVersion: 2 })).catch(() => sendResponse({ success: false, provider: options.provider }));
        return true;
      }
      if (message?.type === "PROVIDER_SEND") {
        const operationId = String(message.operationId ?? crypto.randomUUID());
        if (message.privateGame === true) {
          privateGameOperations.add(operationId);
          setPrivateGameCurtain(true);
        }
        if (operationPhases.has(operationId)) {
          checkDomNow();
          sendResponse({ success: true, phase: operationPhases.get(operationId) });
          return false;
        }
        operationPhases.set(operationId, "sending");
        beginOperationKeepAlive(operationId);
        options.send(message.payload, operationId).then(() => {
          if (operationPhases.get(operationId) === "sending") operationPhases.set(operationId, "monitoring");
          sendResponse({ success: true, phase: operationPhases.get(operationId) });
        }).catch(async (error) => {
          const terminal = terminalEvents.get(operationId);
          if (terminal?.type === "PROVIDER_RESPONSE_COMPLETED") {
            sendResponse({ success: true, phase: "completed" });
            return;
          }
          if (options.tryFinalize) {
            try {
              if (await options.tryFinalize(operationId)) {
                sendResponse({ success: true, phase: "completed" });
                return;
              }
            } catch {
            }
          }
          const text = error instanceof Error ? error.message : String(error);
          emitProviderEvent({ type: "PROVIDER_ERROR", provider: options.provider, operationId, error: text });
          sendResponse({ success: false, error: text });
        });
        return true;
      }
      if (message?.type === "PROVIDER_CANCEL") {
        const cancelOpId = message.operationId ? String(message.operationId) : void 0;
        if (cancelOpId) {
          clearPendingDelta(cancelOpId);
          privateGameOperations.delete(cancelOpId);
        }
        options.cancel(cancelOpId).then(async () => {
          endOperationKeepAlive(cancelOpId);
          if (cancelOpId) {
            operationPhases.delete(cancelOpId);
            terminalEvents.delete(cancelOpId);
            await chrome.storage.local.remove([`${BASELINE_KEY_PREFIX}${cancelOpId}`, `${TERMINAL_KEY_PREFIX}${cancelOpId}`]).catch(() => void 0);
          }
          sendResponse({ success: true });
        }).catch((error) => sendResponse({ success: false, error: error instanceof Error ? error.message : String(error) }));
        return true;
      }
      if (message?.type === "PROVIDER_CHECK" || message?.type === "PROVIDER_RESUME_MONITOR") {
        const operationId = String(message.operationId ?? "");
        void (async () => {
          checkDomNow();
          const key = `${TERMINAL_KEY_PREFIX}${operationId}`;
          const saved = await chrome.storage.local.get(key);
          const terminal = terminalEvents.get(operationId) ?? saved[key];
          if (terminal) {
            emitProviderEvent(terminal);
            return { success: true, phase: "terminal" };
          }
          if (message.tryFinalize === true && options.tryFinalize && await options.tryFinalize(operationId)) {
            return { success: true, phase: "terminal" };
          }
          const phase = operationPhases.get(operationId);
          if (phase && (phase !== "monitoring" && phase !== "unconfirmed" || !replyAccelerationEnabled || Date.now() - (monitorActivity.get(operationId) ?? 0) < 3e4)) return { success: true, phase };
          if (!options.resumeMonitor) return { success: false, error: "\u5F53\u524D\u7F51\u9875\u4E0D\u652F\u6301\u6062\u590D\u76D1\u542C" };
          operationPhases.set(operationId, "monitoring");
          beginOperationKeepAlive(operationId);
          try {
            let resume = monitorResumes.get(operationId);
            if (!resume) {
              noteMonitorActivity(operationId);
              resume = options.resumeMonitor(operationId);
              monitorResumes.set(operationId, resume);
            }
            try {
              await resume;
            } finally {
              if (monitorResumes.get(operationId) === resume) monitorResumes.delete(operationId);
            }
            return { success: true, phase: operationPhases.get(operationId), resumed: true };
          } catch (error) {
            operationPhases.delete(operationId);
            endOperationKeepAlive(operationId);
            emitProviderEvent({ type: "PROVIDER_ERROR", provider: options.provider, operationId, error: error instanceof Error ? error.message : String(error) });
            throw error;
          }
        })().then(sendResponse).catch((error) => sendResponse({ success: false, error: error instanceof Error ? error.message : String(error) }));
        return true;
      }
      return false;
    };
    chrome.runtime.onMessage.addListener(listener);
    scope[marker] = { listener };
  }

  // src/content/qwenwork.ts
  var PROVIDER = "qwenwork";
  var JOURNAL_PREFIX = "multiAiRoundtableQwenwork:";
  var activeOperationId = null;
  var monitorAbort = 0;
  var INPUT_SELECTORS = [
    '[data-slot="composer"] [contenteditable="true"]',
    '[data-slot="composer"] textarea',
    '[data-slot="textarea-wrapper"] textarea',
    '[data-slot="textarea-wrapper"] [contenteditable="true"]',
    'div.ProseMirror[contenteditable="true"]',
    '[data-slate-editor="true"][contenteditable="true"]',
    '[role="textbox"][contenteditable="true"]',
    'textarea[placeholder*="\u63CF\u8FF0"]',
    "textarea:not([readonly])"
  ];
  function normalized(value) {
    return value.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }
  function findInput() {
    if (/\/(signin|biz\/signin|oauth\/signin)(\/|$)/.test(location.pathname)) {
      throw new Error("\u5343\u95EE\u529E\u516C\u5F53\u524D\u5904\u4E8E\u767B\u5F55\u9875\uFF0C\u8BF7\u5148\u767B\u5F55");
    }
    for (const selector of INPUT_SELECTORS) {
      const matches = [...document.querySelectorAll(selector)].filter(visible);
      const input = matches.at(-1);
      if (input) return input;
    }
    throw new Error("\u627E\u4E0D\u5230\u5343\u95EE\u529E\u516C\u8F93\u5165\u6846\uFF0C\u8BF7\u786E\u8BA4\u5DF2\u5728\u7F51\u9875\u7AEF\u767B\u5F55");
  }
  function readInputText(input) {
    if (input instanceof HTMLTextAreaElement) return normalized(input.value);
    const clone = input.cloneNode(true);
    clone.querySelectorAll("[data-slate-zero-width], [data-placeholder]").forEach((el) => {
      if (!el.textContent?.trim()) el.remove();
    });
    return normalized(clone.innerText || clone.textContent || "");
  }
  async function writeInputText(input, text) {
    if (input instanceof HTMLTextAreaElement) {
      setTextareaText(input, text);
      return;
    }
    if (input.hasAttribute("data-slate-editor")) {
      input.focus();
      document.execCommand("selectAll");
      document.execCommand("delete");
      const transfer = new DataTransfer();
      transfer.setData("text/plain", text);
      input.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: transfer }));
      await sleep(80);
      if (!readInputText(input)) setContentEditableText(input, text);
      return;
    }
    setContentEditableText(input, text);
  }
  function findCancelButton() {
    const candidates = [...document.querySelectorAll('button, [role="button"]')].filter(visible);
    return candidates.find((btn) => {
      const label = `${btn.getAttribute("aria-label") || ""} ${btn.getAttribute("title") || ""} ${btn.textContent || ""}`;
      return /停止生成|正在停止|停止运行|stop generating|stopping/i.test(label);
    }) ?? null;
  }
  function findSendButton() {
    if (findCancelButton()) return null;
    const composer = document.querySelector('[data-slot="composer"]') ?? document.body;
    const buttons = [...composer.querySelectorAll('button, [role="button"]')].filter(
      (btn) => visible(btn) && !btn.disabled && btn.getAttribute("aria-disabled") !== "true"
    );
    const exact = buttons.find((btn) => {
      const label = `${btn.getAttribute("aria-label") || ""} ${btn.getAttribute("title") || ""} ${btn.textContent || ""}`;
      return /发送消息|send message/i.test(label) && !/发送到队列|停止/i.test(label);
    });
    if (exact) return exact;
    const submit = [...composer.querySelectorAll('button[type="submit"]:not(:disabled)')].filter((btn) => visible(btn) && !/取消|连接|配置|队列|停止/i.test(`${btn.getAttribute("aria-label") || ""} ${btn.textContent || ""}`)).at(-1);
    return submit ?? null;
  }
  function triggerClick(button) {
    button.focus();
    const opts = { bubbles: true, cancelable: true, composed: true };
    try {
      button.dispatchEvent(new PointerEvent("pointerdown", { ...opts, pointerId: 1, pointerType: "mouse", isPrimary: true, buttons: 1 }));
    } catch {
    }
    button.dispatchEvent(new MouseEvent("mousedown", { ...opts, buttons: 1 }));
    try {
      button.dispatchEvent(new PointerEvent("pointerup", { ...opts, pointerId: 1, pointerType: "mouse", isPrimary: true, buttons: 0 }));
    } catch {
    }
    button.dispatchEvent(new MouseEvent("mouseup", { ...opts, buttons: 0 }));
    button.click();
  }
  function triggerEnter(input) {
    input.focus();
    const key = { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true, composed: true };
    input.dispatchEvent(new KeyboardEvent("keydown", key));
    input.dispatchEvent(new KeyboardEvent("keyup", key));
  }
  async function uploadAttachments(payload) {
    if (!payload.attachments.length) return;
    const composer = document.querySelector('[data-slot="composer"]');
    const fileInput = composer?.querySelector('input[type="file"][multiple], input[type="file"]') ?? document.querySelector('input[type="file"][multiple], input[type="file"]');
    if (!fileInput) throw new Error("\u5343\u95EE\u529E\u516C\u5F53\u524D\u9875\u9762\u627E\u4E0D\u5230\u9644\u4EF6\u4E0A\u4F20\u5165\u53E3");
    setFileInputFiles(fileInput, payload.attachments);
    await waitForUploadReady({
      uploading: () => Boolean(document.querySelector('[aria-busy="true"], [title*="\u4E0A\u4F20\u4E2D"]')),
      sendReady: () => Boolean(findSendButton())
    });
  }
  function turnElements() {
    const turns = [...document.querySelectorAll('[data-slot="session-turn"]')].filter(visible);
    if (turns.length) return turns;
    const fallbacks = [...document.querySelectorAll(
      '[data-message-author-role="assistant"], [data-role="assistant"], .qk-markdown, .markdown-body'
    )].filter(visible);
    return fallbacks;
  }
  function latestTurn() {
    return turnElements().at(-1) ?? null;
  }
  var EXCLUDED_TURN_NODES = [
    '[data-slot="session-turn-footer-area"]',
    '[data-slot="session-turn-footer"]',
    '[data-slot="satisfaction-feedback"]',
    '[data-slot="feedback-satisfaction-actions"]',
    '[data-message-author-role="user"]',
    '[data-role="user"]',
    '[class*="thinking" i]',
    '[class*="reasoning" i]',
    '[class*="tool-call" i]',
    '[class*="user-message" i]'
  ].join(",");
  function readTurnResponse(turn, sentText) {
    if (!turn) return "";
    const markdownCandidates = [...turn.querySelectorAll(
      '.markdown-body, .qk-markdown, .prose, [class*="markdown" i]'
    )].filter((node) => visible(node) && !node.closest(EXCLUDED_TURN_NODES));
    const topNodes = markdownCandidates.filter(
      (node, idx) => !markdownCandidates.some((other, oIdx) => oIdx !== idx && other.contains(node))
    );
    if (topNodes.length) {
      const filtered = sentText ? topNodes.filter((n) => !composerTextMatches(n.textContent || "", sentText)) : topNodes;
      const text = filtered.map((node) => {
        const clone2 = node.cloneNode(true);
        clone2.querySelectorAll(EXCLUDED_TURN_NODES).forEach((el) => el.remove());
        return elementToMarkdown(clone2);
      }).filter(Boolean).join("\n\n").trim();
      if (text) return text;
    }
    const clone = turn.cloneNode(true);
    clone.querySelectorAll(EXCLUDED_TURN_NODES).forEach((el) => el.remove());
    if (sentText) {
      for (const child of [...clone.querySelectorAll("div, p, section, header")]) {
        if (child.children.length === 0 && composerTextMatches(child.textContent || "", sentText)) {
          child.remove();
        }
      }
    }
    const md = elementToMarkdown(clone);
    if (sentText && composerTextMatches(md, sentText)) return "";
    return md;
  }
  function generationActive() {
    if (findCancelButton()) return true;
    const turn = latestTurn();
    if (!turn) return false;
    return Boolean(turn.querySelector('[aria-busy="true"], [data-streaming="true"]'));
  }
  function responseLooksComplete() {
    const turn = latestTurn();
    if (!turn || generationActive()) return false;
    const footer = turn.querySelector('[data-slot="session-turn-footer"]');
    if (footer && visible(footer) && footer.querySelectorAll("button").length > 0) return true;
    return Boolean(turn.querySelector('button[aria-pressed], button[aria-label*="\u590D\u5236"], button[aria-label*="Copy" i]'));
  }
  function submissionConfirmed(journal) {
    const turns = turnElements();
    if (turns.length > journal.baselineTurns) return true;
    if (location.href !== journal.beforeUrl && (turns.length > 0 || generationActive())) return true;
    try {
      const input = findInput();
      return !readInputText(input) && (generationActive() || location.href !== journal.beforeUrl);
    } catch {
      return generationActive();
    }
  }
  async function saveJournal(journal) {
    await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${journal.operationId}`]: journal });
  }
  async function loadJournal(operationId) {
    const key = `${JOURNAL_PREFIX}${operationId}`;
    const saved = await chrome.storage.local.get(key);
    const val = saved[key];
    if (!val || val.operationId !== operationId || typeof val.baselineTurns !== "number") return null;
    return val;
  }
  async function clearJournal(operationId) {
    if (operationId) await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId}`).catch(() => void 0);
  }
  async function monitorResponse(operationId, generation, journal) {
    let started = false;
    let sawGeneration = false;
    let last = "";
    let lastChangeAt = Date.now();
    const startedAt = Date.now();
    while (generation === monitorAbort && Date.now() - startedAt < PROVIDER_MONITOR_MAX_MS) {
      noteMonitorActivity(operationId);
      const generating = generationActive();
      sawGeneration ||= generating;
      const count = turnElements().length;
      const navigated = location.href !== journal.beforeUrl && count > 0;
      if (!started && count <= journal.baselineTurns && !navigated) {
        await waitForDomMutation();
        continue;
      }
      const text = readTurnResponse(latestTurn(), journal.sentText);
      if (text && text !== last) {
        if (!started) {
          started = true;
          emitProviderEvent({ type: "PROVIDER_RESPONSE_STARTED", provider: PROVIDER, operationId });
        }
        last = text;
        lastChangeAt = Date.now();
        emitProviderEvent({ type: "PROVIDER_RESPONSE_DELTA", provider: PROVIDER, operationId, text });
      } else if (started && text === last) {
        const explicitComplete = responseLooksComplete();
        if (responseCompletionReady({
          lastChangeAt,
          explicitComplete,
          generationActive: generating,
          observedGenerationComplete: sawGeneration && !generating,
          agentMode: true
        })) {
          emitProviderEvent({ type: "PROVIDER_RESPONSE_COMPLETED", provider: PROVIDER, operationId, text: last });
          if (activeOperationId === operationId) activeOperationId = null;
          await clearJournal(operationId);
          return;
        }
      }
      await waitForDomMutation();
    }
    if (generation === monitorAbort) {
      await clearJournal(operationId);
      emitProviderEvent({ type: "PROVIDER_ERROR", provider: PROVIDER, operationId, error: "\u5343\u95EE\u529E\u516C\u4EFB\u52A1\u76D1\u542C\u8D85\u65F6\uFF0C\u672A\u786E\u8BA4\u6267\u884C\u7ED3\u675F" });
    }
  }
  function startMonitor(operationId, generation, journal) {
    void monitorResponse(operationId, generation, journal).catch((error) => {
      if (generation !== monitorAbort) return;
      void clearJournal(operationId);
      emitProviderEvent({
        type: "PROVIDER_ERROR",
        provider: PROVIDER,
        operationId,
        error: error instanceof Error ? error.message : String(error)
      });
    });
  }
  async function tryFinalize(operationId) {
    if (activeOperationId && activeOperationId !== operationId) return false;
    const journal = await loadJournal(operationId);
    if (!journal) return false;
    activeOperationId = operationId;
    return recoverStableProviderReply({
      operationId,
      provider: PROVIDER,
      readSnapshot: () => {
        const count = turnElements().length;
        const belongs = count > journal.baselineTurns || location.href !== journal.beforeUrl && count > 0;
        return {
          owned: activeOperationId === operationId && submissionConfirmed(journal) && belongs,
          text: readTurnResponse(latestTurn(), journal.sentText),
          generating: generationActive()
        };
      },
      onFinalized: async () => {
        monitorAbort += 1;
        activeOperationId = null;
        await clearJournal(operationId);
      }
    });
  }
  async function send(payload, operationId) {
    activeOperationId = operationId;
    const generation = ++monitorAbort;
    const input = findInput();
    const journal = {
      operationId,
      sentText: payload.text,
      beforeUrl: location.href,
      baselineTurns: turnElements().length,
      phase: "sending"
    };
    await saveJournal(journal);
    await uploadAttachments(payload);
    if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
    await writeInputText(input, payload.text);
    await sleep(280);
    if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
    const sendBtn = findSendButton();
    if (sendBtn) triggerClick(sendBtn);
    else triggerEnter(input);
    try {
      await confirmProviderSubmission(operationId, {
        attemptTimeoutMs: 4500,
        current: () => activeOperationId === operationId && generation === monitorAbort,
        submitted: () => submissionConfirmed(journal),
        retry: () => {
          try {
            const fresh = findInput();
            if (!composerTextMatches(readInputText(fresh), payload.text)) return;
            const btn = findSendButton();
            if (btn) triggerClick(btn);
            else triggerEnter(fresh);
          } catch {
          }
        }
      });
      journal.phase = "monitoring";
      await saveJournal(journal);
    } catch (error) {
      await clearJournal(operationId);
      throw error;
    }
    startMonitor(operationId, generation, journal);
  }
  async function resumeMonitor(operationId) {
    activeOperationId = operationId;
    const generation = ++monitorAbort;
    const journal = await loadJournal(operationId);
    if (!journal) throw new Error("\u5343\u95EE\u529E\u516C\u7F3A\u5C11\u672C\u6B21\u53D1\u9001\u8BB0\u5F55\uFF0C\u505C\u6B62\u6062\u590D\u4EE5\u514D\u8BEF\u6536\u65E7\u56DE\u7B54");
    if (journal.phase === "sending") {
      await confirmProviderSubmission(operationId, {
        attemptTimeoutMs: 4500,
        current: () => activeOperationId === operationId && generation === monitorAbort,
        submitted: () => submissionConfirmed(journal),
        retry: () => {
          try {
            const fresh = findInput();
            if (composerTextMatches(readInputText(fresh), journal.sentText)) {
              const btn = findSendButton();
              if (btn) triggerClick(btn);
              else triggerEnter(fresh);
            }
          } catch {
          }
        }
      });
      journal.phase = "monitoring";
      await saveJournal(journal);
    }
    startMonitor(operationId, generation, journal);
  }
  async function cancel(operationId) {
    if (operationId && activeOperationId && operationId !== activeOperationId) return;
    monitorAbort += 1;
    const btn = findCancelButton();
    if (btn) triggerClick(btn);
    await clearJournal(operationId || activeOperationId || void 0);
    activeOperationId = null;
  }
  function ready() {
    try {
      return Boolean(findInput());
    } catch {
      return false;
    }
  }
  installProviderHarness({ provider: PROVIDER, send, cancel, resumeMonitor, tryFinalize, ready });
})();
