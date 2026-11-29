import { test, expect } from "@playwright/test";
test("official button, icon and timer variants preserve geometry and state colors", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4300/tests/fixtures/ds.html");
  await page.evaluate(() => document.fonts.ready);
  for (const [tone, color] of [
    ["primary", "rgb(255, 215, 0)"],
    ["secondary", "rgb(166, 77, 255)"],
  ]) {
    for (const [size, height] of [
      ["big", 35],
      ["medium", 31],
      ["small", 28],
    ]) {
      const button = page.getByTestId(tone + "-" + size);
      await expect(button).toHaveCSS("color", String(color));
      expect((await button.boundingBox())!.height).toBe(height);
      await button.hover();
      await expect(button).toHaveCSS("background-color", "rgb(1, 0, 19)");
      await expect(button).toHaveCSS("color", String(color));
      await page.mouse.down();
      await expect(button).toHaveCSS("background-color", String(color));
      expect(
        await button.evaluate((el) => getComputedStyle(el).filter),
      ).not.toBe("none");
      await page.mouse.up();
      await page.mouse.move(1900, 1000);
      await expect(page.getByTestId(`${tone}-${size}-disabled`)).toHaveCSS(
        "opacity",
        "0.4",
      );
      await expect(page.getByTestId(`${tone}-${size}-pressed`)).toHaveCSS(
        "background-color",
        String(color),
      );
    }
    const iconButton = page.getByRole("button", { name: `${tone} attivo` });
    await expect(iconButton).toHaveCSS("background-color", "rgb(1, 0, 19)");
    await iconButton.hover();
    await expect(iconButton).toHaveCSS("background-color", String(color));
    await expect(iconButton).toHaveCSS("filter", "none");
    await expect(
      page.getByRole("button", { name: `${tone} disabilitato` }),
    ).toHaveCSS("opacity", "0.4");
    const pressed = page.getByRole("button", { name: `${tone} premuto` });
    await expect(pressed).toHaveCSS("background-color", String(color));
    await expect(pressed).not.toHaveCSS("filter", "none");
  }
  for (const icon of [
    "chevron-left",
    "chevron-right",
    "audio-off",
    "audio-on",
    "play",
    "pause",
  ]) {
    const element = page
      .getByRole("button", { name: icon, exact: true })
      .locator(".ds-icon");
    expect((await element.boundingBox())!.width).toBe(30);
    expect((await element.boundingBox())!.height).toBe(
      icon === "audio-off" ? 29 : 30,
    );
    expect(
      await element.evaluate((el) => getComputedStyle(el).maskImage),
    ).toContain(icon + ".svg");
  }
  expect(
    await page
      .locator(".ds-timer:not(.ds-timer-small)")
      .evaluateAll((es) =>
        es.map((e) => Math.round(e.getBoundingClientRect().width)),
      ),
  ).toEqual([313, 313]);
  expect(
    await page
      .locator(".ds-timer-small")
      .evaluateAll((es) =>
        es.map((e) => Math.round(e.getBoundingClientRect().width)),
      ),
  ).toEqual([207, 207]);
  expect(
    await page.locator(".ds-logos img").evaluateAll((es) =>
      es.map((e) => ({
        w: Math.round(e.getBoundingClientRect().width),
        h: Math.round(e.getBoundingClientRect().height),
        ok: (e as HTMLImageElement).naturalWidth > 0,
      })),
    ),
  ).toEqual([
    { w: 260, h: 145, ok: true },
    { w: 98, h: 101, ok: true },
    { w: 198, h: 146, ok: true },
  ]);
  await page.mouse.move(600, 600);
  await expect(page.locator(".ds-cursor")).toBeVisible();
  const cursor = page.locator(".ds-cursor img");
  await expect(cursor).toBeVisible();
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1280, height: 960 },
  ]) {
    await page.setViewportSize(viewport);
    await page.mouse.move(600, 600);
    const bounds = (await cursor.boundingBox())!;
    expect(bounds).toEqual({ x: 516.5, y: 542, width: 167, height: 148 });
  }
});

