"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
  {
    eyebrow: "Cars / Vans / Driver service",
    title: "Make the journey part of the plan.",
    description:
      "Find a comfortable ride for your next city trip, family outing, or airport pickup.",
    image:
      "https://plus.unsplash.com/premium_photo-1661290470322-a313098e7c2a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8Y2FyJTIwcmVudGFsfGVufDB8fDB8fHww",
    alt: "A car ready for a rental journey",
    label: "Your next trip starts here",
  },
  {
    eyebrow: "Easy city travel",
    title: "Find your way around with ease.",
    description:
      "Pick a compact ride that keeps your city plans simple and comfortable.",
    image: "/vehicles/wagonr-blue.jpg",
    alt: "Blue Suzuki Wagon R ready for a city trip",
    label: "Made for city journeys",
  },
  {
    eyebrow: "Travel together",
    title: "Room for the whole crew.",
    description:
      "Choose a spacious van for family days, group travel, and special occasions.",
    image: "/vehicles/toyota-hiace-super-gl.jpg",
    alt: "Toyota HiAce van for group travel",
    label: "More room for everyone",
  },
];

export default function CustomerHeroSlider() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, []);

  const showPrevious = () => {
    setActiveSlide((current) => (current - 1 + slides.length) % slides.length);
  };

  const showNext = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const slide = slides[activeSlide];

  return (
    <section
      aria-label="Featured rides"
      className="relative mt-6 overflow-hidden rounded-3xl bg-[#f5bf3e]"
    >
      <div
        aria-live="polite"
        className="grid min-h-[360px] lg:grid-cols-[1fr_0.9fr]"
      >
        <div className="relative z-10 flex flex-col justify-center px-6 py-9 sm:px-10 lg:px-14 lg:py-12">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#56360b]">
            {slide.eyebrow}
          </p>
          <h1 className="max-w-[610px] text-4xl font-black leading-[0.95] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
            {slide.title}
          </h1>
          <p className="mt-5 max-w-[440px] text-sm font-medium leading-6 text-[#3f3217] sm:text-base">
            {slide.description}
          </p>
          <a
            href="#vehicles"
            className="group mt-7 inline-flex w-fit items-center gap-5 rounded-xl bg-[#172522] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#2d423b]"
          >
            Explore vehicles
            <span
              aria-hidden="true"
              className="text-lg text-[#f5bf3e] transition-transform group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </a>
        </div>

        <div className="relative min-h-[220px] border-y-[5px] border-[#fff9e7] lg:my-7 lg:mr-7 lg:min-h-0 lg:border-0">
          <Image
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            fill
            priority={activeSlide === 0}
            sizes="(max-width: 1023px) 100vw, 45vw"
            className="object-cover object-[center_60%]"
          />
          <div className="absolute bottom-4 left-4 bg-[#fffdf6] px-4 py-3 shadow-lg sm:bottom-6 sm:left-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8a4a16]">
              Featured ride
            </p>
            <p className="mt-1 text-sm font-black">{slide.label}</p>
          </div>

          <div className="absolute bottom-4 right-4 flex items-center gap-2 sm:bottom-6 sm:right-6">
            <div className="flex items-center gap-1.5 rounded-full bg-[#fffdf6] px-2.5 py-2 shadow-lg">
              {slides.map((item, index) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Show slide ${index + 1}: ${item.label}`}
                  aria-current={activeSlide === index ? "true" : undefined}
                  className={`h-2 transition-all ${
                    activeSlide === index
                      ? "w-5 bg-[#172522]"
                      : "w-2 bg-[#c9c6bd] hover:bg-[#8a4a16]"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous slide"
              className="grid h-9 w-9 place-items-center rounded-full bg-[#fffdf6] text-lg font-bold shadow-lg transition hover:bg-white"
            >
              &larr;
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next slide"
              className="grid h-9 w-9 place-items-center rounded-full bg-[#172522] text-lg font-bold text-white shadow-lg transition hover:bg-[#2d423b]"
            >
              &rarr;
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
