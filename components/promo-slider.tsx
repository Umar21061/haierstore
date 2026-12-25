"use client";

import { useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./promo-slider.module.css";

const slides = [
  {
    image: "/banners/image1.webp",
    alt: "Haier Free AC Installation"
  },
  {
    image: "/banners/image2.webp",
    alt: "Haier Free Delivery"
  },
  {
    image: "/banners/image3.webp",
    alt: "Haier Free Washing Machine Installation"
  }
];

export default function PromoSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef(0);

  const next = () => {
    setActive(i => (i + 1) % slides.length);
  };

  const prev = () => {
    setActive(i => (i - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      setActive(i => (i + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [paused, active]);

  return (
    <section
      className={styles.section}
      aria-label="Haier promotional offers"
    >
      <div
        className={styles.slider}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setPaused(false);
          }
        }}
        onTouchStart={e => {
          touchStart.current = e.touches[0].clientX;
          setPaused(true);
        }}
        onTouchEnd={e => {
          const distance =
            touchStart.current - e.changedTouches[0].clientX;

          if (distance > 50) next();
          if (distance < -50) prev();
          setPaused(false);
        }}
        onTouchCancel={() => setPaused(false)}
      >
        <div
          className={styles.track}
          style={{
            transform: `translateX(${active * 100}%)`
          }}
        >
          {slides.map((slide, i) => (
            <div
              className={styles.slide}
              key={slide.image}
              aria-hidden={active !== i}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                loading="lazy"
                draggable={false}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          className={`${styles.arrow} ${styles.left}`}
          onClick={prev}
          aria-label="Previous offer"
        >
          <ChevronLeft size={25}/>
        </button>

        <button
          type="button"
          className={`${styles.arrow} ${styles.right}`}
          onClick={next}
          aria-label="Next offer"
        >
          <ChevronRight size={25}/>
        </button>

        <div className={styles.dots}>
          {slides.map((slide, i) => (
            <button
              type="button"
              key={slide.image}
              className={
                active === i
                  ? styles.activeDot
                  : styles.dot
              }
              onClick={() => setActive(i)}
              aria-label={`Show offer ${i + 1}`}
              aria-current={active === i}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