test("the four primitive colors, 24 typography styles and four cursor variants match the library", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1060 });
  await page.goto("http://127.0.0.1:4300/tests/fixtures/ds.html");
  await page.evaluate(() => document.fonts.ready);

  for (const [color, value] of Object.entries({
    yellow: "rgb(255, 215, 0)",
    purple: "rgb(166, 77, 255)",
    black: "rgb(1, 0, 19)",
    white: "rgb(250, 249, 246)",
  })) {
    const swatch = page.locator(`[data-color="${color}"]`);
    await expect(swatch).toHaveCSS("background-color", value);
    await expect(swatch).toHaveCSS("width", "70px");
    await expect(swatch).toHaveCSS("height", "70px");
  }

  const typeSpecs = [
    ["Display XL", 80, 88],
    ["Heading L", 40, 48],
    ["Heading M", 30, 36],
    ["Body default", 20, 28],
    ["Body small", 16, 24],
    ["Caption XS", 12, 16],
  ] as const;
  for (const [role, size, lineHeight] of typeSpecs) {
    const samples = page.locator(`[data-type-role="${role}"] p`);
    await expect(samples).toHaveCount(4);
    expect(
      await samples.evaluateAll((elements) =>
        elements.map((element) => {
          const style = getComputedStyle(element);
          return [
            style.fontFamily.replaceAll('"', "").split(",")[0],
            style.fontWeight,
            style.fontSize,
            style.lineHeight,
            Number.parseFloat(style.letterSpacing) || 0,
            style.textTransform,
          ];
        }),
      ),
    ).toEqual([
      ["Space Grotesk", "700", `${size}px`, `${lineHeight}px`, 0, "uppercase"],
      ["Space Grotesk", "400", `${size}px`, `${lineHeight}px`, 0, "uppercase"],
      ["Poppins", "700", `${size}px`, `${lineHeight}px`, 0, "none"],
      ["Poppins", "400", `${size}px`, `${lineHeight}px`, 0, "none"],
    ]);
  }

  for (const [variant, asset] of Object.entries({
    primary: "cursor.svg",
    secondary: "cursor-secondary.svg",
    tertiary: "cursor-tertiary.svg",
    quarter: "cursor-quarter.svg",
  })) {
    const graphic = page.locator(
      `[data-cursor-color="${variant}"] .ds-cursor-graphic`,
    );
    const image = graphic.locator("img");
    await expect(graphic).toHaveCSS("width", "59px");
    await expect(graphic).toHaveCSS("height", "40px");
    await expect(image).toHaveAttribute("src", `/assets/ds/${asset}`);
    await expect(image).toHaveJSProperty("naturalWidth", 167);
    await expect(image).toHaveJSProperty("naturalHeight", 148);
    await expect(image).toHaveCSS("width", "167px");
    await expect(image).toHaveCSS("height", "148px");
  }
});
test("input and in-place card expose the official focus, value, error and success states", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4300/tests/fixtures/ds.html");
  const input = page.getByRole("textbox", { name: "LABEL" });
  expect(
    await input.evaluate(
      (element) => getComputedStyle(element, "::placeholder").opacity,
    ),
  ).toBe("0.3");
  await expect(input).toHaveCSS("outline-color", "rgb(250, 249, 246)");
  await input.focus();
  await expect(input).toHaveCSS("outline-color", "rgb(255, 215, 0)");
  await input.fill("VALUE");
  await expect(input).toHaveCSS("opacity", "1");
  await expect(input).toHaveCSS("color", "rgb(250, 249, 246)");
  await input.blur();
  await expect(input).toHaveCSS("outline-color", "rgb(255, 215, 0)");
  await input.fill("invalid");
  await expect(input).toHaveCSS("outline-color", "rgb(166, 77, 255)");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription("SUPPORTING TEXT");
  const failure = page.getByText("SUPPORTING TEXT");
  await expect(failure).toHaveCSS("font-weight", "700");
  await expect(failure).toHaveCSS("color", "rgb(166, 77, 255)");
  await input.fill("VALID");
  await expect(input).toHaveAttribute("aria-invalid", "false");
  await expect(input).toHaveAccessibleDescription("VALID VALUE");
  await expect(page.getByText("VALID VALUE")).toHaveCSS(
    "color",
    "rgb(255, 215, 0)",
  );
  const selected = page.getByRole("radio", { name: "Prima opzione" });
  const unselected = page.getByRole("radio", { name: "Seconda opzione" });
  const disabled = page.getByRole("radio", { name: "Opzione disabilitata" });
  await expect(selected).toBeChecked();
  await expect(selected).toHaveCSS("width", "25px");
  await expect(selected).toHaveCSS("height", "25px");
  await expect(selected).toHaveCSS("background-color", "rgb(255, 215, 0)");
  await unselected.hover();
  await expect(unselected).not.toHaveCSS("box-shadow", "none");
  await expect(unselected).toHaveCSS("background-color", "rgb(1, 0, 19)");
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveCSS("opacity", "0.4");
  await expect(page.locator(".ds-clue-back")).toBeHidden();
  await page.getByRole("button", { name: "Apri indizio 99" }).click();
  await expect(page.locator(".ds-clue-back")).toBeVisible();
  await expect(page.locator(".ds-clue-front")).toBeHidden();
  const jokerOption = page.getByRole("button", { name: "Joker", exact: true });
  await jokerOption.hover();
  await expect(jokerOption).toHaveCSS("background-color", "rgb(1, 0, 19)");
  await expect(jokerOption).toHaveCSS("color", "rgb(250, 249, 246)");
  await expect(jokerOption).toHaveCSS("outline-color", "rgb(250, 249, 246)");
  await jokerOption.click();
  await expect(page.getByText("RISPOSTA ERRATA")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Joker", exact: true }),
  ).toHaveCSS("background-color", "rgb(166, 77, 255)");
  await page.getByRole("button", { name: "Batsegnale", exact: true }).click();
  await expect(page.getByText("RISPOSTA CORRETTA")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Batsegnale", exact: true }),
  ).toHaveCSS("background-color", "rgb(255, 215, 0)");
  expect(
    (await page.locator(".ds-world-clue").boundingBox())!.width,
  ).toBeCloseTo(300, 2);
  expect(
    (await page.locator(".ds-world-clue").boundingBox())!.height,
  ).toBeCloseTo(426, 2);
});
