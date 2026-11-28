import { test, expect } from '@playwright/test';
import fs from 'node:fs';

test('genera y audita las 1.920 fichas completas con el generador real', async ({ page }) => {
  test.setTimeout(600000);
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('./?diagnostics-test=characters');
  await page.waitForFunction(() => Boolean((window as any).__FORJA_CHARACTER_DIAGNOSTICS__?.runMatrix));

  const report = await page.evaluate(() => (window as any).__FORJA_CHARACTER_DIAGNOSTICS__.runMatrix());
  fs.mkdirSync('diagnostics-output', { recursive: true });
  fs.writeFileSync('diagnostics-output/character-generation-matrix.json', JSON.stringify(report, null, 2));

  console.log('Matriz de generación real: ' + report.passed + ' aprobadas, ' + report.warnings + ' con advertencias y ' + report.failed + ' fallidas de ' + report.total + '.');
  expect(pageErrors, 'No deben producirse errores JavaScript durante la generación').toEqual([]);
  expect(report.total).toBe(1920);
  expect(report.passed + report.warnings).toBe(1920);
  expect(report.failed).toBe(0);
});
