import { test, expect } from '@playwright/test';

test('setFoV redraws an idle view', async ({ page }) => {
    await page.goto('http://localhost:5173/tests/export-animation-loop.html');
    await page.waitForFunction(() => window.aladin?.getBaseImageLayer()?.added);
    await page.waitForLoadState('networkidle');
    await page.waitForFunction(() => window.aladin.view.animFrameId === null);
    const [first, second] = await page.evaluate(() => {
        const { aladin } = window;
        aladin.setFoV(1);
        const first = aladin.view.animFrameId;
        aladin.setFoV(0.5);
        return [first, aladin.view.animFrameId];
    });
    // One frame is requested for both calls, and the view is idle again afterwards.
    expect(first).not.toBeNull();
    expect(second).toBe(first);
    await page.waitForFunction(() => window.aladin.view.animFrameId === null);
    expect(await page.evaluate(() => window.aladin.getFoV()[0])).toBeCloseTo(0.5, 4);
});
