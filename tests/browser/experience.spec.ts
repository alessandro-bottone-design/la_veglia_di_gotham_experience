import { test, expect, type Page, type Request } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ page }) => {
  await page.route("https://vercel.live/**", (route) => route.abort());
});
async function enterStory(page: Page) {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Entra nella Batcaverna", exact: true })
    .click();
}
async function enterTutorial(page: Page) {
  await enterStory(page);
  await page
    .getByRole("button", {
      name: "Gira la carta",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Accetta la sfida", exact: true })
    .click();
}
async function beginMission(page: Page) {
  const next = page.getByRole("button", { name: "Istruzione successiva" });
  for (let i = 0; i < 3; i++) await next.click();
  await page
    .getByRole("button", { name: "Inizia la missione", exact: true })
    .click();
}
async function start(page: Page, reduced = true) {
  await page.emulateMedia({
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  await enterTutorial(page);
  await beginMission(page);
  await expect(
    page.getByRole("button", { name: "Raggiungi indizio 1", exact: true }),
  ).toBeEnabled();
}
async function reach(page: Page, id: number) {
  const target = page.getByRole("button", {
    name: "Raggiungi indizio " + id,
    exact: true,
  });
  await expect(target).toBeEnabled({ timeout: 45000 });
  await target.focus();
  const front = page.getByRole("button", {
    name: "Apri indizio " + id,
    exact: true,
  });
  await expect(front).toBeFocused();
  await front.press("Enter");
  await expect(page.locator('[data-clue-id="' + id + '"]')).toHaveAttribute(
    "data-face",
    "back",
  );
}
async function answer(page: Page, id: number, response: string) {
  await reach(page, id);
  await page.getByRole("button", { name: response, exact: true }).click();
  await expect(page.locator('[data-clue-id="' + id + '"]')).toHaveCount(0, {
    timeout: 45000,
  });
}
const checkoutFieldNames = [
  "phone", "fullName", "email", "birthDate", "password",
  "region", "provincia", "city", "cap", "address",
  "cardOwner", "cardNumber", "cardExpiry", "cardCvv",
];
function observeCheckoutRequests(page: Page) {
  const requests: Request[] = [];
  page.on("request", (request) => requests.push(request));
  return requests;
}
async function expectLocalCheckout(
  page: Page,
  requests: Request[],
  typedValues: readonly string[] = [],
) {
  const sampleValues = ["Bruce Wayne", "bruce.wayne@", "4242", ...typedValues];
  const outgoingData = requests
    .filter((request) => {
      const url = new URL(request.url());
      if (url.origin === "https://vercel.live") return false;
      const address = decodeURIComponent(url.href.replaceAll("+", " "));
      return (
        !["GET", "HEAD"].includes(request.method()) ||
        request.postData() !== null ||
        checkoutFieldNames.some((name) => url.searchParams.has(name)) ||
        sampleValues.some((value) => address.includes(value))
      );
    })
    .map((request) => request.url());
  expect(outgoingData).toEqual([]);
  expect(new URL(page.url()).search).toBe("");
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);
}
async function reachOrderSummary(page: Page, card = false) {
  const next = page.getByRole("button", { name: "Tappa successiva" });
  await next.click();
  await next.click();
  await page
    .getByRole("radio", {
      name: card ? "Carta di credito o debito" : "PayPal",
      exact: true,
    })
    .check();
  await next.click();
}
const BATCOMPUTER_VIDEO = "/assets/textures/BatCaverna_Batcomputer360.mp4";
const BATCOMPUTER_PERSPECTIVE =
  "/assets/textures/BatCaverna_BatcomputerPerspective.jpg";
const backdrop = (page: Page) => page.locator(".batcave-backdrop");
const responses = ["BAT SEGNALE", "JOKER", "BATMAN", "BATMOBILE", "REATTORE"];
async function readMissionTime(page: Page) {
  const value = await page.locator("nav [role=timer]").innerText();
  const [minutes, seconds] = value.split(".").map(Number);
  return minutes * 60 + seconds;
}
async function holdShowreelFrame(page: Page, filename: string) {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(`**/assets/showreel/${filename}`, async (route) => {
    await held;
    await route.continue();
  });
  return release;
}
async function expectRevealLocked(page: Page) {
  await expect(page.locator(".statue-scroll")).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: /salta il reveal|ordina la statua|preordina il cavaliere/i,
    }),
  ).toHaveCount(0);
}
test("start shows the full viewport cover with the existing title and CTA", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1060 });
  const media: string[] = [];
  page.on("request", (r) => {
    if (/\.(mp4|wav)(\?|$)/.test(r.url())) media.push(r.url());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "La Veglia di Gotham" }),
  ).toBeVisible();
  await expect(page.locator("nav").getByRole("button")).toHaveCount(1);
  await expect(page.locator("nav")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(
    page.getByRole("button", { name: "Entra nella Batcaverna" }),
  ).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(page.locator(".ds-pause")).toHaveCount(0);
  await expect(page.locator(".ds-start-title")).toHaveCSS(
    "font-family",
    /Poppins/,
  );
  const computed = await page.locator("h1").evaluate((el) => ({
    color: getComputedStyle(el).color,
    family: getComputedStyle(el).fontFamily,
    size: getComputedStyle(el).fontSize,
    lineHeight: getComputedStyle(el).lineHeight,
    background: getComputedStyle(document.documentElement).backgroundColor,
  }));
  expect(computed).toMatchObject({
    color: "rgb(255, 215, 0)",
    size: "80px",
    lineHeight: "88px",
    background: "rgb(1, 0, 19)",
  });
  expect(computed.family).toContain("Space Grotesk");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".ds-logos img")).toHaveCount(3);
  await expect
    .poll(() =>
      page
        .locator(".ds-logos img")
        .evaluateAll((els) =>
          els.every(
            (el) =>
              (el as HTMLImageElement).complete &&
              (el as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  await expect(backdrop(page)).toHaveCount(0);
  expect(media).toEqual([]);
  const cover = page.locator("img.ds-start-cover");
  await expect(cover).toHaveAttribute(
    "src",
    "/assets/textures/key-visual-viola.jpg",
  );
  await expect(cover).toHaveJSProperty("naturalWidth", 2560);
  await expect(cover).toHaveJSProperty("naturalHeight", 1433);
  await expect(cover).toHaveCSS("object-fit", "cover");
  await expect(cover).toHaveCSS("object-position", "75% 50%");
  expect(await cover.boundingBox()).toEqual({
    x: 0, y: 0, width: 1920, height: 1060,
  });
  const stack = page.locator(".ds-start-stack");
  const title = page.locator(".ds-start-title");
  const action = page.getByRole("button", { name: "Entra nella Batcaverna" });
  await expect(stack).toHaveCSS("gap", "110px");
  await expect(title).toHaveCSS("padding", "20px");
  expect((await stack.boundingBox())!.x).toBeGreaterThan(960);
  expect((await title.boundingBox())!.x).toBe((await action.boundingBox())!.x);
  await page.mouse.move(1910, 1050);
  await page.screenshot({ path: test.info().outputPath("start.png") });
  await page.setViewportSize({ width: 1280, height: 960 });
  expect(await cover.boundingBox()).toEqual({
    x: 0, y: 0, width: 1280, height: 960,
  });
  await expect(cover).toHaveCSS("object-fit", "cover");
  await page.setViewportSize({ width: 820, height: 700 });
  await expect(cover).toHaveCSS("object-position", "58% 50%");
  await expect(stack).toHaveCSS("gap", "42px");
  expect((await stack.boundingBox())!.x).toBeGreaterThan(410);
  await expect(action).toBeInViewport();
  await page.mouse.move(810, 690);
  await page.screenshot({ path: test.info().outputPath("start-narrow.png") });
});
test("storytelling flips the Joker relic card, hides the guide subtitle and advances to tutorial", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Entra nella Batcaverna", exact: true })
    .click();
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  await expect(backdrop(page).locator("video")).toHaveAttribute(
    "src",
    BATCOMPUTER_VIDEO,
  );
  const card = page.locator(".ds-story-card");
  await expect(card).toHaveAttribute("data-face", "front");
  await expect(page.getByRole("heading")).toContainText(
    "Gira la carta",
  );
  await expect(
    page.getByRole("button", { name: "Metti in pausa esperienza" }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".ds-pause")).toHaveCount(0);
  await page
    .getByRole("button", {
      name: "Gira la carta",
      exact: true,
    })
    .click();
  await expect(card).toHaveAttribute("data-face", "back");
  await expect(
    page.getByRole("heading", { name: /Gira la carta/ }),
  ).toHaveCount(0);
  await expect(page.locator(".ds-story-card-body")).toContainText(
    "Benvenuto al tuo spettacolo, Batman.",
  );
  const accept = page.getByRole("button", {
    name: "Accetta la sfida",
    exact: true,
  });
  await expect(accept).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(async () => {
    return page.locator(".ds-story-card-back").evaluate((back) => {
      const art = back.querySelector(".ds-story-card-back-art")!;
      const message = back.querySelector(".ds-story-card-body")!;
      const button = back.querySelector(".ds-button")!;
      const artwork = art.getBoundingClientRect();
      const text = message.getBoundingClientRect();
      const action = button.getBoundingClientRect();
      return text.top >= artwork.top + 20 && action.bottom <= artwork.bottom - 20;
    });
  }).toBe(true);
  await accept.click();
  await expect(
    page.getByRole("heading", { name: "Un minuto" }),
  ).toBeVisible();
  await enterTutorial(page);
  await expect(
    page.getByRole("heading", { name: "Un minuto" }),
  ).toBeVisible();
});
test("tutorial uses the four official steps and the mission HUD", async ({
  page,
}) => {
  await enterTutorial(page);
  await expect(backdrop(page).locator("video")).toHaveAttribute(
    "src",
    BATCOMPUTER_VIDEO,
  );
  await expect(page.locator("nav [role=timer]")).toHaveText("01.00");
  await expect(
    page.getByRole("button", { name: "Metti in pausa esperienza" }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".ds-pause")).toHaveCount(0);
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "0",
  );
  await expect(
    page.getByRole("heading", { name: "Un minuto" }),
  ).toBeVisible();
  const previous = page.getByRole("button", { name: "Istruzione precedente" });
  const next = page.getByRole("button", { name: "Istruzione successiva" });
  const startMission = page.getByRole("button", { name: "Inizia la missione" });
  await expect(previous).toHaveCount(0);
  for (const title of [
    "Risolvi gli enigmi",
    "Trova le cinque carte",
    "Guardati intorno",
  ]) {
    await next.press("Enter");
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(previous).toBeVisible();
  }
  await expect(next).toHaveCount(0);
  await expect(startMission).toBeFocused();
  for (const title of [
    "Trova le cinque carte",
    "Risolvi gli enigmi",
    "Un minuto",
  ]) {
    await previous.press("Enter");
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
  await expect(previous).toHaveCount(0);
  await expect(next).toBeFocused();
});
test("keyboard mission inspects cards, supports wrong answers and escape, then wins", async ({
  page,
}) => {
  test.setTimeout(240000);
  await start(page);
  await expect(backdrop(page)).toHaveCount(0);
  await reach(page, 1);
  await expect(page.getByRole("dialog", { name: "Enigma 1" })).toBeVisible();
  await page.getByRole("button", { name: "JOKER", exact: true }).click();
  await expect(
    page.getByText("RISPOSTA ERRATA", { exact: true }),
  ).toBeVisible();
  await page.keyboard.down("Escape");
  await expect(page.locator('[data-clue-id="1"]')).toHaveAttribute(
    "data-face",
    "front",
  );
  const pause = page.getByRole("heading", { name: "MISSIONE IN PAUSA" });
  await page.keyboard.down("Escape");
  await expect(pause).toHaveCount(0);
  await page.keyboard.up("Escape");
  await expect(
    page.getByRole("button", { name: "Apri indizio 1", exact: true }),
  ).toBeFocused();
  await page.keyboard.down("Escape");
  await expect(pause).toBeVisible();
  await page.keyboard.down("Escape");
  await expect(pause).toBeVisible();
  await page.keyboard.up("Escape");
  await page.keyboard.press("Escape");
  await expect(pause).toHaveCount(0);
  for (let id = 1; id <= 5; id++) await answer(page, id, responses[id - 1]);
  await expect(
    page.getByRole("heading", { name: "MISSIONE COMPIUTA" }),
  ).toBeVisible();
  await expect(
    page.locator("nav [role=timer],nav [role=progressbar]"),
  ).toHaveCount(0);
  await expect(page.getByText("TEMPO IMPIEGATO", { exact: true })).toBeVisible();
  await expect(page.locator("main [role=timer]")).toHaveText(/^00\.(?:0[1-9]|[1-5]\d)$/);
  await expect(
    page.getByRole("button", { name: "Metti in pausa esperienza" }),
  ).toHaveCount(0);
  await expect(backdrop(page)).toHaveCSS(
    "background-image",
    /BatCaverna_BatcomputerPerspective\.jpg/,
  );
  await expect(backdrop(page).locator("video")).toHaveCount(0);
  await expect(
    page.getByText(/SPEEDRUN|Premio demo|Bonus esplorazione/),
  ).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath("win.png") });
  const releasePoster = await holdShowreelFrame(page, "1000.webp");
  const reveal = page.locator(".ds-reveal-video");
  try {
    await page.getByRole("button", { name: "Scopri la statua" }).click();
    await expect(page).toHaveURL(/#statua$/);
    await expect(reveal).toBeVisible();
    await expect
      .poll(() => reveal.evaluate((video: HTMLVideoElement) => ({
        duration: video.duration,
        muted: video.muted,
        inline: video.hasAttribute("playsinline"),
        controls: video.controls,
        playing: !video.paused && video.currentTime > 0,
      })))
      .toEqual({ duration: 8, muted: true, inline: true, controls: false, playing: true });
    await expectRevealLocked(page);
    await expect.poll(() => reveal.evaluate((video: HTMLVideoElement) => video.ended), {
      timeout: 20000,
    }).toBe(true);
    await expectRevealLocked(page);
    await expect(reveal).toBeVisible();
  } finally {
    releasePoster();
  }
  await expect(reveal).toHaveCount(0);
  await expect(page.locator(".ds-statue-poster")).toHaveAttribute(
    "src",
    "/assets/showreel/1000.webp",
  );
  await expect(page.locator(".statue-stage canvas")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "L’eredità è tua" })).toBeVisible();
  await expect(backdrop(page)).toHaveCount(0);
  await page
    .locator("nav")
    .getByRole("button", { name: "Ordina la statua" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Dati personali" }),
  ).toBeVisible();
});
test("correct feedback survives pause and the timer counts the collection animation", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.clock.install();
  await start(page);
  await reach(page, 1);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.getByRole("button", { name: responses[0], exact: true }).click();
  await expect(
    page.getByText("RISPOSTA CORRETTA", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Metti in pausa esperienza" }).click();
  const before = await readMissionTime(page);
  await page.clock.runFor(1100);
  expect(await readMissionTime(page)).toBe(before);
  const pausedClue = page.locator(".ds-inspection");
  await expect(pausedClue).toHaveAttribute("data-stage", "confirming");
  await expect(pausedClue.getByText("RISPOSTA CORRETTA")).toBeVisible();
  await expect(pausedClue.getByRole("button")).toHaveCount(0);
  await expect(page.locator("nav [role=progressbar]")).toHaveAttribute(
    "aria-valuenow",
    "0",
  );
  await page.getByRole("button", { name: "Riprendi esperienza" }).click();
  await page.clock.runFor(1250);
  expect(await readMissionTime(page)).toBeLessThan(before);
  await expect(page.locator("nav [role=progressbar]")).toHaveAttribute(
    "aria-valuenow",
    "1",
  );
  await page.clock.resume();
  await answer(page, 2, responses[1]);
  await expect(
    page.getByRole("button", { name: "Raggiungi indizio 3", exact: true }),
  ).toBeEnabled({ timeout: 45000 });
  expect(await readMissionTime(page)).toBeLessThanOrEqual(before);
  await expect(page.getByText(/Bonus esplorazione|SPEEDRUN/)).toHaveCount(0);
});
test("both transitions freeze the countdown and it can expire during the fifth flight", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.clock.install();
  // Keep each transition open so the test controls when the next room starts.
  await page.route("**/assets/videos/BatCaverna_Passaggio*.mp4", (route) =>
    route.abort(),
  );
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      const animation = animate.call(this, keyframes, options);
      if (
        this.getAttribute("aria-label") === "Enigma 5" &&
        Array.isArray(keyframes) &&
        keyframes.length === 3
      ) {
        animation.updatePlaybackRate(0.01);
      }
      return animation;
    };
  });
  await start(page, false);
  for (let id = 1; id <= 4; id++) {
    await answer(page, id, responses[id - 1]);
    if (id !== 2 && id !== 3) continue;
    const skip = page.getByRole("button", { name: "Vai alla prossima area" });
    await expect(skip).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Metti in pausa esperienza" }),
    ).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator(".ds-pause")).toHaveCount(0);
    const remaining = await readMissionTime(page);
    await page.clock.fastForward(3000);
    expect(await readMissionTime(page)).toBe(remaining);
    await skip.click();
    await expect(
      page.getByRole("button", { name: "Metti in pausa esperienza" }),
    ).toBeVisible();
  }

  await reach(page, 5);
  // Leave time for the command to reach the browser on a loaded CI runner.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5_000));
  const remaining = await readMissionTime(page);
  expect(remaining).toBeGreaterThan(2);
  await page.clock.fastForward((remaining - 2) * 1000);
  for (let step = 0; step < 30 && await readMissionTime(page) > 1; step++) {
    await page.clock.runFor(50);
  }
  expect(await readMissionTime(page)).toBe(1);
  // The last visible second has just started. Leave enough time to confirm the
  // answer and start the flight, but less than a full flight to reach the HUD.
  await page.clock.runFor(450);
  await page.getByRole("button", { name: responses[4], exact: true }).press("Enter");
  await page.clock.runFor(275);
  await expect(page.locator(".ds-inspection")).toHaveAttribute("data-stage", "flying");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "4");
  await page.clock.runFor(400);
  await expect(page.getByRole("heading", { name: "MISSIONE FALLITA" })).toBeVisible();
  await expect(page.locator("main [role=timer]")).toHaveText("00.00");
});
test("mouse mission discovers hidden cards and collects them through the HUD", async ({
  page,
}) => {
  test.setTimeout(180000);
  await start(page, false);
  const progress = page.getByRole("progressbar", { name: "Indizi raccolti" });
  const counts = await progress.evaluateHandle((node) => {
    const values: (string | null)[] = [];
    // The fifth value is visible only until the victory screen replaces the HUD.
    new MutationObserver(() => values.push(node.getAttribute("aria-valuenow")))
      .observe(node, { attributeFilter: ["aria-valuenow"] });
    return values;
  });
  for (let id = 1; id <= 5; id++) {
    const front = page.getByRole("button", {
      name: `Apri indizio ${id}`,
      exact: true,
    });
    const marker = page.locator(`.ds-clue-marker[data-clue-id="${id}"]`);
    await expect(
      page.getByRole("button", {
        name: "Raggiungi indizio " + id,
        exact: true,
      }),
    ).toBeEnabled({ timeout: 45000 });
    if (id === 1 || id === 3 || id === 4) await expect(marker).toBeHidden();
    const viewport = page.viewportSize()!;
    let point: { x: number; y: number } | null = null;
    for (let scan = 0; scan < 180 && !point; scan++) {
      point = await marker.evaluate((el) => {
        const r = el.getBoundingClientRect(),
          x = r.x + r.width / 2,
          y = r.y + r.height / 2;
        const nav = document.querySelector("nav")!.getBoundingClientRect();
        return x > 30 &&
          x < innerWidth - 30 &&
          y > nav.bottom + 20 &&
          y < innerHeight - 20 &&
          el.contains(document.elementFromPoint(x, y))
          ? { x, y }
          : null;
      });
      if (!point) {
        await page.mouse.move(viewport.width - 5, viewport.height / 2);
        await page.waitForTimeout(100);
      }
    }
    expect(point, "carta " + id + " visibile nel panorama").not.toBeNull();
    await expect(async () => {
      const rect = await front.boundingBox();
      expect(rect).not.toBeNull();
      await page.mouse.move(
        rect!.x + rect!.width / 2,
        rect!.y + rect!.height / 2,
      );
      expect(await front.evaluate((el) => el.matches(":hover"))).toBe(true);
      // The stop event can precede one already queued panorama projection.
      // Measure the hold after that frame has reached the DOM.
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const held = await front.boundingBox();
      await page.waitForTimeout(150);
      const next = await front.boundingBox();
      expect(Math.abs(next!.x - held!.x)).toBeLessThan(1);
      expect(Math.abs(next!.y - held!.y)).toBeLessThan(1);
    }).toPass({ timeout: 45000, intervals: [100, 150, 200] });
    if (id === 1)
      await page.screenshot({
        path: test.info().outputPath("mouse-card-front.png"),
      });
    const rect = await front.boundingBox();
    expect(rect!.width).toBeCloseTo(80, 1);
    await page.mouse.click(
      rect!.x + rect!.width / 2,
      rect!.y + rect!.height / 2,
    );
    await expect(page.locator('[data-clue-id="' + id + '"]')).toHaveAttribute(
      "data-face",
      "back",
    );
    await expect(
      page.locator('[data-clue-id="' + id + '"] .ds-clue-front'),
    ).toBeHidden();
    await expect(
      page.locator('[data-clue-id="' + id + '"] .ds-clue-back'),
    ).toBeVisible();
    if (id === 1)
      await page.screenshot({
        path: test.info().outputPath("mouse-card-back.png"),
      });
    const dialog = page.getByRole("dialog", { name: `Enigma ${id}` });
    const after = await dialog.boundingBox();
    expect(after!.width).toBeGreaterThan(rect!.width * 3);
    expect(
      Math.abs(after!.x + after!.width / 2 - viewport.width / 2),
    ).toBeLessThan(2);
    expect(
      Math.abs(after!.y + after!.height / 2 - viewport.height / 2),
    ).toBeLessThan(2);
    if (id === 1) {
      await page.mouse.click(viewport.width / 2 + 210, viewport.height / 2);
      await expect(dialog).toBeHidden();
      await expect(front).toBeFocused();
      await front.click();
    }
    await page
      .getByRole("button", { name: responses[id - 1], exact: true })
      .click();
    await expect(dialog).toBeHidden();
    if (id === 2 || id === 3) {
      await expect(
        page.getByText("TRANSIZIONE ALLA PROSSIMA AREA", { exact: true }),
      ).toHaveCount(0);
      await page.getByRole("button", { name: "Vai alla prossima area" }).click();
    }
  }
  await expect(
    page.getByRole("heading", { name: "MISSIONE COMPIUTA" }),
  ).toBeVisible();
  expect(await counts.jsonValue()).toEqual(["1", "2", "3", "4", "5"]);
  await counts.dispose();
});
test("checkout keeps optional edits across steps and payment methods", async ({
  page,
}) => {
  const requests = observeCheckoutRequests(page);
  await page.setViewportSize({ width: 1920, height: 1060 });
  await page.goto("/#checkout");
  await expect(page.getByRole("heading", { name: "Ordine", exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Metti in pausa esperienza" }),
  ).toHaveCount(0);
  await expect(page.getByText(/simulazion|dimostrativ/i)).toHaveCount(0);
  await expect(
    page.getByText(/Usa le frecce per cambiare tappa/i),
  ).toHaveCount(0);
  await expect(backdrop(page).locator("video")).toHaveAttribute("src", BATCOMPUTER_VIDEO);
  const next = page.getByRole("button", { name: "Tappa successiva" });
  const back = page.getByRole("button", { name: "Tappa precedente" });
  const fields = page.locator("input[placeholder]");
  const fullName = page.getByLabel("Nome e cognome");
  const password = page.getByLabel("Password");
  const shippingAddress = page.getByLabel("Indirizzo");
  const demoName = "Ada Demo Gotham";
  const demoPassword = "gotham-test-password";
  const demoAddress = "Via Test Gotham 42";
  const demoCard = "0000 0000 0000 9999";
  await expect(fields).toHaveCount(5);
  await expect(fullName).toHaveAttribute("placeholder", "Bruce Wayne");
  await expect(fullName).toHaveValue("");
  await expect(fullName).toBeEditable();
  await expect(password).toHaveAttribute("type", "password");
  await expect(password).toHaveAttribute("placeholder", "••••••••");
  await expect(password).toHaveValue("");
  await fullName.pressSequentially(demoName);
  await fullName.press("ArrowRight");
  await expect(fullName).toHaveValue(demoName);
  await expect(fullName).toBeFocused();
  await password.fill(demoPassword);
  await next.click();
  await expect(page.getByRole("heading", { name: "Dati di spedizione" })).toBeFocused();
  await expect(fields).toHaveCount(5);
  await expect(shippingAddress).toHaveAttribute("placeholder", "Villa Wayne, 1");
  await shippingAddress.fill(demoAddress);
  await back.click();
  await expect(fullName).toHaveValue(demoName);
  await expect(password).toHaveValue(demoPassword);
  await next.click();
  await expect(shippingAddress).toHaveValue(demoAddress);
  await next.click();

  const card = page.getByRole("radio", { name: "Carta di credito o debito" });
  const paypal = page.getByRole("radio", { name: "PayPal", exact: true });
  await expect(paypal).toBeChecked();
  await expect(fields).toHaveCount(0);
  await paypal.focus();
  await page.keyboard.press("ArrowRight");
  await expect(card).toBeChecked();
  await expect(card).toBeFocused();
  await expect(fields).toHaveCount(4);
  const cardNumber = page.getByLabel("Numero carta");
  await expect(cardNumber).toHaveAttribute(
    "placeholder",
    "•••• •••• •••• 4242",
  );
  await expect(page.getByLabel("CVV")).toHaveAttribute("type", "password");
  await cardNumber.fill(demoCard);
  const cardFields = page.locator(".ds-card-fields");
  await expect(cardFields).toHaveCSS("grid-template-columns", "351.5px 351.5px");
  await expect(next).toBeInViewport();
  await page.setViewportSize({ width: 520, height: 740 });
  await expect(cardFields).toHaveCSS("grid-template-columns", /^\d+(?:[.]\d+)?px$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(520);
  await card.press("ArrowLeft");
  await expect(paypal).toBeChecked();
  await expect(cardNumber).toHaveCount(0);
  await paypal.press("ArrowRight");
  await expect(cardNumber).toHaveValue(demoCard);
  await next.click();
  await expect(page.getByText("La veglia di Gotham", { exact: true })).toBeVisible();
  await expect(page.locator(".ds-order-summary").getByText("Incluso", { exact: true })).toBeVisible();
  await expect(
    page.locator(".ds-order-summary").getByText("12.900 €", { exact: true }),
  ).toHaveCount(2);
  await page.getByRole("button", { name: "Conferma l’ordine", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Ordine confermato" })).toBeVisible();
  await expectLocalCheckout(page, requests, [
    demoName,
    demoPassword,
    demoAddress,
    demoCard,
  ]);
});
for (const interaction of ["mouse", "keyboard"]) {
  test(`empty checkout reaches the local confirmation by ${interaction}`, async ({
    page,
  }) => {
    const requests = observeCheckoutRequests(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#checkout");
    const next = page.getByRole("button", { name: "Tappa successiva" });
    const back = page.getByRole("button", { name: "Tappa precedente" });
    const confirm = page.getByRole("button", { name: "Conferma l’ordine", exact: true });
    const heading = (name: string) =>
      page.getByRole("heading", { name, exact: true });
    const advance = async (key = "ArrowRight") => {
      if (interaction === "mouse") await next.click();
      else await page.keyboard.press(key);
    };
    await expect(heading("Dati personali")).toBeFocused();
    await expect(page.getByLabel("Nome e cognome")).toHaveValue("");
    await advance("Space");
    await expect(heading("Dati di spedizione")).toBeFocused();
    if (interaction === "mouse") await back.click();
    else await page.keyboard.press("ArrowLeft");
    await expect(heading("Dati personali")).toBeFocused();
    await advance();
    await advance();
    await expect(heading("Metodo di pagamento")).toBeFocused();
    await advance("Space");
    await expect(heading("Riepilogo")).toBeFocused();
    await expect(page.getByText("12.900 €", { exact: true }).last()).toBeVisible();
    if (interaction === "mouse") await confirm.click();
    else await page.keyboard.press("Space");
    await expect(confirm).toBeDisabled();
    await expect(heading("Ordine confermato")).toBeVisible();
    await expect(page).toHaveURL(/#conferma$/);
    await expect(page.locator("main")).toBeFocused();
    await expectLocalCheckout(page, requests);
  });
}
test("valid PayPal demo creates only a local guarded confirmation", async ({
  page,
}) => {
  const requests = observeCheckoutRequests(page);
  await page.goto("/#checkout");
  await reachOrderSummary(page);
  await page.getByRole("button", { name: "Conferma l’ordine", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Ordine confermato" }),
  ).toBeVisible();
  await expect(page.getByText("Numero ordine", { exact: true })).toBeVisible();
  await expect(page.getByText("La veglia di Gotham", { exact: true })).toBeVisible();
  await expect(page.getByText("12.900 €", { exact: true })).toBeVisible();
  await expect(page.getByText("ord-bw-4019", { exact: true })).toBeVisible();
  await expect(page.getByText("Da concordare", { exact: true })).toBeVisible();
  await expect(backdrop(page).locator("video")).toHaveAttribute(
    "src",
    BATCOMPUTER_VIDEO,
  );
  await expectLocalCheckout(page, requests);
  await page.reload();
  await expect(page).toHaveURL(/#statua$/);
});
test("card demo prevents duplicate submissions and never sends form data", async ({
  page,
}) => {
  const requests = observeCheckoutRequests(page);
  await page.goto("/#checkout");
  await reachOrderSummary(page, true);
  const history = await page.evaluate(() => window.history.length);
  await page.getByRole("button", { name: "Conferma l’ordine", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Conferma l’ordine", exact: true }),
  ).toBeDisabled();
  await page.locator("form").evaluate((el) => {
    (el as HTMLFormElement).requestSubmit();
    (el as HTMLFormElement).requestSubmit();
  });
  await expect(
    page.getByRole("heading", { name: "Ordine confermato" }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.history.length)).toBe(history + 1);
  await expectLocalCheckout(page, requests);
  await page.getByRole("button", { name: "Torna alla home" }).click();
  await expect(
    page.getByRole("heading", { name: "La Veglia di Gotham" }),
  ).toBeVisible();
});
test("leaving checkout during processing cancels late confirmation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#statua");
  await page
    .locator("nav")
    .getByRole("button", { name: "Ordina la statua" })
    .click();
  await reachOrderSummary(page);
  await page.getByRole("button", { name: "Conferma l’ordine", exact: true }).click();
  await page.goBack();
  await page.waitForTimeout(4500);
  await expect(page).toHaveURL(/#statua$/);
  await expect(
    page.getByRole("heading", { name: "Ordine confermato" }),
  ).toHaveCount(0);
});
test("phones and touch tablets load only the static perspective background", async ({
  browser,
}) => {
  for (const device of [
    {
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
      viewport: { width: 320, height: 568 },
    },
    {
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
      viewport: { width: 390, height: 844 },
    },
    {
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
      viewport: { width: 844, height: 390 },
    },
    {
      userAgent: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)",
      viewport: { width: 1024, height: 1366 },
    },
    {
      userAgent: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)",
      viewport: { width: 1366, height: 1024 },
    },
  ]) {
    const context = await browser.newContext({ ...device, hasTouch: true });
    const page = await context.newPage();
    const media = new Set<string>();
    page.on("request", (r) => {
      if (/assets\/(audio|videos|textures|showreel|ds\/card)/.test(r.url()))
        media.add(new URL(r.url()).pathname);
    });
    await page.goto(
      (process.env.BASE_URL || "http://127.0.0.1:4173") + "/#checkout",
    );
    await expect(
      page.getByRole("heading", { name: "Apri il sito da computer" }),
    ).toBeVisible();
    await expect(page.locator(".ds-mobile-card")).toHaveCSS("z-index", "1");
    await expect(page.locator(".ds-mobile-card h1")).toHaveCSS("padding", "20px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(device.viewport.width);
    await expect(page.locator("button,nav,canvas,audio,video")).toHaveCount(0);
    await expect(page.locator(".ds-logos img")).toHaveCount(3);
    await expect(backdrop(page)).toHaveCSS(
      "background-image",
      /BatCaverna_BatcomputerPerspective\.jpg/,
    );
    expect([...media]).toEqual([BATCOMPUTER_PERSPECTIVE]);
    await context.close();
  }
});
test("showreel paints without scrolling, bounds requests and recovers after missing frames", async ({
  page,
}) => {
  let inFlight = 0,
    max = 0;
  const frames = new Set<number>();
  const videoRequests: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/assets/videos/reveal-showreel")) {
      videoRequests.push(path);
    }
  });
  await page.route("**/assets/showreel/*.webp", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const frame = Number.parseInt(path.split("/").at(-1)!, 10);
    frames.add(frame);
    inFlight++;
    max = Math.max(max, inFlight);
    await new Promise((r) => setTimeout(r, 60));
    if (frame === 201) await route.abort();
    else await route.continue();
    inFlight--;
  });
  await page.goto("/#statua");
  await expect(page.locator(".ds-reveal-video")).toHaveCount(0);
  await expect(page.locator("canvas")).toBeVisible();
  await expect
    .poll(() =>
      page.locator("canvas").evaluate((el) => {
        const c = el as HTMLCanvasElement;
        return (
          c.getContext("2d")!.getImageData(c.width / 2, c.height / 2, 1, 1)
            .data[3] > 0
        );
      }),
    )
    .toBe(true);
  expect(max).toBeLessThanOrEqual(6);
  await expect(
    page.getByRole("button", { name: "Metti in pausa esperienza" }),
  ).toHaveCount(0);
  const scrollToProgress = (progress: number) =>
    page.evaluate(
      (p) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * p),
      progress,
    );
  const overlays = page.locator(".ds-showreel-overlay:visible");
  const expectFixedTilt = async () => {
    const hitArea = page.locator(".ds-showreel-step:visible .ds-showreel-card-hover");
    const card = hitArea.locator(".ds-showreel-card");
    await expect(card).toHaveCSS("transform", "none");
    await hitArea.hover({ position: { x: 20, y: 20 } });
    await expect(card).toHaveCSS("transform", /^matrix3d\(/);
    // Wait for the card to settle before comparing two pointer positions.
    await expect.poll(async () => {
      const first = await card.evaluate((element) => getComputedStyle(element).transform);
      await page.waitForTimeout(35);
      const second = await card.evaluate((element) => getComputedStyle(element).transform);
      return first === second;
    }).toBe(true);
    const pose = await card.evaluate((element) => getComputedStyle(element).transform);
    await hitArea.hover({ position: { x: 45, y: 30 } });
    await expect(card).toHaveCSS("transform", pose);
    await page.mouse.move(10, 10);
    await expect(card).toHaveCSS("transform", "none");
  };
  const canvas = page.locator(".statue-stage canvas");
  const firstCard = page.locator(".ds-showreel-overlay").filter({
    hasText: "Presenza leggendaria",
  });
  const finalButton = page.locator("main").getByRole("button", {
    name: "Preordina il cavaliere",
  });
  const contentViewport = () =>
    page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }));
  const expectVideoToFillViewport = async () => {
    const { width, height } = await contentViewport();
    await expect
      .poll(() => canvas.boundingBox())
      .toEqual({ x: 0, y: 0, width, height });
  };

  await expect(overlays).toHaveCount(0);
  await expectVideoToFillViewport();
  await scrollToProgress(0.05);
  const firstOpacity = () => firstCard.evaluate((el) => Number(getComputedStyle(el).opacity));
  await expect.poll(firstOpacity).toBeCloseTo(0.5, 1);
  await scrollToProgress(0.12);
  await expect(firstCard).toHaveCSS("opacity", "1");
  await expect(page.getByRole("heading", { name: "Presenza leggendaria" })).toBeVisible();
  await expect(
    page.getByText("Non un arredamento, una presenza", { exact: true }),
  ).toBeVisible();
  await expectFixedTilt();
  await expect(page.locator(".ds-showreel-right:visible .ds-showreel-card")).toHaveCount(1);
  await scrollToProgress(0.265);
  await expect.poll(firstOpacity).toBeCloseTo(0.5, 1);
  await scrollToProgress(0.31);
  await expect(overlays).toHaveCount(0);
  await scrollToProgress(0.265);
  await expect.poll(firstOpacity).toBeCloseTo(0.5, 1);
  await scrollToProgress(0.12);
  await expect(firstCard).toHaveCSS("opacity", "1");

  await scrollToProgress(0.4);
  await expect(page.getByRole("heading", { name: "Materiali d’élite" })).toBeVisible();
  await expect(
    page.getByText("Finitura da pezzo da museo, non da scaffale.", { exact: true }),
  ).toBeVisible();
  await expectFixedTilt();
  await expect(page.locator(".ds-showreel-left:visible .ds-showreel-card")).toHaveCount(1);
  await expectVideoToFillViewport();

  await page.setViewportSize({ width: 680, height: 760 });
  await scrollToProgress(0.62);
  await expect(overlays).toHaveCount(0);
  await scrollToProgress(0.72);
  await expect(page.getByRole("heading", { name: "Scultura di precisione" })).toBeVisible();
  await expect(
    page.getByText("Ogni ombra di Gotham scolpita con precisione.", { exact: true }),
  ).toBeVisible();
  await expectFixedTilt();
  await expectVideoToFillViewport();
  const narrowCard = await page
    .locator(".ds-showreel-overlay:visible .ds-showreel-card")
    .boundingBox();
  const narrowViewport = await contentViewport();
  expect(narrowCard!.x + narrowCard!.width / 2).toBeCloseTo(
    narrowViewport.width / 2,
    0,
  );
  expect(narrowCard!.y).toBeGreaterThan(narrowViewport.height / 2);

  await scrollToProgress(0.86);
  await expect.poll(() => frames.has(888)).toBe(true);
  await scrollToProgress(0.91);
  await expect(overlays).toHaveCount(0);
  await scrollToProgress(0.95);
  await expect(finalButton).toBeVisible();
  await expect(finalButton).toBeDisabled();
  await scrollToProgress(0.12);
  await expect(firstCard).toHaveCSS("opacity", "1");
  await scrollToProgress(1);
  await expect(finalButton).toBeEnabled();
  await expect.poll(() => frames.has(1000)).toBe(true);
  expect(frames.has(201)).toBe(true);
  expect([...frames].every((frame) => frame >= 201 && frame <= 1000)).toBe(true);
  expect(videoRequests).toEqual([]);
  await expect(page.getByRole("heading", { name: "L’eredità è tua" })).toBeInViewport();
  await expect(
    page.getByText(/Statua di Batman in bronzo|180 × 130 × 135/),
  ).toHaveCount(0);
  await expectVideoToFillViewport();
  await expect(page.locator("footer,.gallery-options")).toHaveCount(0);
  await finalButton.focus();
  await expect(finalButton).toBeFocused();
  await finalButton.press("Enter");
  await expect(page).toHaveURL(/#checkout$/);
  await expect(
    page.getByRole("heading", { name: "Dati personali", exact: true }),
  ).toBeFocused();
});
test("complete image failure keeps recoverable provisional state", async ({
  page,
}) => {
  await page.route("**/assets/showreel/*.webp", (r) => r.abort());
  await page.goto("/#statua");
  await expect(page.getByText(/Il browser non riesce a caricare le immagini della statua/)).toBeVisible();
  await page.unroute("**/assets/showreel/*.webp");
  await page.getByRole("button", { name: "Riprova", exact: true }).click();
  await expect(page.locator(".statue-loading")).toHaveCount(0);
});
for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`a stalled showreel offers a fresh retry with motion ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.clock.install();
    let releaseRequests: () => void = () => {};
    const stalled = new Promise<void>((resolve) => {
      releaseRequests = resolve;
    });
    try {
      await page.route("**/assets/showreel/*", async (route) => {
        if (new URL(route.request().url()).searchParams.has("retry")) {
          await route.continue();
          return;
        }
        await stalled;
        await route.abort();
      });
      const firstRequest = page.waitForRequest((request) =>
        new URL(request.url()).pathname.startsWith("/assets/showreel/"),
      );
      await page.goto("/#statua", { waitUntil: "domcontentloaded" });
      await firstRequest;
      const bat = page.locator(".ds-loading-bat");
      await expect(bat).toBeVisible();
      await expect(bat).toHaveCSS("filter", /2px 5px.*8px 20px.*16px 40px/);
      await page.clock.fastForward(9000);
      const retry = page.getByRole("button", { name: "Riprova", exact: true });
      await expect(retry).toBeVisible({ timeout: 3000 });
      await retry.click();
      await expect(page.locator(".statue-loading")).toHaveCount(0);
    } finally {
      releaseRequests();
    }
  });
}
test("WebGL denial freezes mission time and offers the existing recovery path", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (/webgl/.test(type)) return null;
      return get.apply(this, [type, ...args] as Parameters<typeof get>);
    } as typeof get;
  });
  await enterTutorial(page);
  await expect(backdrop(page)).toHaveCSS(
    "background-image",
    /BatCaverna_BatcomputerPerspective\.jpg/,
  );
  await expect(backdrop(page).locator("canvas")).toBeHidden();
  await beginMission(page);
  await expect(
    page.getByRole("heading", { name: "La Batcaverna non si apre" }),
  ).toBeVisible();
  await expect(page.locator("nav [role=timer]")).toHaveText("01.00");
  await page.waitForTimeout(1200);
  await expect(page.locator("nav [role=timer]")).toHaveText("01.00");
  await page
    .getByRole("button", { name: "Scopri la statua", exact: true })
    .click();
  await expect(page).toHaveURL(/#statua$/);
});
test("mission videos recover and the reveal holds until the opening frame is painted", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.route("**/*.mp4", (r) => r.abort());
  await page.route(/\/assets\/videos\/reveal-showreel\.(?:mp4|webm)(?:\?|$)/, (route) =>
    new URL(route.request().url()).searchParams.has("retry")
      ? route.continue()
      : route.abort(),
  );
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (
        this.matches(".ds-reveal-video") &&
        this.querySelector("source[src*='?retry=']") &&
        !document.documentElement.hasAttribute("data-test-reveal-play")
      ) {
        return Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError"));
      }
      return play.call(this);
    };
    const drawImage = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (
      this: CanvasRenderingContext2D,
      ...args: Parameters<typeof drawImage>
    ) {
      drawImage.apply(this, args);
      const [image] = args;
      if (image instanceof HTMLImageElement && this.canvas.closest(".statue-stage")) {
        this.canvas.dataset.testDrawnFrame = new URL(image.src).pathname;
      }
    } as typeof drawImage;
  });
  await start(page, false);
  for (let id = 1; id <= 5; id++) {
    await answer(page, id, responses[id - 1]);
    if (id === 2 || id === 3)
      await page
        .getByRole("button", { name: "Vai alla prossima area" })
        .click();
  }
  await expect(
    page.getByRole("heading", { name: "MISSIONE COMPIUTA" }),
  ).toBeVisible();
  const reveal = page.locator(".ds-reveal-video");
  const releaseFrame = await holdShowreelFrame(page, "0201.webp");
  try {
    await page.getByRole("button", { name: "Scopri la statua" }).click();
    await expect(page.getByText("Il browser non riesce a riprodurre il reveal.")).toBeVisible();
    await expectRevealLocked(page);
    await page.getByRole("button", { name: "Riprova", exact: true }).click();
    const play = page.getByRole("button", { name: "Riproduci il reveal" });
    await expect(play).toBeVisible();
    expect(await reveal.evaluate((video: HTMLVideoElement) => video.currentTime)).toBe(0);
    await page.evaluate(() => document.documentElement.setAttribute("data-test-reveal-play", ""));
    await play.press("Enter");
    await expect.poll(() => reveal.evaluate((video: HTMLVideoElement) =>
      !video.paused && video.currentTime > 0,
    )).toBe(true);
    await page.keyboard.press("End");
    await expectRevealLocked(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect.poll(() => reveal.evaluate((video: HTMLVideoElement) => video.ended), {
      timeout: 20000,
    }).toBe(true);
    await expectRevealLocked(page);
    await expect(reveal).toBeVisible();
  } finally {
    releaseFrame();
  }
  await expect(reveal).toHaveCount(0);
  await expect(page.locator(".statue-scroll")).toBeVisible();
  await expect(page.locator(".statue-stage canvas")).toHaveAttribute(
    "data-test-drawn-frame",
    "/assets/showreel/0201.webp",
  );
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByText("Scorri per vedere la statua ↓")).toBeVisible();
  await expect(page.locator("nav").getByRole("button", { name: "Ordina la statua" })).toBeEnabled();
});
test("a video that stalls after decoding still opens the mission on the static panorama", async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() => {
    const media = HTMLMediaElement.prototype;
    const play = media.play;
    const readyState = Object.getOwnPropertyDescriptor(media, "readyState")!;
    const stalls = (element: HTMLMediaElement) =>
      !element.isConnected &&
      element.src.endsWith("BatCaverna_Batcomputer360.mp4");
    Object.defineProperty(media, "readyState", {
      ...readyState,
      get(this: HTMLMediaElement) {
        return stalls(this)
          ? HTMLMediaElement.HAVE_CURRENT_DATA
          : readyState.get!.call(this);
      },
    });
    media.play = function (this: HTMLMediaElement) {
      return stalls(this) ? new Promise<void>(() => {}) : play.call(this);
    };
  });
  await enterTutorial(page);
  await beginMission(page);
  const firstClue = page.getByRole("button", {
    name: "Raggiungi indizio 1",
    exact: true,
  });
  await expect(firstClue).toBeEnabled({ timeout: 5000 });
  await page.clock.fastForward(8200);
  await expect(firstClue).toBeEnabled();
});
test("hint, pause and failure use active mission time without added badges", async ({
  page,
}) => {
  await page.clock.install();
  await start(page);
  await page.clock.fastForward(21000);
  await expect(page.locator(".ds-clue-hint")).toHaveCount(1);
  await page.getByRole("button", { name: "Metti in pausa esperienza" }).click();
  await expect(backdrop(page)).toHaveCount(0);
  await expect(page.locator(".panorama-scene canvas")).toBeVisible();
  const overlay = page.locator(".ds-pause");
  expect(await overlay.boundingBox()).toEqual({
    x: 0,
    y: 0,
    ...page.viewportSize(),
  });
  const expectedColor = await overlay.evaluate((el) => {
    const swatch = document.createElement("div");
    swatch.style.backgroundColor = "color-mix(in srgb, #010013 40%, transparent)";
    el.append(swatch);
    const color = getComputedStyle(swatch).backgroundColor;
    swatch.remove();
    return color;
  });
  await expect(overlay).toHaveCSS("background-color", expectedColor);
  const pauseTitle = page.getByRole("heading", { name: "MISSIONE IN PAUSA" });
  expect(
    await pauseTitle.evaluate((title) => {
      const { x, y, width, height } = title.getBoundingClientRect();
      const top = document.elementFromPoint(x + width / 2, y + height / 2);
      return Boolean(top?.closest(".ds-pause"));
    }),
  ).toBe(true);
  const time = await page.locator("nav [role=timer]").innerText();
  await page.clock.fastForward(70000);
  await expect(page.locator("nav [role=timer]")).toHaveText(time);
  await page.getByRole("button", { name: "Riprendi esperienza" }).click();
  await page.clock.fastForward(40000);
  await expect(
    page.getByRole("heading", { name: "MISSIONE FALLITA" }),
  ).toBeVisible();
  await expect(page.locator("main [role=timer]")).toHaveText("00.00");
  await expect(
    page.getByRole("button", { name: "Metti in pausa esperienza" }),
  ).toHaveCount(0);
  await expect(backdrop(page)).toHaveCSS(
    "background-image",
    /BatCaverna_BatcomputerPerspective\.jpg/,
  );
  await expect(
    page.locator("nav [role=timer],nav [role=progressbar]"),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Riprova la missione" }).click();
  await expect(
    page.getByRole("heading", { name: "La Veglia di Gotham" }),
  ).toBeVisible();
});
test("short desktop and zoom equivalent allow tutorial, in-world answers, checkout and static showreel", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 720, height: 450 });
  await start(page);
  await answer(page, 1, responses[0]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/#checkout");
  await reachOrderSummary(page);
  await page.getByRole("button", { name: "Conferma l’ordine", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Ordine confermato" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/#statua");
  await expect(page.locator(".statue-loading")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "L’eredità è tua" })).toBeInViewport();
  const main = page.locator("main");
  const order = main.getByRole("button", { name: "Preordina il cavaliere" });
  await expect(order).toBeInViewport();

  await page.setViewportSize({ width: 320, height: 180 });
  const title = main.getByRole("heading", { name: "L’eredità è tua" });
  await expect.poll(() => title.evaluate((element) => {
    const nav = document.querySelector(".ds-navbar")!;
    return element.getBoundingClientRect().top >= nav.getBoundingClientRect().bottom;
  })).toBe(true);
  await main.focus();
  // macOS WebKit uses Option+Tab to include buttons in keyboard navigation.
  await page.keyboard.press(
    browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab",
  );
  await expect(order).toBeFocused();
  await expect(order).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Dati personali" })).toBeFocused();
});
test("axe checks official start, tutorial, checkout, confirmation and static showreel", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const check = async () =>
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.goto("/");
  await check();
  await page.getByRole("button", { name: "Entra nella Batcaverna" }).click();
  await check();
  await page
    .getByRole("button", {
      name: "Gira la carta",
      exact: true,
    })
    .click();
  await check();
  await page
    .getByRole("button", { name: "Accetta la sfida", exact: true })
    .click();
  await check();
  await page.goto("/#checkout");
  await check();
  await reachOrderSummary(page);
  await page.getByRole("button", { name: "Conferma l’ordine", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Ordine confermato" }),
  ).toBeVisible();
  await check();
  await page.goto("/#statua");
  const poster = page.getByRole("img", {
    name: "Batman accovacciato sul gargoyle",
  });
  await expect(poster).toBeVisible();
  await expect(poster).toHaveAttribute("src", "/assets/showreel/1000.webp");
  await expect(page.locator(".ds-reveal-video")).toHaveCount(0);
  await expect(page.locator(".statue-stage canvas")).toHaveCount(0);
  await expect(page.locator(".statue-stage").getByRole("listitem")).toHaveText([
    /Presenza leggendaria/,
    /Materiali d’élite/,
    /Scultura di precisione/,
  ]);
  await expect(page.getByRole("heading", { name: "L’eredità è tua" })).toBeInViewport();
  await expect(page.getByText(/Statua di Batman in bronzo|180 × 130 × 135/)).toHaveCount(0);
  await expect(
    page.locator("main").getByRole("button", { name: "Preordina il cavaliere" }),
  ).toBeEnabled();
  await check();
});
test("unknown paths and the static error entry show the Figma 404", async ({
  page,
}) => {
  for (const path of ["/pagina-inesistente", "/404.html"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await expect(page.getByRole("main")).toHaveCSS("z-index", "10");
    await expect(page).toHaveTitle("404 | La Veglia di Gotham");
    await expect(backdrop(page).locator("video")).toHaveAttribute(
      "src",
      BATCOMPUTER_VIDEO,
    );
    await page.getByRole("link", { name: "Torna alla home", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "La Veglia di Gotham" }),
    ).toBeVisible();
  }
});
test("navbar logos return to the home from the experience and the 404", async ({ page }) => {
  for (const [path, asset] of [
    ["/#statua", "sideshow.svg"],
    ["/#checkout", "batman.svg"],
    ["/pagina-inesistente", "sideshow.svg"],
  ]) {
    await page.goto(path);
    await page.locator(`nav img[src$="${asset}"]`).click();
    await expect(page.getByRole("heading", { name: "La Veglia di Gotham" })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  }
  await page.goto("/#checkout");
  const home = page.getByRole("link", { name: "Sideshow e Batman, torna alla home" });
  await home.focus();
  await home.press("Enter");
  await expect(page.getByRole("heading", { name: "La Veglia di Gotham" })).toBeVisible();
});
test("button activations play UI feedback and mute blocks click and answer sounds", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Original = window.AudioContext;
    const contexts: AudioContext[] = [];
    Object.defineProperty(window, "__contexts", { value: contexts });
    window.AudioContext = class extends Original {
      constructor(...args: ConstructorParameters<typeof AudioContext>) {
        super(...args);
        contexts.push(this);
      }
    };
  });
  await start(page);
  await page.evaluate(() => {
    let count = 0;
    const original = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function (...args) {
      count++;
      return original.apply(this, args);
    };
    Object.defineProperty(window, "__beeps", { get: () => count });
  });
  const oscillatorCount = () =>
    page.evaluate(() => (window as unknown as { __beeps: number }).__beeps);
  await reach(page, 1);
  expect(await oscillatorCount()).toBe(1);
  await page.getByRole("button", { name: "Silenzia audio" }).click();
  await page.getByRole("button", { name: "JOKER", exact: true }).click();
  await page.keyboard.press("Escape");
  await reach(page, 1);
  expect(await oscillatorCount()).toBe(1);
});
test("audio starts after returning to desktop from touch mode", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const matchMedia = window.matchMedia.bind(window);
    const media = "(pointer: coarse)";
    const pointer = new EventTarget() as MediaQueryList;
    let coarse = false;
    Object.defineProperties(pointer, {
      media: { value: media },
      matches: { get: () => coarse },
    });
    window.matchMedia = (query) => (query === media ? pointer : matchMedia(query));
    window.addEventListener("test:pointer-mode", (event) => {
      coarse = (event as CustomEvent<boolean>).detail;
      pointer.dispatchEvent(new Event("change"));
    });
  });
  const setCoarsePointer = (detail: boolean) =>
    page.evaluate((mode) => {
      window.dispatchEvent(new CustomEvent("test:pointer-mode", { detail: mode }));
    }, detail);

  await page.goto("/");
  await page.getByRole("button", { name: "Silenzia audio" }).click();
  await setCoarsePointer(true);
  await expect(
    page.getByRole("heading", { name: "Apri il sito da computer" }),
  ).toBeVisible();
  await setCoarsePointer(false);
  await expect(page.getByRole("button", { name: "Silenzia audio" })).toBeVisible();

  const music = page.waitForRequest("**/assets/audio/SiglaBatman.wav");
  await page.getByRole("button", { name: "Entra nella Batcaverna", exact: true }).click();
  await music;
});
