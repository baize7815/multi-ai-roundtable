import { setPrivateGameCurtain } from './privacy-curtain';

void chrome.runtime.sendMessage({ type: 'PROVIDER_PAGE_BOOTSTRAP', provider: 'minimax' })
  .then((resp: { privateGame?: boolean } | undefined) => {
    if (resp?.privateGame) setPrivateGameCurtain(true);
  })
  .catch(() => undefined);
