const CURTAIN_ID = '__multiAiRoundtablePrivacyCurtain';
let masked = false;
let originalTitle: string | undefined;
let titleObserver: MutationObserver | undefined;

function ensureCurtainElement(): void {
  if (!masked || typeof document === 'undefined' || typeof document.createElement !== 'function') return;
  const host = document.documentElement ?? document.body;
  if (!host) return;
  if (!document.getElementById(CURTAIN_ID)) {
    const curtain = document.createElement('div');
    curtain.id = CURTAIN_ID;
    curtain.setAttribute('aria-hidden', 'true');
    curtain.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:2147483647',
      'pointer-events:none',
      'user-select:none',
      'display:flex',
      'flex-direction:column',
      'align-items:center',
      'justify-content:center',
      'gap:10px',
      'padding:24px',
      'text-align:center',
      'background:radial-gradient(circle at 50% 38%, #1e293b 0%, #0f172a 78%)',
      'color:#e2e8f0',
      'font-family:system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif'
    ].join(';');
    const badge = document.createElement('div');
    badge.style.cssText = 'font-size:15px;font-weight:700;letter-spacing:0.02em;color:#f8fafc;';
    badge.textContent = '🎭 AI 推理对局加密推演中';
    const desc = document.createElement('div');
    desc.style.cssText = 'max-width:300px;font-size:12px;line-height:1.6;color:#94a3b8;';
    desc.textContent = '防剧透隐私遮罩已自动开启，底层页面正常渲染。请切回扩展侧边栏观战或操作，请勿关闭此窗口。';
    curtain.append(badge, desc);
    host.appendChild(curtain);
  }
  const safeTitle = 'AI 游戏后台 · 防剧透保护中';
  if (typeof document.title === 'string' && document.title !== safeTitle) {
    if (originalTitle === undefined && document.title) originalTitle = document.title;
    try { document.title = safeTitle; } catch { /* ignore */ }
  }
  if (!titleObserver && typeof MutationObserver === 'function' && document.head) {
    titleObserver = new MutationObserver(() => {
      if (masked && document.title !== safeTitle) {
        if (originalTitle === undefined && document.title) originalTitle = document.title;
        try { document.title = safeTitle; } catch { /* ignore */ }
      }
    });
    titleObserver.observe(document.head, { subtree: true, childList: true, characterData: true });
  }
}

export function setPrivateGameCurtain(enabled: boolean): void {
  if (enabled) {
    masked = true;
    ensureCurtainElement();
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', ensureCurtainElement, { once: true });
    }
    return;
  }
  if (!masked) return;
  masked = false;
  titleObserver?.disconnect();
  titleObserver = undefined;
  if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    document.getElementById(CURTAIN_ID)?.remove();
    if (originalTitle !== undefined) {
      try { document.title = originalTitle; } catch { /* ignore */ }
      originalTitle = undefined;
    }
  }
}
