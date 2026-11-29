import { test, expect } from '@playwright/test';
import { fetchWithTimeout } from '../../src/fetchWithTimeout';
import { createRetryScheduler } from '../../src/retryScheduler';

const draftKey = 'dnd2024-builder-draft-v1:web';
const seedDraft = {
  version: 1,
  savedAt: new Date().toISOString(),
  data: { name: 'Borrador recuperado', className: 'Mago', species: 'Humano', background: 'Soldado' },
  step: 1,
  classChosen: true,
  speciesChosen: false,
  backgroundChosen: false,
  backgroundSetup: false,
  speciesSetup: false,
  classSlide: 8,
  backgroundSlide: 0,
  speciesSlide: 7,
  rolledScores: [],
  rolledScoresByAbility: {}
};

test('@phase3 guarda automáticamente el progreso y lo recupera después de recargar', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.route('https://akbvedwkpjokphzridla.supabase.co/**', route => route.abort());
  await page.goto('./?webCreate=1');
  await expect(page.getByRole('heading', { name: '01. Concepto del personaje' })).toBeVisible();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page.getByRole('heading', { name: '02. Elige tu clase' })).toBeVisible();
  await expect.poll(() => page.evaluate(key => {
    const draft = JSON.parse(localStorage.getItem(key) || 'null');
    return draft?.step;
  }, draftKey)).toBe(1);
  await page.reload();
  await expect(page.getByRole('heading', { name: '02. Elige tu clase' })).toBeVisible();
});

test('@phase3 recupera un borrador web con elecciones existentes', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.addInitScript(({ key, draft }) => localStorage.setItem(key, JSON.stringify(draft)), { key: draftKey, draft: seedDraft });
  await page.route('https://akbvedwkpjokphzridla.supabase.co/**', route => route.abort());
  await page.goto('./?webCreate=1');
  await expect(page.getByRole('heading', { name: '02. Elige tu clase' })).toBeVisible();
  await expect(page.locator('.builder-class-title')).toHaveText('Mago');
});

test('@phase3 descartar un borrador inicia una creación limpia', async ({ page }) => {
  page.on('dialog', dialog => dialog.dismiss());
  await page.addInitScript(({ key, draft }) => localStorage.setItem(key, JSON.stringify(draft)), { key: draftKey, draft: seedDraft });
  await page.route('https://akbvedwkpjokphzridla.supabase.co/**', route => route.abort());
  await page.goto('./?webCreate=1');
  await expect(page.getByRole('heading', { name: '01. Concepto del personaje' })).toBeVisible();
  await expect(page.locator('.builder-class-title')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '02. Elige tu clase' })).toHaveCount(0);
});

test('@phase3 el timeout cubre también una respuesta cuyo cuerpo no termina', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_input, init) => {
    let streamController: ReadableStreamDefaultController<Uint8Array> | undefined;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        streamController = controller;
        controller.enqueue(new TextEncoder().encode('{"partial":'));
      }
    });
    init?.signal?.addEventListener('abort', () => streamController?.error(new DOMException('Aborted', 'AbortError')));
    return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  try {
    await expect(fetchWithTimeout('https://timeout.test/slow-body', {}, 40))
      .rejects.toThrow('La solicitud superó el límite de 1 segundos.');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('@phase3 conserva las respuestas HTTP y sus cuerpos', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('{"ok":true}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  try {
    const response = await fetchWithTimeout('https://timeout.test/ok', {}, 500);
    expect(response.ok).toBeTruthy();
    await expect(response.json()).resolves.toEqual({ ok: true });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('@phase3 el programador reintenta tras un fallo y se detiene cuando la sincronización se recupera', async () => {
  let attempts = 0;
  let recovered = false;
  let scheduler: ReturnType<typeof createRetryScheduler>;
  scheduler = createRetryScheduler(() => {
    attempts += 1;
    if (attempts === 1) scheduler.schedule(15);
    else recovered = true;
  });
  scheduler.schedule(15);
  expect(scheduler.isPending()).toBeTruthy();
  await new Promise(resolve => setTimeout(resolve, 50));
  expect(attempts).toBe(2);
  expect(recovered).toBeTruthy();
  expect(scheduler.isPending()).toBeFalsy();
});
