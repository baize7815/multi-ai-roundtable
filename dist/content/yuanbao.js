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

  // src/content/yuanbao.ts
  var PROVIDER = "yuanbao";
  var JOURNAL_PREFIX = "multiAiRoundtableYuanbao:";
  var STRUCTURE_PROBE_MS = 9e4;
  var activeOperationId = null;
  var monitorAbort = 0;
  var SEND_BUTTON_ID = "yuanbao-send-btn";
  var INPUT_SELECTORS = [
    '#search-bar .ql-editor[contenteditable="true"]',
    '.agent-chat__input-box .ql-editor[contenteditable="true"]',
    '.ql-editor[contenteditable="true"]',
    'div[role="textbox"][contenteditable="true"]',
    "textarea",
    'div[contenteditable="true"]'
  ];
  var SEND_SELECTORS = [
    `#${SEND_BUTTON_ID}`,
    '[class*="SendButton_sendButton"]',
    '[data-new-input-control="send"] [aria-label="\u53D1\u9001"]',
    'button[class*="send-btn"]',
    'button[aria-label="\u53D1\u9001"]'
  ];
  var STOP_SELECTORS = [
    `#${SEND_BUTTON_ID}[aria-label*="\u505C\u6B62"]`,
    `#${SEND_BUTTON_ID}[aria-label*="stop" i]`,
    `#${SEND_BUTTON_ID}[class*="stop" i]`,
    `#${SEND_BUTTON_ID}[class*="pause" i]`,
    `#${SEND_BUTTON_ID}[class*="loading" i]`,
    `#${SEND_BUTTON_ID}[class*="generat" i]`,
    '[class*="SendButton"][class*="stop" i]',
    '[class*="stop-btn"]',
    '[aria-label*="\u505C\u6B62\u751F\u6210"]',
    '[aria-label*="\u505C\u6B62\u56DE\u7B54"]',
    '[title*="\u505C\u6B62"]'
  ];
  var AI_ITEM_SELECTORS = [
    ".agent-chat__list__item--ai",
    '[class*="list__item--ai"]',
    '[class*="chat__bubble--ai"]'
  ];
  var MARKDOWN_SELECTORS = [".hyc-content-md", ".hyc-common-markdown", '[class*="content-md"]', '[class*="markdown"]'];
  var NOISE_SELECTOR = '[class*="reasoner"], [class*="think"], [class*="toolbar"], [class*="reference"], [class*="suggest"], [class*="follow-up"]';
  function queryAll(selectors, root = document) {
    for (const selector of selectors) {
      const found = [...root.querySelectorAll(selector)].filter(visible);
      if (found.length) return found;
    }
    return [];
  }
  function findInput() {
    for (const selector of INPUT_SELECTORS) {
      const candidates = [...document.querySelectorAll(selector)].filter(visible);
      const input = candidates.filter((item) => !item.closest('[class*="list__item"]')).at(-1);
      if (input) return input;
    }
    throw new Error("\u627E\u4E0D\u5230\u5143\u5B9D\u8F93\u5165\u6846\uFF08\u9875\u9762\u7ED3\u6784\u53EF\u80FD\u5DF2\u53D8\u5316\uFF0C\u6216\u5C1A\u672A\u767B\u5F55\uFF09");
  }
  function readInput(input) {
    return input instanceof HTMLTextAreaElement ? input.value : input.innerText || input.textContent || "";
  }
  function writeInput(input, text) {
    if (input instanceof HTMLTextAreaElement) setTextareaText(input, text);
    else setContentEditableText(input, text);
  }
  function isDisabled(element) {
    return element.getAttribute("aria-disabled") === "true" || element.hasAttribute("disabled") || /(?:^|[\s_-])disabled(?:$|[\s_-])/i.test(element.className.toString());
  }
  function isStopControl(element) {
    return STOP_SELECTORS.some((selector) => element.matches(selector));
  }
  function composerEmpty() {
    try {
      return !readInput(findInput()).trim();
    } catch {
      return false;
    }
  }
  function sendButtonInStopMode() {
    const button = document.getElementById(SEND_BUTTON_ID);
    if (!(button instanceof HTMLElement) || !visible(button) || isDisabled(button)) return null;
    return composerEmpty() ? button : null;
  }
  function findSendButton() {
    if (sendButtonInStopMode()) return null;
    for (const selector of SEND_SELECTORS) {
      const button = [...document.querySelectorAll(selector)].filter(visible).find((item) => !isDisabled(item) && !isStopControl(item) && !item.closest('[class*="list__item"]'));
      if (button) return button;
    }
    return null;
  }
  function findCancelButton() {
    for (const selector of STOP_SELECTORS) {
      const button = [...document.querySelectorAll(selector)].filter(visible).find((item) => !item.closest('[class*="list__item"]'));
      if (button) return button;
    }
    return sendButtonInStopMode();
  }
  function aiItems() {
    return queryAll(AI_ITEM_SELECTORS);
  }
  function latestAssistant() {
    return aiItems().at(-1) ?? null;
  }
  function responseCount() {
    return aiItems().length;
  }
  function replyNodes(item) {
    for (const selector of MARKDOWN_SELECTORS) {
      const nodes = [...item.querySelectorAll(selector)].filter((node) => visible(node) && !node.closest(NOISE_SELECTOR));
      const outer = nodes.filter((node) => !nodes.some((other) => other !== node && other.contains(node)));
      if (outer.length) return outer;
    }
    return [];
  }
  function readResponse() {
    const item = latestAssistant();
    if (!item) return "";
    const nodes = replyNodes(item);
    if (nodes.length) return nodes.map((node) => elementToMarkdown(node)).filter(Boolean).join("\n\n");
    const clone = item.cloneNode(true);
    clone.querySelectorAll(NOISE_SELECTOR).forEach((node) => node.remove());
    return elementToMarkdown(clone);
  }
  function isStreaming() {
    if (findCancelButton()) return true;
    const item = latestAssistant();
    return Boolean(item?.querySelector('[class*="loading"], [class*="typing"], [class*="cursor"], [class*="streaming"], [class*="generating"]'));
  }
  function responseLooksComplete() {
    const item = latestAssistant();
    if (!item || isStreaming()) return false;
    return Boolean(item.querySelector('[class*="toolbar__copy"], [class*="toolbar"] [class*="copy"], [aria-label*="\u590D\u5236"], [title*="\u590D\u5236"], [aria-label*="Copy" i]'));
  }
  async function monitorResponse(operationId, generation, baselineCount) {
    let started = false;
    let sawGeneration = false;
    let last = "";
    let lastChangeAt = Date.now();
    const startedAt = Date.now();
    while (generation === monitorAbort && Date.now() - startedAt < PROVIDER_MONITOR_MAX_MS) {
      noteMonitorActivity(operationId);
      const generating = isStreaming();
      sawGeneration ||= generating;
      const count = responseCount();
      if (!started && count <= baselineCount) {
        if (!generating && Date.now() - startedAt > STRUCTURE_PROBE_MS) {
          await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId}`).catch(() => void 0);
          emitProviderEvent({ type: "PROVIDER_ERROR", provider: PROVIDER, operationId, error: "\u5143\u5B9D\u9875\u9762\u91CC\u6CA1\u6709\u51FA\u73B0\u65B0\u7684\u56DE\u590D\u8282\u70B9\uFF08\u9875\u9762\u7ED3\u6784\u53EF\u80FD\u5DF2\u53D8\u5316\uFF0C\u9700\u8981\u66F4\u65B0\u9002\u914D\u811A\u672C\uFF1B\u4E5F\u53EF\u80FD\u662F\u672A\u767B\u5F55\u6216\u89E6\u53D1\u4E86\u9A8C\u8BC1\uFF09" });
          return;
        }
        await waitForDomMutation();
        continue;
      }
      const text = readResponse();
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
          generationActive: !explicitComplete && generating,
          observedGenerationComplete: sawGeneration && !generating,
          // Search / tool steps can pause the visible text for a while.
          visibleFallbackMs: 15e3,
          hiddenFallbackMs: 2e4
        })) {
          emitProviderEvent({ type: "PROVIDER_RESPONSE_COMPLETED", provider: PROVIDER, operationId, text: last });
          if (activeOperationId === operationId) activeOperationId = null;
          await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId}`);
          return;
        }
      }
      await waitForDomMutation();
    }
    if (generation === monitorAbort) {
      await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId}`).catch(() => void 0);
      emitProviderEvent({ type: "PROVIDER_ERROR", provider: PROVIDER, operationId, error: "\u5143\u5B9D\u76D1\u542C\u8D85\u65F6\uFF0C\u672A\u786E\u8BA4\u56DE\u590D\u751F\u6210\u7ED3\u675F" });
    }
  }
  function startMonitor(operationId, generation, baselineCount) {
    void monitorResponse(operationId, generation, baselineCount).catch((error) => {
      if (generation === monitorAbort && activeOperationId === operationId) emitProviderEvent({ type: "PROVIDER_ERROR", provider: PROVIDER, operationId, error: error instanceof Error ? error.message : String(error) });
    });
  }
  function inputMatchesPayload(input, text) {
    const normalize = (value) => value.replace(/\s+/g, " ").trim();
    return normalize(readInput(input)) === normalize(text);
  }
  function pressEnter(input) {
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true }));
  }
  function submit(input) {
    const button = findSendButton();
    if (button) button.click();
    else pressEnter(input);
  }
  function inputCleared(baselineCount) {
    try {
      const fresh = findInput();
      return !readInput(fresh).trim() && (responseCount() > baselineCount || Boolean(findCancelButton()));
    } catch {
      return false;
    }
  }
  async function tryFinalize(operationId) {
    if (activeOperationId && activeOperationId !== operationId) return false;
    const key = `${JOURNAL_PREFIX}${operationId}`;
    const saved = await chrome.storage.local.get(key);
    const marker = saved[key];
    if (!marker || marker.operationId !== operationId || !Number.isInteger(marker.baselineCount)) return false;
    activeOperationId = operationId;
    return recoverStableProviderReply({
      operationId,
      provider: PROVIDER,
      readSnapshot: () => ({
        owned: activeOperationId === operationId && responseCount() > marker.baselineCount,
        text: readResponse(),
        generating: !responseLooksComplete() && isStreaming()
      }),
      onFinalized: async () => {
        monitorAbort += 1;
        activeOperationId = null;
        await chrome.storage.local.remove(key).catch(() => void 0);
      }
    });
  }
  async function send(payload, operationId) {
    activeOperationId = operationId;
    monitorAbort += 1;
    const generation = monitorAbort;
    const input = findInput();
    const baselineCount = responseCount();
    const journal = { operationId, baselineCount, sentText: payload.text, phase: "sending" };
    await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${operationId}`]: journal });
    if (payload.attachments.length) throw new Error("\u5143\u5B9D\u6682\u4E0D\u652F\u6301\u901A\u8FC7\u672C\u6269\u5C55\u4E0A\u4F20\u9644\u4EF6");
    if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
    writeInput(input, payload.text);
    await sleep(300);
    if (activeOperationId !== operationId || generation !== monitorAbort) throw new Error("AI \u64CD\u4F5C\u5DF2\u4E2D\u65AD");
    submit(input);
    await confirmProviderSubmission(operationId, {
      current: () => activeOperationId === operationId && generation === monitorAbort,
      submitted: () => inputCleared(baselineCount),
      retry: () => {
        const fresh = findInput();
        if (inputMatchesPayload(fresh, payload.text)) submit(fresh);
      }
    });
    journal.phase = "monitoring";
    await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${operationId}`]: journal });
    startMonitor(operationId, generation, baselineCount);
  }
  async function resumeMonitor(operationId) {
    activeOperationId = operationId;
    monitorAbort += 1;
    const generation = monitorAbort;
    const saved = await chrome.storage.local.get(`${JOURNAL_PREFIX}${operationId}`);
    const journal = saved[`${JOURNAL_PREFIX}${operationId}`];
    if (!journal) throw new Error("\u5143\u5B9D\u7F3A\u5C11\u672C\u6B21\u53D1\u9001\u8BB0\u5F55\uFF0C\u505C\u6B62\u6062\u590D\u4EE5\u514D\u8BFB\u53D6\u65E7\u56DE\u590D");
    if (journal.phase === "sending") {
      await confirmProviderSubmission(operationId, {
        current: () => activeOperationId === operationId && generation === monitorAbort,
        submitted: () => inputCleared(journal.baselineCount),
        retry: () => {
          const fresh = findInput();
          if (inputMatchesPayload(fresh, journal.sentText)) submit(fresh);
        }
      });
      journal.phase = "monitoring";
      await chrome.storage.local.set({ [`${JOURNAL_PREFIX}${operationId}`]: journal });
    }
    startMonitor(operationId, generation, journal.baselineCount);
  }
  async function cancel(operationId) {
    if (operationId && activeOperationId && operationId !== activeOperationId) return;
    monitorAbort += 1;
    findCancelButton()?.click();
    await chrome.storage.local.remove(`${JOURNAL_PREFIX}${operationId || activeOperationId}`);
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
