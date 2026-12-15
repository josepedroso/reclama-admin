// Estende o expect do Vitest com os matchers do @testing-library/jest-dom
// (ex.: toBeInTheDocument, toBeVisible) para os testes de componente.
import '@testing-library/jest-dom/vitest';
import { act, cleanup } from '@testing-library/react';
import { ConfigProvider, message } from 'antd';
import { createElement } from 'react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './src/mocks/server';

// jsdom nao implementa ResizeObserver — usado por varios componentes do AntD (Modal, Card...).
if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// jsdom nao implementa matchMedia — o AntD usa para observar breakpoints (Grid/Table/Layout).
if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

// `message.success/error` do AntD vive numa raiz React propria, que o cleanup() nao desmonta. Sem
// animacao, o destroy() remove os avisos na hora, sem timers pendentes depois do teardown.
ConfigProvider.config({
  holderRender: (children) =>
    createElement(ConfigProvider, { theme: { token: { motion: false } } }, children),
});

// Servidor MSW global para os testes de componente que consomem a API (CARD-16) — cada teste
// registra seus handlers via `server.use(...)` e o `resetHandlers` limpa entre testes.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
// Sem `globals: true` o Testing Library nao desmonta sozinho: sem isso, componentes de testes
// anteriores seguem vivos e disparam trabalho do React depois do teardown do jsdom.
afterEach(async () => {
  cleanup();
  await act(async () => message.destroy());
  server.resetHandlers();
});
afterAll(() => server.close());
