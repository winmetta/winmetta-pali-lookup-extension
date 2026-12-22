// Loads the built extension (run `npm run build` first). The data files are fixtures: no network.
import { chromium, expect, test } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { fixtureFile } from "../tests/fixtures.js";

const dist = fileURLToPath(new URL("../dist", import.meta.url));

test("the side panel shows the definitions for a selected IAST word", async () => {
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
  });
  try {
    await context.route("https://app.winmetta.org/**", (route) => {
      const path = route.request().url().split("/dict-data/v0.2.1/")[1];
      const body = fixtureFile(path);
      return body
        ? route.fulfill({ json: body })
        : route.fulfill({ status: 404 });
    });
    const worker =
      context.serviceWorkers()[0] ??
      (await context.waitForEvent("serviceworker"));
    const page = await context.newPage();
    await page.goto(
      `chrome-extension://${new URL(worker.url()).host}/sidepanel.html`,
    );
    await expect(page.locator("#result")).toContainText("Look up Pāḷi");

    // What the context menu's click handler stores.
    await worker.evaluate(() =>
      chrome.storage.session.set({ lookup: { text: "dhamma", at: 1 } }),
    );
    await expect(page.locator("h2")).toHaveText("ဓမ္မ (dhamma)");
    await expect(page.locator("#result")).toContainText("first");

    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator("footer")).toContainText("Sources");
  } finally {
    await context.close();
  }
});
