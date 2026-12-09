import React from "react";
import "slick-carousel/slick/slick.css";
// @ts-ignore
import Slider from "../../../src-jsx";

const slides = [1, 2, 3, 4, 5].map((n) => (
  <div key={n}>
    <h3 style={{ height: 100, margin: 0 }}>{n}</h3>
    <button type="button">button {n}</button>
  </div>
));

export function Finite({ slidesToShow = 1 }: { slidesToShow?: number }) {
  return (
    <Slider infinite={false} speed={100} slidesToShow={slidesToShow}>
      {slides}
    </Slider>
  );
}

export function Infinite({ initialSlide = 0 }: { initialSlide?: number }) {
  return (
    <Slider infinite initialSlide={initialSlide} speed={100} slidesToShow={1}>
      {slides}
    </Slider>
  );
}

export function CenterModeFocusOnSelect() {
  return (
    <Slider
      centerMode
      focusOnSelect
      infinite
      centerPadding="100px"
      slidesToShow={1}
      speed={100}
    >
      {slides}
    </Slider>
  );
}
