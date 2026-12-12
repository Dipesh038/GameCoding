import { test, expect } from '@playwright/test'

test.describe('TERMINAL QUEST E2E Keyboard & Game Flow', () => {
  test('navigates all key pages with zero console errors and completes Mission 3 word selection', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message)
    })

    await page.goto('/')
    await expect(
      page.getByRole('heading', { name: /Master the Terminal/i }),
    ).toBeVisible()

    // Navigate to Missions and launch Mission 3 (Select a word without a mouse)
    await page.getByRole('button', { name: /Missions/i }).first().click()
    await expect(page.getByText('Select a Word Without a Mouse')).toBeVisible()

    // Click Skip Lock & Play on Mission 3 card specifically
    const mission3Card = page
      .locator('.glass-panel')
      .filter({ hasText: 'MISSION 3' })
      .first()
    await mission3Card.getByRole('button', { name: /Skip Lock & Play|Start Mission/i }).click()

    await expect(
      page.getByRole('heading', { name: 'Select a Word Without a Mouse' }),
    ).toBeVisible()

    // Step 1: Ctrl + E (move to end)
    await page.keyboard.press('Control+KeyE')
    await expect(page.getByText(/Step 1 verified/i)).toBeVisible()

    // Step 2: Ctrl + Space (set selection mark)
    await page.keyboard.press('Control+Space')
    await expect(page.getByText(/Step 2 verified/i)).toBeVisible()

    // Step 3: Alt + B (Option + B on macOS) -> selects "terminal"
    await page.keyboard.press('Alt+KeyB')
    await expect(page.getByText(/Mission 3 complete!/i)).toBeVisible()

    // Verify Keyboard Tester page
    await page.getByRole('button', { name: /Keyboard Tester/i }).first().click()
    await page.keyboard.press('Control+KeyR')
    await expect(page.getByText('Ctrl + R').first()).toBeVisible()

    // Verify Settings & Key Mapping pages load cleanly
    await page.getByRole('button', { name: /Key Mapping/i }).first().click()
    await expect(page.getByText(/Key Mapping & ZLE Profiles/i)).toBeVisible()

    await page.getByRole('button', { name: /Stats & Badges/i }).first().click()
    await expect(page.getByText(/Statistics & Achievements/i)).toBeVisible()

    await page.getByRole('button', { name: /Settings/i }).first().click()
    await expect(page.getByText(/Settings & Preferences/i)).toBeVisible()

    // Verify Speed Typing page loads and accepts real keystrokes cleanly
    await page.getByRole('button', { name: /Speed Typing/i }).first().click()
    await expect(
      page.getByRole('heading', { name: /Speed Typing/i }),
    ).toBeVisible()
    await page.keyboard.type('the ')
    await expect(page.getByText(/Keep going!/i)).toBeVisible()

    expect(consoleErrors).toEqual([])
  })
})
