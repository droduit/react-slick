import React from "react";
import { act, fireEvent, render } from "@testing-library/react";
import { InnerSlider } from "../src/inner-slider";
import defaultProps from "../src/default-props";
import { createInnerSliderWrapper } from "./testUtils";

const slides = (container) =>
  Array.from(container.querySelectorAll(".slick-slide"));
const isHidden = (slide) => slide.getAttribute("aria-hidden") === "true";
const hasInertContent = (slide) =>
  Array.from(slide.children).every((content) => content.hasAttribute("inert"));

describe("hidden slides", () => {
  afterEach(() => jest.useRealTimers());

  test("have inert content so their controls are skipped by the keyboard", () => {
    const container = createInnerSliderWrapper({
      noOfSlides: 5,
      slidesToShow: 2,
      slidesToScroll: 1,
      infinite: true,
      speed: 0
    });

    expect(container.querySelectorAll(".slick-cloned").length).toBeGreaterThan(
      0
    );
    slides(container).forEach((slide) => {
      expect(slide.hasAttribute("inert")).toBe(false);
      expect(hasInertContent(slide)).toBe(isHidden(slide));
    });
    expect(slides(container).filter((slide) => !isHidden(slide))).toHaveLength(
      2
    );
  });

  test("have inert content without clones too", () => {
    const container = createInnerSliderWrapper({
      noOfSlides: 3,
      slidesToShow: 1,
      slidesToScroll: 1,
      infinite: false,
      speed: 0
    });

    expect(container.querySelectorAll(".slick-slide [inert]")).toHaveLength(2);
  });

  test("leave the visible slides with the inert of their own content", () => {
    const { container } = render(
      <InnerSlider {...defaultProps} speed={0} infinite={false}>
        <div>
          <button type="button" inert>
            first
          </button>
        </div>
        <div>
          <button type="button">second</button>
        </div>
      </InnerSlider>
    );

    const [first, second] = slides(container);
    expect(isHidden(first)).toBe(false);
    expect(first.firstChild.hasAttribute("inert")).toBe(true);
    expect(second.firstChild.hasAttribute("inert")).toBe(true);
  });

  test("move the focus to the list when the focused slide is hidden", () => {
    jest.useFakeTimers();
    const { container, getByText } = render(
      <InnerSlider {...defaultProps} speed={0} infinite={false}>
        <div>
          <button type="button">first</button>
        </div>
        <div>
          <button type="button">second</button>
        </div>
      </InnerSlider>
    );

    getByText("first").focus();
    const focusList = jest.spyOn(
      container.querySelector(".slick-list"),
      "focus"
    );
    fireEvent.keyDown(document.activeElement, { keyCode: 39 });
    act(() => jest.runAllTimers());

    expect(isHidden(slides(container)[0])).toBe(true);
    expect(document.activeElement).toBe(container.querySelector(".slick-list"));
    expect(focusList).toHaveBeenCalledTimes(1);
  });

  test("move the focus to the list when fewer slides are shown", () => {
    const twoSlides = (slidesToShow) => (
      <InnerSlider
        {...defaultProps}
        speed={0}
        infinite={false}
        slidesToShow={slidesToShow}
      >
        <div>
          <button type="button">first</button>
        </div>
        <div>
          <button type="button">second</button>
        </div>
      </InnerSlider>
    );
    const { container, getByText, rerender } = render(twoSlides(2));

    getByText("second").focus();
    rerender(twoSlides(1));

    expect(isHidden(slides(container)[1])).toBe(true);
    expect(document.activeElement).toBe(container.querySelector(".slick-list"));
  });

  test("move the focus to the list without getSnapshotBeforeUpdate", () => {
    class OldReactSlider extends InnerSlider {
      getSnapshotBeforeUpdate = undefined;
    }
    jest.useFakeTimers();
    const { container, getByText } = render(
      <OldReactSlider {...defaultProps} speed={0} infinite={false}>
        <div>
          <button type="button">first</button>
        </div>
        <div>
          <button type="button">second</button>
        </div>
      </OldReactSlider>
    );

    getByText("first").focus();
    fireEvent.keyDown(document.activeElement, { keyCode: 39 });
    act(() => jest.runAllTimers());

    expect(isHidden(slides(container)[0])).toBe(true);
    expect(document.activeElement).toBe(container.querySelector(".slick-list"));
  });
});

describe("inert value by React version", () => {
  const hiddenSlideContent = (version) => {
    let content;
    jest.isolateModules(() => {
      jest.doMock("react", () => ({
        ...jest.requireActual("react"),
        version
      }));
      const { Track } = require("../src/track");
      const track = new Track({
        ...defaultProps,
        slideCount: 2,
        slidesToShow: 1,
        currentSlide: 0,
        children: [
          <div key="a">
            <button type="button" />
          </div>,
          <div key="b">
            <button type="button" />
          </div>
        ]
      });
      const hidden = track
        .render()
        .props.children.find((slide) => slide.props["aria-hidden"] === true);
      content = React.Children.toArray(hidden.props.children)[0];
    });
    jest.dontMock("react");
    return content.props;
  };

  test("is a boolean on React 19", () => {
    expect(hiddenSlideContent("19.0.0").inert).toBe(true);
    expect(hiddenSlideContent("19.1.0-rc.1").inert).toBe(true);
  });

  test("is an empty string on React 16 to 18", () => {
    expect(hiddenSlideContent("18.3.1").inert).toBe("");
    expect(hiddenSlideContent("16.0.0").inert).toBe("");
  });

  test("is omitted on React 15", () => {
    expect(hiddenSlideContent("15.6.2")).not.toHaveProperty("inert");
  });

  test("is omitted when the version can't be read", () => {
    expect(hiddenSlideContent("19foo")).not.toHaveProperty("inert");
  });
});
