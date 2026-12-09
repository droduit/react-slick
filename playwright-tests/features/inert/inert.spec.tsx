import { test, expect } from "@playwright/experimental-ct-react";
import { Finite, Infinite, CenterModeFocusOnSelect } from "./inert.story";

test.use({ viewport: { width: 600, height: 400 } });

const currentSlide = (component: any) =>
  component.locator(".slick-slide.slick-current").getAttribute("data-index");

const focusIsInList = (page: any) =>
  page.evaluate(() =>
    document.querySelector(".slick-list")!.contains(document.activeElement)
  );

const expectFocusKeptAfterSlideChange = async (
  component: any,
  page: any,
  button: string,
  next: string,
  afterNext: string
) => {
  await component.getByRole("button", { name: button }).focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => currentSlide(component)).toBe(next);
  await page.waitForTimeout(300);

  await expect.poll(() => focusIsInList(page)).toBe(true);

  await page.keyboard.press("ArrowRight");
  await expect.poll(() => currentSlide(component)).toBe(afterNext);
};

test("keeps keyboard focus in the carousel when the focused slide is hidden", async ({
  mount,
  page
}) => {
  const component = await mount(<Finite />);
  await expectFocusKeptAfterSlideChange(component, page, "button 1", "1", "2");
});

test("keeps keyboard focus in the carousel in infinite mode", async ({
  mount,
  page
}) => {
  const component = await mount(<Infinite />);
  await expectFocusKeptAfterSlideChange(component, page, "button 1", "1", "2");
});

test("keeps keyboard focus in the carousel when wrapping around", async ({
  mount,
  page
}) => {
  const component = await mount(<Infinite initialSlide={4} />);
  await expectFocusKeptAfterSlideChange(component, page, "button 5", "0", "1");
});

test("keeps keyboard focus in the carousel when fewer slides are shown", async ({
  mount,
  page
}) => {
  const component = await mount(<Finite slidesToShow={2} />);
  await component.getByRole("button", { name: "button 2" }).focus();

  await component.update(<Finite slidesToShow={1} />);
  await expect(
    component.locator('.slick-slide[data-index="1"]')
  ).toHaveAttribute("aria-hidden", "true");
  await page.waitForTimeout(300);

  await expect.poll(() => focusIsInList(page)).toBe(true);

  await page.keyboard.press("ArrowRight");
  await expect.poll(() => currentSlide(component)).toBe("1");
});

test("skips the controls of hidden slides with Tab", async ({
  mount,
  page
}) => {
  const component = await mount(<Finite />);

  await component.getByRole("button", { name: "button 1" }).focus();
  await page.keyboard.press("Tab");

  const focused = await page.evaluate(
    () => document.activeElement!.textContent
  );
  expect(focused).not.toMatch(/^button [2-5]$/);
});

test("selects a partially visible slide on click in centerMode", async ({
  mount
}) => {
  const component = await mount(<CenterModeFocusOnSelect />);
  await expect.poll(() => currentSlide(component)).toBe("0");

  const list = await component.locator(".slick-list").boundingBox();
  await component.page().mouse.click(list!.x + list!.width - 50, list!.y + 50);

  await expect.poll(() => currentSlide(component)).toBe("1");
});

test("keeps the controls of a partially visible slide out of the Tab order", async ({
  mount,
  page
}) => {
  const component = await mount(<CenterModeFocusOnSelect />);
  await expect.poll(() => currentSlide(component)).toBe("0");

  await component
    .locator('.slick-slide[data-index="0"]')
    .getByRole("button", { name: "button 1" })
    .focus();
  await page.keyboard.press("Tab");

  const focused = await page.evaluate(
    () => document.activeElement!.textContent
  );
  expect(focused).not.toMatch(/^button \d$/);
});
