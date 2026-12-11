import React, { useEffect, useRef, useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import {
  IconContext,
  MagnifyingGlass,
  Phone,
  EnvelopeSimple,
  List,
  X,
  CaretDown,
  Plus,
  Paperclip,
  GearSix,
  Wrench,
  Truck,
  ShieldCheck,
  Factory,
  Lightning,
  Drop,
  ArrowsClockwise,
  MapPin,
} from "@phosphor-icons/react";
import {
  site,
  categories,
  products,
  services,
  tasks,
  cases,
  articles,
  faq,
} from "./data";
import "./styles.css";
import "./editorial.css";
import "./header-refinement.css";
import CatalogMenu from "./CatalogMenu";
import HeroSlider from "./HeroSlider";
import RequestForm from "./RequestForm";
import { matchesSearch } from "./search";
import "./audit.css";

const fmt = (value) => String(value).replace(".", ",");
const generatedImages = new Set([
  "hero",
  "screw",
  "oilfree",
  "piston",
  "diesel",
  "booster",
  "dryer",
  "receiver",
  "filters",
  "parts",
  "direction-equipment",
  "direction-parts",
  "direction-service",
  "gauge",
]);
const imagePath = (name) =>
  `./images/${name}.webp${generatedImages.has(name) ? "?v=2" : ""}`;

function Picture({ name, alt, className = "", eager = false, ...props }) {
  return (
    <img
      className={className}
      src={imagePath(name)}
      {...(generatedImages.has(name)
        ? {
            srcSet: [640, 960, 1536]
              .map(
                (width) =>
                  `./images/${name}${width === 1536 ? "" : `-${width}`}.webp?v=2 ${width}w`,
              )
              .join(", "),
            sizes: eager
              ? "100vw"
              : name === "screw"
                ? "(min-width: 601px) 33vw, 100vw"
                : "(min-width: 1440px) 800px, (min-width: 768px) 60vw, 100vw",
          }
        : {})}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...(eager ? { fetchPriority: "high" } : {})}
      {...props}
    />
  );
}
function SectionHead({ title, text, children }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {text && <p className="section-description">{text}</p>}
      </div>
      {children}
    </div>
  );
}
function ProductCard({ product, onRequest, context = "" }) {
  return (
    <article className="product-card">
      <a
        className="product-visual"
        href={site + product.path}
        target="_blank"
        rel="noreferrer"
      >
        <Picture
          name={product.image}
          alt={`Компрессор Dalgakiran ${product.model}`}
          width="420"
          height="320"
        />
      </a>
      <div className="product-body">
        <p className="product-brand">DALGAKIRAN</p>
        <h3>{product.model}</h3>
        <dl className="specs">
          <div>
            <dt>Производительность</dt>
            <dd>{fmt(product.flow)} м³/мин</dd>
          </div>
          <div>
            <dt>Рабочее давление</dt>
            <dd>{fmt(product.pressure)} бар</dd>
          </div>
          <div>
            <dt>Мощность двигателя</dt>
            <dd>{product.power} кВт</dd>
          </div>
        </dl>
        <button
          className="button primary full"
          onClick={() =>
            onRequest(
              "Коммерческое предложение",
              `Dalgakiran ${product.model}. Производительность ${fmt(product.flow)} м³/мин, давление ${fmt(product.pressure)} бар, мощность ${product.power} кВт.${context ? `\nТребования заказчика: ${context}` : ""}`,
            )
          }
        >
          Узнать цену
        </button>
        <a
          className="text-link centered"
          href={site + product.path}
          target="_blank"
          rel="noreferrer"
        >
          Характеристики на zicom.ru
        </a>
      </div>
    </article>
  );
}

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [context, setContext] = useState("");
  const [draft, setDraft] = useState({
    name: "",
    company: "",
    contact: "",
    type: "Оборудование",
    comment: "",
  });
  const [file, setFile] = useState(null);
  const [filters, setFilters] = useState({
    type: "Винтовой компрессор",
    flow: "",
    pressure: "",
    power: "",
  });
  const [results, setResults] = useState(null);
  const [unknown, setUnknown] = useState({
    flow: true,
    pressure: true,
    power: true,
  });
  const searchDialog = useRef(null);
  const requestDialog = useRef(null);
  const resultsRef = useRef(null);
  const searchInputRef = useRef(null);
  const requestOpener = useRef(null);
  const searchOpener = useRef(null);
  const openRequest = (type = "Оборудование", detail = "") => {
    setDraft((prev) => ({ ...prev, type }));
    setContext(detail);
    setMenuOpen(false);
    if (!requestDialog.current.open) {
      const active = document.activeElement;
      requestOpener.current = active?.closest(".search-modal")
        ? searchOpener.current
        : active;
      requestDialog.current.showModal();
    }
  };
  const search = (event) => {
    event?.preventDefault();
    setSearchQuery(query);
    searchOpener.current = document.activeElement;
    searchDialog.current.showModal();
    searchInputRef.current?.focus();
  };
  useEffect(() => {
    const dialogs = [searchDialog.current, requestDialog.current];
    const closeOnBackdrop = (event) => {
      if (event.target.tagName === "DIALOG") {
        const r = event.target.getBoundingClientRect();
        if (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        )
          event.target.close();
      }
    };
    const restoreFocus = (event) => {
      if (document.querySelector("dialog[open]")) return;
      const opener =
        event.target === requestDialog.current
          ? requestOpener.current
          : searchOpener.current;
      const fallback = window.matchMedia("(max-width: 900px)").matches
        ? document.querySelector(".mobile-search")
        : document.querySelector(".header-cta");
      (opener?.isConnected &&
      opener.getClientRects().length &&
      !opener.closest("dialog:not([open])")
        ? opener
        : fallback
      )?.focus({ preventScroll: true });
    };
    const keepDialogFocus = (event) => {
      if (event.key !== "Tab") return;
      const dialog = event.currentTarget;
      const focusable = [
        ...dialog.querySelectorAll(
          'a[href], button, input, select, textarea, summary, [tabindex="0"]',
        ),
      ].filter(
        (el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length,
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    dialogs.forEach((dialog) => {
      dialog.addEventListener("keydown", keepDialogFocus);
      dialog.addEventListener("click", closeOnBackdrop);
      dialog.addEventListener("close", restoreFocus);
    });
    return () =>
      dialogs.forEach((dialog) => {
        dialog.removeEventListener("keydown", keepDialogFocus);
        dialog.removeEventListener("click", closeOnBackdrop);
        dialog.removeEventListener("close", restoreFocus);
      });
  }, []);
  const filterProducts = (event) => {
    event.preventDefault();
    const chosen = products.filter(
      (product) =>
        filters.type === "Винтовой компрессор" &&
        (!filters.flow || product.flow >= Number(filters.flow)) &&
        (!filters.pressure || product.pressure === Number(filters.pressure)) &&
        (!filters.power || product.power === Number(filters.power)),
    );
    setResults(chosen);
    setTimeout(() => {
      resultsRef.current?.focus({ preventScroll: true });
      resultsRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
    }, 50);
  };
  const filterContext = `${filters.type}. ${filters.flow ? `Производительность от ${fmt(filters.flow)} м³/мин.` : "Производительность требуется уточнить."} ${filters.pressure ? `Давление ${fmt(filters.pressure)} бар.` : ""} ${filters.power ? `Мощность ${filters.power} кВт.` : ""}`;
  const normalizedQuery = searchQuery.trim();
  const foundProducts = products.filter((p) =>
    matchesSearch(
      searchQuery,
      `компрессор винтовой dalgakiran далгакыран далгакиран ${p.model} ${p.article || ""}`,
    ),
  );
  const foundCategories = normalizedQuery
    ? categories.filter((c) =>
        matchesSearch(searchQuery, `${c.title} ${c.text}`),
      )
    : [];
  const taskIcons = [
    Factory,
    ArrowsClockwise,
    Lightning,
    GearSix,
    Drop,
    Wrench,
  ];
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 },
    );
    const blocks = document.querySelectorAll("main > section:not(.hero)");
    blocks.forEach((el) => {
      el.classList.add("reveal-section");
      observer.observe(el);
    });
    const escape = (e) => {
      if (
        e.key === "Escape" &&
        !document.querySelector("dialog[open]") &&
        !document.querySelector(".catalog-trigger[aria-expanded=true]")
      ) {
        setMenuOpen(false);
        if (document.activeElement?.closest(".navigation"))
          document.querySelector(".mobile-menu")?.focus();
      }
    };
    const outside = (e) => {
      if (!e.target.closest(".header")) setMenuOpen(false);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      observer.disconnect();
      blocks.forEach((el) => el.classList.remove("reveal-section"));
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  const navClick = () => setMenuOpen(false);
  return (
    <IconContext.Provider value={{ size: 22, weight: "regular" }}>
      <a href="#main" className="skip-link">
        Перейти к содержимому
      </a>
      <div className="topbar">
        <div className="container topbar-inner">
          <span>Для юридических лиц и конечных заказчиков</span>
          <span className="delivery-top">
            <Truck size={16} /> Доставка по России
          </span>
          <a href="mailto:info@zicom.ru">
            <EnvelopeSimple size={16} /> info@zicom.ru
          </a>
          <a href="tel:+74956619701">
            <Phone size={16} /> +7 (495) 661-97-01
          </a>
        </div>
      </div>
      <header className="header">
        <div className="container header-inner">
          <a href="#" className="brand" aria-label="ZICOM, на главную">
            <img
              src="./images/logo.png"
              alt="ZICOM · Запчасти и компрессоры"
              width="168"
              height="62"
            />
          </a>
          <nav
            className={`navigation ${menuOpen ? "is-open" : ""}`}
            aria-label="Основная навигация"
          >
            <CatalogMenu onNavigate={navClick} />
            <a href="#parts" onClick={navClick}>
              Запчасти
            </a>
            <a href="#service" onClick={navClick}>
              Услуги
            </a>
            <a href="#selection" onClick={navClick}>
              Подбор
            </a>
            <a href="#about" onClick={navClick}>
              О компании
            </a>
            <a href="#contacts" onClick={navClick}>
              Контакты
            </a>
            <div className="mobile-nav-contact">
              <a href="tel:+74956619701">+7 (495) 661-97-01</a>
              <button
                className="button primary"
                onClick={() => openRequest("Коммерческое предложение")}
              >
                Запросить КП
              </button>
            </div>
          </nav>
          <form className="header-search" onSubmit={search} role="search">
            <button type="submit" aria-label="Найти оборудование">
              <MagnifyingGlass size={20} />
            </button>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Поиск по модели или артикулу"
              placeholder="Модель или артикул"
            />
          </form>
          <button
            className="button primary header-cta"
            onClick={() => openRequest("Коммерческое предложение")}
          >
            Запросить КП
          </button>
          <button
            className="icon-button mobile-search"
            aria-label="Открыть поиск"
            onClick={search}
          >
            <MagnifyingGlass />
          </button>
          <button
            className="icon-button mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <List />}
          </button>
        </div>
      </header>
      <main id="main">
        <HeroSlider onRequest={openRequest} />
        <div className="container">
          <div className="hero-facts">
            <div>
              <strong>16+ лет</strong>
              <p>
                Поставки, ремонт
                <br />и обслуживание
              </p>
            </div>
            <div>
              <strong>1-2 рабочих дня</strong>
              <p>
                Заявленный срок выезда
                <br />к заказчику
              </p>
            </div>
            <div>
              <strong>Гарантия</strong>
              <p>
                На оборудование, запчасти
                <br />и выполненные работы
              </p>
            </div>
          </div>
          <p className="fine-print facts-note">
            Условия выезда и гарантии уточняем при согласовании запроса.
          </p>
        </div>
        <section className="section container catalog-section" id="catalog">
          <SectionHead
            title={
              <>
                Компрессорное оборудование
                <br className="desktop-break" /> и комплектующие
              </>
            }
            text="Подберём оборудование с учётом производительности, давления и режима работы вашего производства."
          />
          <div className="catalog-grid">
            {categories.map((category) => (
              <a
                key={category.title}
                href={category.anchor || site + category.path}
                {...(!category.anchor
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
                className={`category-card ${category.featured ? "featured" : ""}`}
              >
                <Picture
                  name={category.image}
                  alt={category.title}
                  width={category.featured ? 700 : 400}
                  height={category.featured ? 640 : 240}
                />
                <div className="category-body">
                  <h3>{category.title}</h3>
                  <p>{category.text}</p>
                  <span className="text-link">
                    {category.anchor
                      ? "Найти запчасти"
                      : "Смотреть оборудование"}
                  </span>
                </div>
              </a>
            ))}
          </div>
          <div className="catalog-bottom">
            <a
              className="button secondary"
              href={site + "/catalog/"}
              target="_blank"
              rel="noreferrer"
            >
              Смотреть весь каталог
            </a>
            <a
              className="text-link"
              href={
                site + "/catalog/kompressory-nizkogo-davlenija-vozduxoduvki/"
              }
              target="_blank"
              rel="noreferrer"
            >
              Воздуходувки
            </a>
            <a
              className="text-link"
              href={site + "/catalog/vintovye-kompressory-bu/"}
              target="_blank"
              rel="noreferrer"
            >
              Оборудование б/у
            </a>
          </div>
        </section>
        <section className="selection-section" id="selection">
          <div className="container selection-grid">
            <div className="selection-copy">
              <h2>Подберём компрессор под параметры вашего производства</h2>
              <p>
                Укажите известные параметры. Производительность — не ниже
                заданной; давление и мощность — точное совпадение. Другие
                исполнения подберёт инженер.
              </p>
              <div className="selection-assurance">
                <ShieldCheck size={28} />
                <span>
                  Проверка трёх моделей из подборки.
                  <br />
                  Контакты для подбора не нужны.
                </span>
              </div>
              <Picture
                name="gauge"
                alt="Манометр системы сжатого воздуха"
                className="selection-gauge"
                width="240"
                height="240"
              />
            </div>
            <form className="selector-form" onSubmit={filterProducts}>
              <label>
                Тип оборудования
                <span className="select-wrap">
                  <select
                    value={filters.type}
                    onChange={(e) => {
                      setFilters({ ...filters, type: e.target.value });
                      setResults(null);
                    }}
                  >
                    <option>Винтовой компрессор</option>
                    <option>Поршневой компрессор</option>
                    <option>Безмасляный компрессор</option>
                    <option>Дизельный компрессор</option>
                  </select>
                  <CaretDown size={18} />
                </span>
              </label>
              {[
                ["flow", "Производительность, м³/мин", "Например, 2,25"],
                ["pressure", "Рабочее давление, бар", "Например, 7,5"],
                ["power", "Мощность двигателя, кВт", "Например, 15"],
              ].map(([key, title, placeholder]) => (
                <div className="parameter-field" key={key}>
                  <label htmlFor={`filter-${key}`}>{title}</label>
                  <div>
                    <input
                      id={`filter-${key}`}
                      type="number"
                      min="0.01"
                      max={
                        key === "flow" ? 1000 : key === "pressure" ? 500 : 10000
                      }
                      step="any"
                      value={filters[key]}
                      onChange={(e) => {
                        setFilters({ ...filters, [key]: e.target.value });
                        setUnknown((prev) => ({
                          ...prev,
                          [key]: !e.target.value,
                        }));
                        setResults(null);
                      }}
                      placeholder={placeholder}
                    />
                    <label className="unknown-checkbox">
                      <input
                        type="checkbox"
                        checked={unknown[key]}
                        onChange={(e) => {
                          setUnknown((prev) => ({
                            ...prev,
                            [key]: e.target.checked,
                          }));
                          if (e.target.checked)
                            setFilters((prev) => ({ ...prev, [key]: "" }));
                          else
                            document.getElementById(`filter-${key}`)?.focus();
                          setResults(null);
                        }}
                      />
                      Не знаю
                    </label>
                  </div>
                </div>
              ))}
              <button className="button primary full" type="submit">
                Подобрать оборудование
              </button>
              <button
                className="text-link"
                type="button"
                onClick={() => openRequest("Консультация", filterContext)}
              >
                Не знаю параметры, нужна консультация
              </button>
            </form>
          </div>
        </section>
        {results !== null && (
          <section
            className="selection-results section container"
            ref={resultsRef}
            tabIndex={-1}
            aria-label="Результаты подбора"
            aria-live="polite"
          >
            <SectionHead
              title={
                results.length
                  ? filters.flow || filters.pressure || filters.power
                    ? "Предварительно подходящие модели"
                    : "Три модели для знакомства"
                  : "Нужен индивидуальный подбор"
              }
              text={
                results.length
                  ? filters.flow || filters.pressure || filters.power
                    ? "Совпадение по указанным значениям в подборке из трёх моделей. Режим нагрузки, комплектацию и качество воздуха проверит инженер."
                    : "Параметры пока не заданы — это обзор, а не техническая рекомендация. Для выбора опишите производство инженеру."
                  : "В показанной на странице подборке нет точного совпадения. Это не весь ассортимент ZICOM. Передайте параметры инженеру, и мы рассмотрим другие исполнения."
              }
            />
            {results.length > 0 && (
              <div className="grid three">
                {results.map((product) => (
                  <ProductCard
                    key={product.model}
                    product={product}
                    context={filterContext}
                    onRequest={openRequest}
                  />
                ))}
              </div>
            )}
            <div className="results-actions">
              <button
                className="button primary"
                onClick={() => openRequest("Оборудование", filterContext)}
              >
                Уточнить подбор с инженером
              </button>
              <button className="text-link" onClick={() => setResults(null)}>
                Скрыть результаты
              </button>
            </div>
          </section>
        )}
        <section className="section container" id="equipment">
          <SectionHead
            title={
              <>
                Оборудование для вашего
                <br className="desktop-break" /> производства
              </>
            }
          >
            <a
              className="text-link"
              href={site + "/catalog/vintovoj-vozdushnyj-kompressor/"}
              target="_blank"
              rel="noreferrer"
            >
              Все модели
            </a>
          </SectionHead>
          <div className="grid three">
            {products.map((product) => (
              <ProductCard
                product={product}
                key={product.model}
                onRequest={openRequest}
              />
            ))}
          </div>
          <p className="fine-print under-grid">
            Стоимость, комплектацию и срок поставки уточняем по запросу.
            Показаны три исполнения с давлением 7,5 бар. Другие варианты
            доступны в каталоге.
          </p>
        </section>
        <section className="section surface" id="service">
          <div className="container">
            <SectionHead
              title="Монтаж, обслуживание и ремонт"
              text="Выезд к оборудованию и ремонт узлов в московской мастерской. Возможность работ с вашей моделью и адрес выезда уточним при обращении."
            />
            <div className="service-grid">
              <Picture
                name="direction-service"
                alt="Иллюстрация винтового блока компрессора в мастерской"
                width="600"
                height="620"
              />
              <div className="service-list">
                {services.map((service) => (
                  <button
                    key={service}
                    onClick={() =>
                      openRequest(
                        service.startsWith("Монтаж")
                          ? "Монтаж"
                          : service.startsWith("Подбор")
                            ? "Запчасти"
                            : "Сервис и ремонт",
                        service,
                      )
                    }
                  >
                    {service}
                    <Plus size={20} />
                  </button>
                ))}
              </div>
            </div>
            <div className="urgent-banner">
              <div>
                <h3>Компрессор вышел из строя?</h3>
                <p>
                  Сообщите модель и опишите неисправность.
                  <br />
                  Укажите город и код ошибки. Дату выезда согласуем после
                  уточнения задачи.
                  <span className="service-hours">
                    Пн–чт 9:00–17:00 · Пт 9:00–16:00 · Москва
                  </span>
                </p>
              </div>
              <div>
                <button
                  className="button primary"
                  onClick={() =>
                    openRequest(
                      "Сервис и ремонт",
                      "Неисправность компрессора. Нужна диагностика.",
                    )
                  }
                >
                  Обратиться в сервис
                </button>
                <a href="tel:+74956619701">+7 (495) 661-97-01</a>
              </div>
            </div>
          </div>
        </section>
        <section className="section container" id="parts">
          <SectionHead title="Подберём запчасти для вашего компрессора" />
          <div className="parts-grid">
            <Picture
              name="direction-parts"
              alt="Компрессорные фильтры, масло, подшипники и винтовой блок"
              width="480"
              height="500"
            />
            <div className="parts-content">
              <div className="parts-links">
                {[
                  "Воздушные и масляные фильтры",
                  "Винтовые блоки",
                  "Сепараторы",
                  "Ремонтные комплекты",
                  "Компрессорные масла",
                  "Клапаны, ремни и подшипники",
                ].map((part) => (
                  <button
                    key={part}
                    onClick={() => openRequest("Запчасти", part)}
                  >
                    {part}
                    <Plus size={18} />
                  </button>
                ))}
              </div>
              <form
                className="parts-search"
                onSubmit={(e) => {
                  e.preventDefault();
                  const value = new FormData(e.currentTarget).get("part");
                  openRequest(
                    "Запчасти",
                    value.trim()
                      ? `Подбор запчасти: ${value.trim()}`
                      : "Подбор запчасти по модели компрессора",
                  );
                }}
              >
                <label className="part-label" htmlFor="part-query">
                  Модель компрессора или артикул запчасти
                </label>
                <div className="search-field">
                  <MagnifyingGlass />
                  <input
                    id="part-query"
                    name="part"
                    aria-label="Модель компрессора или артикул запчасти"
                    placeholder="Модель компрессора или артикул запчасти"
                    maxLength={200}
                  />
                </div>
                <button className="button primary full">
                  Запросить подбор запчасти
                </button>
              </form>
              <button
                className="upload-prompt"
                onClick={() =>
                  openRequest(
                    "Запчасти",
                    "Подбор запчасти по фотографии шильдика. Прикрепите фото заводской таблички к запросу.",
                  )
                }
              >
                <Paperclip size={30} />
                <span>
                  <strong>Подобрать по фото шильдика</strong>
                  <small>
                    Если не знаете артикул, прикрепите фото заводской таблички
                  </small>
                </span>
              </button>
              <p className="fine-print align-right">
                Минимальный счёт: 5 000 ₽ с НДС
              </p>
            </div>
          </div>
        </section>
        <section className="section container brands-section" id="brands">
          <SectionHead title="Dalgakiran, Ultratech, BERG" />
          <div className="official-brands">
            <p>Официальный представитель и поставщик — по данным ZICOM</p>
            <div>
              {[
                ["dalgakiran", "Dalgakiran"],
                ["ultratech", "Ultratech"],
                ["berg", "BERG"],
              ].map(([img, alt]) => (
                <a
                  key={img}
                  href={site + "/catalog/"}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Оборудование ${alt}`}
                >
                  <Picture
                    name={`brand-${img}`}
                    alt={alt}
                    width="260"
                    height="90"
                  />
                </a>
              ))}
            </div>
          </div>
          <div className="other-brands">
            <span>Также в каталоге:</span>
            {[
              ["compair", "CompAir"],
              ["mark", "MARK"],
              ["ekomak", "Ekomak"],
            ].map(([img, alt]) => (
              <Picture
                key={img}
                name={`brand-${img}`}
                alt={alt}
                width="150"
                height="50"
              />
            ))}
          </div>
        </section>
        <section className="section surface" id="solutions">
          <div className="container">
            <SectionHead
              title={
                <>
                  Решаем конкретные задачи
                  <br className="desktop-break" /> производства
                </>
              }
            />
            <div className="grid three tasks-grid">
              {tasks.map(([title, text, cta, type], i) => {
                const Icon = taskIcons[i];
                return (
                  <article key={title} className="task-card">
                    <Icon size={28} />
                    <h3>{title}</h3>
                    <p>{text}</p>
                    <button
                      className="text-link"
                      onClick={() => openRequest(type, title)}
                    >
                      {cta}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        <section className="section surface" id="about">
          <div className="container company-grid">
            <div>
              <h2>
                ZICOM. Оборудование и сервис
                <br />с 2010 года.
              </h2>
              <p>
                ZICOM — ООО «Запчасти и компрессоры». Работаем с 2010 года:
                подбираем и поставляем оборудование, выполняем монтаж,
                обслуживание и ремонт.
              </p>
              <p>
                Работаем с конечными заказчиками — юридическими лицами.
                Консультация по подбору бесплатна.
              </p>
              <a className="text-link" href="#projects">
                Посмотреть выполненные работы
              </a>
            </div>
            <div className="company-details">
              <h3>Мастерская и склад в Москве</h3>
              <p>Дорожная ул., 60, стр. 22</p>
              <a
                className="text-link"
                href="https://yandex.ru/maps/?text=Москва%2C%20Дорожная%20улица%2C%2060%20строение%2022"
                target="_blank"
                rel="noreferrer"
              >
                Мастерская на карте
              </a>
              <details>
                <summary>Данные для проверки компании</summary>
                <dl>
                  <div>
                    <dt>Юридическое лицо</dt>
                    <dd>ООО «Запчасти и компрессоры»</dd>
                  </div>
                  <div>
                    <dt>ИНН / ОГРН</dt>
                    <dd>7729650120 / 1107746113760</dd>
                  </div>
                  <div>
                    <dt>Регистрация</dt>
                    <dd>24 февраля 2010 года</dd>
                  </div>
                  <div>
                    <dt>Юридический адрес</dt>
                    <dd>
                      Москва, Мичуринский пр-т, Олимпийская деревня, 12/15
                    </dd>
                  </div>
                </dl>
                <a
                  className="text-link"
                  href={site}
                  target="_blank"
                  rel="noreferrer"
                >
                  Сведения на сайте ZICOM
                </a>
              </details>
            </div>
          </div>
        </section>
        <section className="section container" id="projects">
          <SectionHead
            title={
              <>
                От поставки оборудования
                <br className="desktop-break" /> до сложного ремонта
              </>
            }
          >
            <a
              className="text-link"
              href={site + "/nasha-rabota/"}
              target="_blank"
              rel="noreferrer"
            >
              Все работы
            </a>
          </SectionHead>
          <div className="grid three">
            {cases.map((project) => (
              <article className="project-card" key={project.title}>
                <a href={site + project.path} target="_blank" rel="noreferrer">
                  <Picture
                    name={project.image}
                    alt={project.title}
                    width="430"
                    height="340"
                  />
                </a>
                <div className="project-body">
                  <p className="project-tag">{project.tag}</p>
                  <h3>{project.title}</h3>
                  <p>{project.text}</p>
                  <div className="project-fact">
                    <strong>{project.fact}</strong>
                    {project.date && <span>{project.date}</span>}
                  </div>
                  <a
                    className="text-link"
                    href={site + project.path}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Посмотреть работу
                  </a>
                </div>
              </article>
            ))}
          </div>
          <p className="fine-print under-grid">
            Состав и сроки новых работ согласуем после уточнения задачи.
          </p>
        </section>
        <section className="section surface" id="terms">
          <div className="container">
            <SectionHead title="Доставка, оплата и гарантии" />
            <div className="grid three terms-grid">
              {[
                [
                  Truck,
                  "Доставка",
                  "По России транспортными компаниями. Самовывоз со склада в Москве. До терминала «Деловых Линий» в Москве доставляем бесплатно.",
                ],
                [
                  Factory,
                  "Оплата",
                  "Безналичный расчёт по счёту на юридическое лицо. Минимальный счёт: 5 000 ₽ с НДС. Рассрочка, постоплата и лизинг для постоянных заказчиков — по согласованию.",
                ],
                [
                  ShieldCheck,
                  "Гарантии",
                  "На оборудование, запчасти и выполненные работы. Срок и условия уточняются для конкретного товара и услуги.",
                ],
              ].map(([Icon, title, text]) => (
                <article key={title}>
                  <Icon size={30} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <details className="delivery-details">
              <summary>Самовывоз и отправка запчастей</summary>
              <p>
                Склад: Москва, Дорожная ул., 60, стр. 22. Для самовывоза нужны
                паспорт и доверенность. Номер легкового автомобиля сообщите за
                час до приезда. Заезд — с улицы Мосстройпуть.
              </p>
              <p>
                Запчасти до 10 кг можно отправить СДЭК по заявке покупателя.
                Маршрут и стоимость перевозки по России уточняйте отдельно.
              </p>
            </details>
            <div className="procurement">
              <div>
                <h3>Готовите закупку к согласованию?</h3>
                <p>
                  Передайте модель или ТЗ, количество, город и желаемую дату
                  поставки. В запросе попросите указать цену с НДС,
                  комплектацию, срок, доставку и гарантию.
                </p>
              </div>
              <button
                className="button primary"
                onClick={() =>
                  openRequest(
                    "Коммерческое предложение",
                    "КП для согласования закупки: прошу указать цену с НДС, комплектацию, срок поставки, доставку и условия гарантии.",
                  )
                }
              >
                Запросить КП для закупки
              </button>
            </div>
            <a
              className="text-link under-grid"
              href={site + "/dostavka-i-oplata/"}
              target="_blank"
              rel="noreferrer"
            >
              Подробные условия доставки и оплаты
            </a>
          </div>
        </section>
        <section className="section container" id="articles">
          <SectionHead title="Полезная информация о компрессорном оборудовании" />
          <div className="grid three">
            {articles.map(([title, text, img, path]) => (
              <a
                key={title}
                className={`article-card ${img === "tidy50" ? "product-article" : ""}`}
                href={site + path}
                target="_blank"
                rel="noreferrer"
              >
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className="text-link">Читать статью</span>
                </div>
              </a>
            ))}
          </div>
        </section>
        <section className="section container faq-section" id="faq">
          <SectionHead title="Отвечаем на ваши вопросы" />
          <div className="faq-grid">
            {[faq.slice(0, 5), faq.slice(5)].map((column, i) => (
              <div className="faq-column" key={i}>
                {column.map(([question, answer]) => (
                  <details key={question}>
                    <summary>
                      {question}
                      <Plus size={21} />
                    </summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </section>
        <section className="contact-section" id="contacts">
          <div className="container contact-grid">
            <div className="contact-copy">
              <h2>Обсудим задачу вашего производства</h2>
              <p>
                Поможем подобрать оборудование, найти запчасти или организовать
                техническое обслуживание.
              </p>
              <div className="contact-links">
                <a href="tel:+74956619701">
                  <Phone size={28} />
                  +7 (495) 661-97-01
                </a>
                <a href="mailto:info@zicom.ru">
                  <EnvelopeSimple size={28} />
                  info@zicom.ru
                </a>
              </div>
              <p className="response-time">
                На письма отвечаем в течение
                <br />
                40 минут в рабочее время.
              </p>
              <p className="work-hours">
                Пн-чт 9:00-17:00 · Пт 9:00-16:00 (Москва)
              </p>
              <ol className="request-steps">
                <li>Вы отправляете письмо с задачей.</li>
                <li>Специалист уточняет параметры и возможное решение.</li>
                <li>Согласуем состав, стоимость и сроки до заказа.</li>
              </ol>
            </div>
            <RequestForm
              draft={draft}
              setDraft={setDraft}
              file={file}
              setFile={setFile}
              context={context}
            />
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <a className="brand" href="#" aria-label="ZICOM, на главную">
              <img
                src="./images/logo.png"
                alt="ZICOM"
                width="200"
                height="74"
                loading="lazy"
              />
            </a>
            <p>
              Компрессорное оборудование,
              <br />
              запчасти и сервис
            </p>
            <a className="footer-phone" href="tel:+74956619701">
              <Phone size={20} />
              +7 (495) 661-97-01
            </a>
            <a className="footer-email" href="mailto:info@zicom.ru">
              <EnvelopeSimple size={20} />
              info@zicom.ru
            </a>
          </div>
          <div>
            <h3>Каталог и услуги</h3>
            <a
              href={site + categories[0].path}
              target="_blank"
              rel="noreferrer"
            >
              Винтовые компрессоры
            </a>
            <a
              href={site + categories[2].path}
              target="_blank"
              rel="noreferrer"
            >
              Поршневые компрессоры
            </a>
            <a
              href={site + categories[5].path}
              target="_blank"
              rel="noreferrer"
            >
              Подготовка воздуха
            </a>
            <a href="#parts">Запчасти</a>
            <a href="#service">Техническое обслуживание</a>
            <a href="#service">Ремонт и монтаж</a>
          </div>
          <div>
            <h3>Компания</h3>
            <div className="footer-company-links">
              <a href="#about">О компании</a>
              <a href="#projects">Выполненные работы</a>
              <a href="#terms">Доставка и оплата</a>
              <a href={site} target="_blank" rel="noreferrer">
                Действующий сайт
              </a>
            </div>
            <address>
              <p>
                <strong>Офис:</strong> Москва, Дорожная ул., 60Б, офис 317
              </p>
              <p>
                <strong>Мастерская:</strong> Москва, Дорожная ул., 60, стр. 22
              </p>
              <a
                className="text-link"
                href="https://yandex.ru/maps/?text=Москва%2C%20Дорожная%20улица%2C%2060Б"
                target="_blank"
                rel="noreferrer"
              >
                <MapPin size={16} />
                Показать офис на карте
              </a>
            </address>
          </div>
        </div>
        <div className="container footer-bottom" id="requisites">
          <span>© 2026 ООО «Запчасти и компрессоры»</span>
          <span>ИНН 7729650120 · ОГРН 1107746113760</span>
          <span>Демонстрационная версия</span>
        </div>
      </footer>
      <dialog
        ref={requestDialog}
        className="modal request-modal"
        aria-labelledby="request-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="request-modal-title">
              {draft.type === "Сервис и ремонт"
                ? "Обратиться в сервис"
                : draft.type === "Запчасти"
                  ? "Подобрать запчасть"
                  : draft.type === "Коммерческое предложение"
                    ? "Запросить предложение"
                    : "Обсудим вашу задачу"}
            </h2>
          </div>
          <button
            className="icon-button"
            aria-label="Закрыть форму"
            onClick={() => requestDialog.current.close()}
          >
            <X size={25} />
          </button>
        </div>
        <RequestForm
          draft={draft}
          setDraft={setDraft}
          file={file}
          setFile={setFile}
          context={context}
          compact
        />
      </dialog>
      <dialog
        ref={searchDialog}
        className="modal search-modal"
        aria-labelledby="search-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="search-modal-title">Найдём нужную модель</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Закрыть поиск"
            onClick={() => searchDialog.current.close()}
          >
            <X size={25} />
          </button>
        </div>
        <label className="search-field large-search">
          <MagnifyingGlass />
          <input
            ref={searchInputRef}
            autoFocus
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setQuery(e.target.value);
            }}
            placeholder="Название модели или артикул"
            aria-label="Название модели или артикул"
          />
        </label>
        <div className="search-results" aria-live="polite">
          {foundProducts.length > 0 && (
            <p className="search-caption">Модели в подборке</p>
          )}
          {foundProducts.map((product) => (
            <button
              className="search-result"
              key={product.model}
              onClick={() => {
                searchDialog.current.close();
                openRequest(
                  "Коммерческое предложение",
                  `Dalgakiran ${product.model}`,
                );
              }}
            >
              <Picture name={product.image} alt="" width="80" height="70" />
              <span>
                <strong>Dalgakiran {product.model}</strong>
                <small>
                  {fmt(product.flow)} м³/мин · {fmt(product.pressure)} бар ·{" "}
                  {product.power} кВт
                </small>
              </span>
              <span className="search-price">Узнать цену</span>
            </button>
          ))}
          {foundCategories.map((category) => (
            <a
              className="search-category"
              href={category.anchor || site + category.path}
              key={category.title}
              {...(!category.anchor
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
              onClick={() => searchDialog.current.close()}
            >
              {category.title}
            </a>
          ))}
          {!foundProducts.length && !foundCategories.length && (
            <div className="empty-search">
              <MagnifyingGlass size={34} />
              <h3>Точного совпадения пока нет</h3>
              <p>
                На этой странице представлена часть ассортимента. Передайте
                модель или артикул специалисту, и мы поможем с поиском.
              </p>
              <button
                className="button primary"
                onClick={() => {
                  searchDialog.current.close();
                  openRequest("Консультация", `Поиск: ${searchQuery}`);
                }}
              >
                Отправить запрос специалисту
              </button>
              <a
                className="text-link"
                href={site + "/catalog/"}
                target="_blank"
                rel="noreferrer"
              >
                Открыть полный каталог ZICOM
              </a>
            </div>
          )}
        </div>
        <p className="fine-print">
          Для запчастей укажите артикул в запросе специалисту. Цены и наличие
          уточняются.
        </p>
      </dialog>
    </IconContext.Provider>
  );
}

if (typeof document !== "undefined") {
  const root = document.getElementById("root");
  root.hasChildNodes()
    ? hydrateRoot(root, <App />)
    : createRoot(root).render(<App />);
}
