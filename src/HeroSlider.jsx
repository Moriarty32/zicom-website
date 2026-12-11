import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Wrench,
  Phone,
  Paperclip,
} from "@phosphor-icons/react";
import "./hero-slider.css";

const slides = [
  {
    id: "equipment",
    label: "Оборудование",
    title: ["Компрессорное", "оборудование"],
    subtitle: "для вашего производства",
    description:
      "Подберём компрессор и систему подготовки сжатого воздуха под задачи вашего производства. Организуем поставку и монтаж.",
    action: "Подобрать оборудование",
    href: "#selection",
    request: "Запросить КП",
    type: "Коммерческое предложение",
    context: "Подбор и поставка компрессорного оборудования",
    link: "Нужен ремонт или обслуживание?",
    linkHref: "#service",
    icon: Wrench,
  },
  {
    id: "parts",
    label: "Запчасти",
    title: ["Запчасти", "для компрессоров"],
    subtitle: "под вашу модель оборудования",
    description:
      "Фильтры, масла, сепараторы и ремонтные комплекты. Поможем найти нужную деталь по модели, артикулу или фотографии шильдика.",
    action: "Найти запчасть",
    href: "#parts",
    request: "Запросить подбор",
    type: "Запчасти",
    context: "Подбор запасных частей по модели или артикулу",
    link: "Подобрать по фото шильдика",
    linkRequest: true,
    icon: Paperclip,
  },
  {
    id: "service",
    label: "Сервис и ремонт",
    title: ["Сервис", "и ремонт"],
    subtitle: "с вниманием к вашему оборудованию",
    description:
      "Диагностика, плановое обслуживание и восстановление компрессоров. Выезд специалиста и ремонт в мастерской ZICOM в Москве.",
    action: "Вызвать специалиста",
    requestAction: true,
    request: "Все услуги",
    href: "#service",
    type: "Сервис и ремонт",
    context: "Выезд специалиста: диагностика и ремонт компрессора",
    link: "+7 (495) 661-97-01",
    linkHref: "tel:+74956619701",
    icon: Phone,
  },
];

export default function HeroSlider({ onRequest }) {
  const [active, setActive] = useState(0);
  const touch = useRef(null);
  const slide = slides[active];
  const LinkIcon = slide.icon;
  const go = (index) => setActive((index + slides.length) % slides.length);
  const move = (offset) =>
    setActive((index) => (index + offset + slides.length) % slides.length);
  const request = () => onRequest(slide.type, slide.context);

  return (
    <section
      className="hero hero-slider"
      aria-label="Оборудование, запчасти и сервис ZICOM"
      aria-roledescription="карусель"
      onTouchStart={(event) => {
        if (event.target.closest("button,a,input")) return;
        touch.current = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY,
        };
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5)
          move(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
      onTouchCancel={() => {
        touch.current = null;
      }}
      onKeyDown={(event) => {
        if (!event.target.closest(".slider-controls")) return;
        if (event.key === "ArrowRight") {
          event.preventDefault();
          move(1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          move(-1);
        }
      }}
    >
      <div className="slider-backgrounds" aria-hidden="true">
        {slides.map((item, index) => (
          <picture
            className={`slider-picture ${index === active ? "is-active" : ""}`}
            key={item.id}
          >
            <source
              media="(max-width: 600px)"
              srcSet={`./images/hero-${item.id}-mobile-480.webp 480w, ./images/hero-${item.id}-mobile-900.webp 900w`}
              sizes="100vw"
            />
            <img
              src={`./images/hero-${item.id}-1817.webp`}
              srcSet={`./images/hero-${item.id}-640.webp 640w, ./images/hero-${item.id}-1280.webp 1280w, ./images/hero-${item.id}-1817.webp 1817w`}
              sizes="100vw"
              width="1817"
              height="866"
              alt=""
              decoding="async"
              fetchPriority={index === 0 ? "high" : "low"}
            />
          </picture>
        ))}
      </div>
      <div className="container hero-stage">
        <div className="slider-copy" id="hero-slide" key={slide.id}>
          <h1>
            {slide.title.map((line) => (
              <span key={line}>{line}</span>
            ))}
            <span className="slider-subtitle">{slide.subtitle}</span>
          </h1>
          <p className="slider-description">{slide.description}</p>
          <div className="slider-actions">
            {slide.requestAction ? (
              <button className="button primary" onClick={request}>
                {slide.action}
                <ArrowRight size={18} />
              </button>
            ) : (
              <a className="button primary" href={slide.href}>
                {slide.action}
                <ArrowRight size={18} />
              </a>
            )}
            {slide.requestAction ? (
              <a className="button secondary" href={slide.href}>
                {slide.request}
              </a>
            ) : (
              <button className="button secondary" onClick={request}>
                {slide.request}
              </button>
            )}
          </div>
          {slide.linkRequest ? (
            <button
              className="slider-service-link"
              onClick={() =>
                onRequest(
                  "Запчасти",
                  "Подбор по фотографии шильдика: приложите фото к обращению",
                )
              }
            >
              <LinkIcon size={18} />
              {slide.link}
            </button>
          ) : (
            <a className="slider-service-link" href={slide.linkHref}>
              <LinkIcon size={18} />
              {slide.link}
            </a>
          )}
        </div>
      </div>
      <div className="container slider-controls">
        <div
          className="slider-directions"
          role="group"
          aria-label="Выбрать направление"
        >
          {slides.map((item, index) => (
            <button
              type="button"
              className={`slider-direction ${index === active ? "is-active" : ""}`}
              key={item.id}
              aria-pressed={index === active}
              aria-controls="hero-slide"
              onClick={() => go(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="slider-paging">
          <span className="slider-count" aria-hidden="true">
            {String(active + 1).padStart(2, "0")} <span>/ 03</span>
          </span>
          <button
            type="button"
            className="slider-arrow"
            aria-label="Предыдущее направление"
            onClick={() => move(-1)}
          >
            <ArrowLeft size={21} />
          </button>
          <button
            type="button"
            className="slider-arrow"
            aria-label="Следующее направление"
            onClick={() => move(1)}
          >
            <ArrowRight size={21} />
          </button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {slide.label}. Слайд {active + 1} из {slides.length}.
      </p>
    </section>
  );
}
