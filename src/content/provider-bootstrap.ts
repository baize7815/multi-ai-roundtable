import type { ProviderId } from '../shared/types';
import { setPrivateGameCurtain } from './privacy-curtain';

// The background checks tab ownership and pending work before waking the page.
const providers: Record<string, ProviderId> = {
  'chat.deepseek.com': 'deepseek',
  'www.kimi.com': 'kimi',
  'www.qianwen.com': 'qwen',
  'chatglm.cn': 'zhipu',
  'original.chatglm.cn': 'zhipu',
  'chatgpt.com': 'gpt',
  'gemini.google.com': 'gemini',
  'grok.com': 'grok',
  'wenxin.baidu.com': 'wenxin',
  'www.workbuddy.cn': 'workbuddy' as ProviderId,
  'workbuddy.cn': 'workbuddy' as ProviderId,
  'qwenwork.cn': 'qwenwork' as ProviderId,
  'www.qwenwork.cn': 'qwenwork' as ProviderId,
  'yuanbao.tencent.com': 'yuanbao'
};
const provider = providers[location.hostname];
if (provider) {
  void chrome.runtime.sendMessage({ type: 'PROVIDER_PAGE_BOOTSTRAP', provider })
    .then((resp: { privateGame?: boolean } | undefined) => {
      if (resp?.privateGame) setPrivateGameCurtain(true);
    })
    .catch(() => undefined);
}
