import { expect, test } from "@playwright/test";

/**
 * UI smoke test: the floating assistant opens, sends a message, and renders
 * the reply. The API call is stubbed so the test is deterministic and does
 * not need a live Gemini key or database.
 */
test("AI chat widget opens and answers", async ({ page }) => {
  await page.route("**/api/chatbot/chat", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        reply: "E2E reply from the assistant",
        source: "gemini",
        model: "gemini-3.5-flash-lite",
        catalogSize: 0,
      }),
    });
  });

  await page.goto("/");

  await page.getByLabel("Open AI assistant").click();
  const panel = page.getByRole("dialog", { name: "PixelMart AI assistant" });
  await expect(panel).toBeVisible();

  await page.getByLabel("Message the assistant").fill("Do you have UI kits?");
  await page.getByLabel("Send message").click();

  await expect(page.getByText("E2E reply from the assistant")).toBeVisible();
  await expect(page.getByText("Do you have UI kits?")).toBeVisible();
});
