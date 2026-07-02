import { expect, test } from "@playwright/test";

test("landing renders with the start action", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Palm Jam" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start", exact: true })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
});

test.describe("desktop pointer fallback", () => {
  test("can start and hover-release the first bucket", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chrome", "Bucket hover uses desktop coordinates.");

    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: {
          getUserMedia: () => Promise.reject(new DOMException("Camera disabled for pointer fallback test.")),
        },
      });
    });

    await page.goto("/");
    await page.getByRole("button", { name: "Start", exact: true }).click();

    await expect(page.locator(".landing")).toHaveClass(/is-hidden/);
    await expect(page.locator(".status-pill")).toContainText(/Pointer ready|Pointer mode ready|Point at a bucket/, {
      timeout: 6_000,
    });

    await page.waitForTimeout(800);
    await page.mouse.move(346, 118);

    await expect(page.locator(".status-pill")).toContainText("Squiggles released", { timeout: 3_000 });
  });

  test("can click-release the other buckets without runtime errors", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chrome", "Bucket hover uses desktop coordinates.");

    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: {
          getUserMedia: () => Promise.reject(new DOMException("Camera disabled for pointer fallback test.")),
        },
      });
    });

    await page.goto("/");
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await expect(page.locator(".landing")).toHaveClass(/is-hidden/);

    await page.waitForTimeout(800);

    await page.mouse.click(619, 118);
    await expect(page.locator(".status-pill")).toContainText("Rings released", { timeout: 3_000 });

    await page.mouse.click(893, 118);
    await expect(page.locator(".status-pill")).toContainText("Triangles released", { timeout: 3_000 });

    await page.mouse.click(1166, 118);
    await expect(page.locator(".status-pill")).toContainText("Dots released", { timeout: 3_000 });
    expect(pageErrors).toEqual([]);
  });
});

test.describe("desktop camera startup", () => {
  test("loads hand tracking while keeping camera video hidden", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chrome", "Camera startup check only needs one viewport.");

    await page.goto("/");
    await page.getByRole("button", { name: "Start", exact: true }).click();

    await expect(page.locator(".status-pill")).toContainText(/Camera ready|Camera tracking/, {
      timeout: 15_000,
    });

    const videoStyle = await page.locator("video").evaluate((video) => {
      const styles = window.getComputedStyle(video);
      return {
        height: styles.height,
        opacity: styles.opacity,
        position: styles.position,
        width: styles.width,
      };
    });

    expect(videoStyle).toEqual({
      height: "1px",
      opacity: "0",
      position: "fixed",
      width: "1px",
    });
  });
});
