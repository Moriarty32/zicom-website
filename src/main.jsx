import React, { useEffect, useId, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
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
  Check,
  GearSix,
  Wrench,
  Truck,
  ShieldCheck,
  Factory,
  Lightning,
  Drop,
  ArrowsClockwise,
  MapPin,
  Copy,
  DownloadSimple,
  WarningCircle,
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
import CatalogMenu from "./CatalogMenu";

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
const requestTypes = [
  "Оборудование",
  "Коммерческое предложение",
  "Запчасти",
  "Сервис и ремонт",
  "Монтаж",
  "Консультация",
];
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
function ProductCard({ product, onRequest }) {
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
        <span className="image-label">Под заказ</span>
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
              `Dalgakiran ${product.model}. Производительность ${fmt(product.flow)} м³/мин, давление ${fmt(product.pressure)} бар, мощность ${product.power} кВт.`,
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
          Характеристики
        </a>
      </div>
    </article>
  );
}

function RequestForm({
  draft,
  setDraft,
  file,
  setFile,
  context = "",
  compact = false,
}) {
  const errorId = useId();
  const [error, setError] = useState("");
  const [prepared, setPrepared] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const contactRef = useRef(null);
  useEffect(() => {
    setPrepared(false);
    setCopied(false);
    setError("");
  }, [context, draft.type]);
  const update = (event) => {
    setDraft((prev) => ({ ...prev, [event.target.name]: event.target.value }));
    setPrepared(false);
    setError("");
  };
  const body = () =>
    `Запрос в ZICOM\n\nНаправление: ${draft.type}\nИмя: ${draft.name || "Не указано"}\nКомпания: ${draft.company || "Не указана"}\nКонтакт: ${draft.contact}\n${context ? `\nОборудование / задача: ${context}\n` : ""}\nКомментарий: ${draft.comment || "Без комментария"}${file ? `\n\nПриложение: ${file.name}` : ""}`;
  const chooseFile = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (selected.size > 10 * 1024 * 1024) {
      setError("Размер файла должен быть не больше 10 МБ.");
      event.target.value = "";
      return;
    }
    const extension = selected.name.split(".").pop().toLowerCase();
    if (
      ![
        "pdf",
        "doc",
        "docx",
        "xls",
        "xlsx",
        "txt",
        "csv",
        "jpg",
        "jpeg",
        "png",
        "webp",
        "heic",
      ].includes(extension)
    ) {
      setError(
        "Прикрепите документ, таблицу или фотографию: PDF, DOCX, XLSX, TXT, CSV, JPG, PNG, WebP или HEIC.",
      );
      event.target.value = "";
      return;
    }
    setFile(selected);
    setError("");
    setPrepared(false);
  };
  const prepare = async (event) => {
    event.preventDefault();
    const contact = draft.contact.trim();
    if (!(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ||
      (/^[+\d\s()-]+$/.test(contact) &&
        contact.replace(/\D/g, "").length >= 10 &&
        contact.replace(/\D/g, "").length <= 15)
    )) {
      setError("Укажите корректный email или телефон с кодом города.");
      contactRef.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (file) {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const boundary = `zicom-${crypto.randomUUID()}`;
        const utf8base64 = (text) => {
          const bytes = new TextEncoder().encode(text);
          let binary = "";
          bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
          return btoa(binary);
        };
        const wrap = (text) => text.match(/.{1,76}/g).join("\r\n");
        const safeName = file.name.replace(/[\r\n"\\]/g, "_");
        const subject = `=?UTF-8?B?${utf8base64(`Запрос ZICOM: ${draft.type}`)}?=`;
        const eml = [
          "To: info@zicom.ru",
          `Subject: ${subject}`,
          "X-Unsent: 1",
          "MIME-Version: 1.0",
          `Content-Type: multipart/mixed; boundary="${boundary}"`,
          "",
          `--${boundary}`,
          "Content-Type: text/plain; charset=UTF-8",
          "Content-Transfer-Encoding: base64",
          "",
          wrap(utf8base64(body())),
          `--${boundary}`,
          `Content-Type: ${file.type || "application/octet-stream"}`,
          "Content-Transfer-Encoding: base64",
          `Content-Disposition: attachment; filename="attachment.${safeName.split(".").pop()}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
          "",
          wrap(data),
          `--${boundary}--`,
          "",
        ].join("\r\n");
        const url = URL.createObjectURL(
          new Blob([eml], { type: "message/rfc822" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = "zicom-request.eml";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      } else
        window.location.href = `mailto:info@zicom.ru?subject=${encodeURIComponent(`Запрос ZICOM: ${draft.type}`)}&body=${encodeURIComponent(body())}`;
      setPrepared(true);
    } catch {
      setError(
        "Не удалось подготовить файл. Вы можете скопировать запрос и отправить его на info@zicom.ru.",
      );
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body());
      setCopied(true);
    } catch {
      setError(
        "Копирование недоступно. Отправьте запрос на info@zicom.ru через вашу почтовую программу.",
      );
    }
  };
  return (
    <form
      className={`request-form ${compact ? "compact" : ""}`}
      onSubmit={prepare}
    >
      {context && (
        <div className="request-context">
          <GearSix size={20} />
          <span>{context}</span>
        </div>
      )}
      <div className="form-two">
        <label>
          Ваше имя
          <input
            autoComplete="name"
            name="name"
            value={draft.name}
            onChange={update}
            placeholder="Как к вам обращаться"
            maxLength={100}
          />
        </label>
        <label>
          Компания
          <input
            autoComplete="organization"
            name="company"
            value={draft.company}
            onChange={update}
            placeholder="Название организации"
            maxLength={150}
          />
        </label>
      </div>
      <label>
        Телефон или email <span className="required">*</span>
        <input
          ref={contactRef}
          autoComplete="email"
          name="contact"
          value={draft.contact}
          onChange={update}
          placeholder="+7 (___) ___-__-__ или name@company.ru"
          required
          maxLength={150}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
      </label>
      <label>
        Тип запроса
        <span className="select-wrap">
          <select name="type" value={draft.type} onChange={update}>
            {requestTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          <CaretDown size={17} />
        </span>
      </label>
      <label>
        Расскажите о задаче
        <textarea
          name="comment"
          value={draft.comment}
          onChange={update}
          placeholder="Модель, необходимые параметры или описание неисправности"
          rows="3"
          maxLength={4000}
        />
      </label>
      <input
        ref={fileRef}
        type="file"
        className="sr-only"
        tabIndex={-1}
        aria-label="Приложение к запросу"
        onChange={chooseFile}
        accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.webp,.heic"
      />
      <div className="attachment-row">
        <button
          type="button"
          className="attachment"
          onClick={() => fileRef.current?.click()}
        >
          <Paperclip size={22} />
          <span>
            {file ? file.name : "Прикрепить ТЗ, спецификацию или фото шильдика"}
            <small>
              {file
                ? `${(file.size / 1024).toFixed(0)} КБ · файл будет включён в письмо`
                : "Документ или фотография, до 10 МБ"}
            </small>
          </span>
        </button>
        {file && (
          <button
            className="icon-button"
            type="button"
            aria-label="Удалить приложение"
            onClick={() => {
              setFile(null);
              if (fileRef.current) fileRef.current.value = "";
            }}
          >
            <X size={20} />
          </button>
        )}
      </div>
      {error && (
        <p className="form-error" id={errorId} role="alert">
          <WarningCircle size={20} />
          {error}
        </p>
      )}
      <button className="button primary full" type="submit" disabled={busy}>
        {file ? <DownloadSimple size={20} /> : <EnvelopeSimple size={20} />}{" "}
        {busy
          ? "Готовим письмо…"
          : file
            ? "Скачать письмо с приложением"
            : "Подготовить письмо"}
      </button>
      <p className="form-note">
        {file
          ? "Откройте скачанное письмо .eml в почтовой программе и отправьте его. Файл уже будет вложен."
          : "Откроется ваша почтовая программа с заполненным запросом. Проверьте письмо и нажмите «Отправить»."}{" "}
        Данные формы остаются на вашем устройстве до отправки.
      </p>
      {prepared && (
        <div className="form-success" role="status">
          <Check size={22} />
          <div>
            <strong>Письмо подготовлено</strong>
            <p>
              {file
                ? "Откройте zicom-request.eml и отправьте письмо на info@zicom.ru."
                : "Завершите отправку в вашей почтовой программе."}
            </p>
            <button className="text-link" onClick={copy} type="button">
              <Copy size={16} />
              {copied ? "Запрос скопирован" : "Скопировать текст запроса"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

function App() {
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
    dialogs.forEach((dialog) => {
      dialog.addEventListener("click", closeOnBackdrop);
      dialog.addEventListener("close", restoreFocus);
    });
    return () =>
      dialogs.forEach((dialog) => {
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
    setTimeout(
      () =>
        resultsRef.current?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
          block: "start",
        }),
      50,
    );
  };
  const filterContext = `${filters.type}. ${filters.flow ? `Производительность от ${fmt(filters.flow)} м³/мин.` : "Производительность требуется уточнить."} ${filters.pressure ? `Давление ${fmt(filters.pressure)} бар.` : ""} ${filters.power ? `Мощность ${filters.power} кВт.` : ""}`;
  const normalizedQuery = searchQuery.trim().toLowerCase().replace(/\s|-/g, "");
  const foundProducts = normalizedQuery
    ? products.filter((p) =>
        `dalgakiranдалгакыран${p.model}${p.article || ""}`
          .toLowerCase()
          .replace(/\s|-/g, "")
          .includes(normalizedQuery),
      )
    : products;
  const foundCategories = normalizedQuery
    ? categories.filter((c) =>
        `${c.title} ${c.text}`
          .toLowerCase()
          .replace(/\s|-/g, "")
          .includes(normalizedQuery),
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
        <section className="hero">
          <div className="hero-image">
            <Picture
              name="hero"
              alt="Винтовой компрессор с ресивером и осушителем в промышленном помещении"
              eager
              width="900"
              height="830"
            />
          </div>
          <div className="container hero-container">
            <div className="hero-content">
              <h1>
                Компрессорное оборудование
                <br />
                для вашего производства
              </h1>
              <p className="hero-description">
                Подбираем и поставляем компрессоры, системы подготовки сжатого
                воздуха и оригинальные запчасти. Выполняем монтаж, обслуживание
                и ремонт.
              </p>
              <div className="hero-actions">
                <a className="button primary" href="#selection">
                  Подобрать оборудование
                </a>
                <button
                  className="button secondary"
                  onClick={() => openRequest("Коммерческое предложение")}
                >
                  Запросить КП
                </button>
              </div>
              <a className="text-link service-link" href="#service">
                <Wrench size={19} /> Нужен ремонт или обслуживание?
              </a>
            </div>
          </div>
        </section>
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
        <section className="section container" id="directions">
          <SectionHead
            title={
              <>
                Всё необходимое для работы
                <br className="desktop-break" /> компрессорного оборудования
              </>
            }
          />
          <div className="grid three direction-grid">
            {[
              [
                "direction-equipment",
                "Компрессорное оборудование",
                "Компрессоры, осушители, ресиверы и подготовка воздуха.",
                "Перейти в каталог",
                "#catalog",
              ],
              [
                "direction-parts",
                "Запчасти и расходные материалы",
                "Фильтры, масла, сепараторы, винтовые блоки и ремкомплекты.",
                "Найти запчасти",
                "#parts",
              ],
              [
                "direction-service",
                "Монтаж, ремонт и обслуживание",
                "Диагностика, плановое ТО, монтаж и ремонт оборудования.",
                "Посмотреть услуги",
                "#service",
              ],
            ].map(([img, title, text, link, url]) => (
              <a href={url} className="direction-card" key={title}>
                <Picture name={img} alt={title} width="400" height="370" />
                <div className="direction-body">
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className="text-link">{link}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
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
                Укажите известные параметры. Если данных пока нет, поможем
                разобраться.
              </p>
              <div className="selection-assurance">
                <ShieldCheck size={28} />
                <span>
                  Сначала подходящие модели.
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
                        setResults(null);
                      }}
                      placeholder={placeholder}
                    />
                    <label className="unknown-checkbox">
                      <input
                        type="checkbox"
                        checked={!filters[key]}
                        onChange={(e) => {
                          setFilters({
                            ...filters,
                            [key]: e.target.checked
                              ? ""
                              : key === "flow"
                                ? "2.25"
                                : key === "pressure"
                                  ? "7.5"
                                  : "15",
                          });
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
            aria-live="polite"
          >
            <SectionHead
              title={
                results.length
                  ? "Модели под ваши параметры"
                  : "Нужен индивидуальный подбор"
              }
              text={
                results.length
                  ? "Эти исполнения соответствуют указанным значениям. Комплектацию, режим нагрузки и качество воздуха проверим вместе с инженером."
                  : "В показанной на странице подборке нет точного совпадения. Это не весь ассортимент ZICOM. Передайте параметры инженеру, и мы рассмотрим другие исполнения."
              }
            />
            {results.length > 0 && (
              <div className="grid three">
                {results.map((product) => (
                  <ProductCard
                    key={product.model}
                    product={product}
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
            Изображения моделей взяты из каталога ZICOM.
          </p>
        </section>
        <section className="section surface" id="service">
          <div className="container">
            <SectionHead
              title="Обеспечиваем работоспособность компрессорного оборудования"
              text="От монтажа и планового обслуживания до диагностики и ремонта."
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
                  Специалист поможет определить дальнейшие действия.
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
                  Вызвать специалиста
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
                <label className="search-field">
                  <MagnifyingGlass />
                  <input
                    name="part"
                    aria-label="Модель компрессора или артикул запчасти"
                    placeholder="Модель компрессора или артикул запчасти"
                    maxLength={200}
                  />
                </label>
                <button className="button primary full">Найти запчасть</button>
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
                  <strong>Отправить фотографию шильдика</strong>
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
          <SectionHead title="Работаем с ведущими производителями оборудования" />
          <div className="official-brands">
            <p>Официальное представительство</p>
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
        <section className="section container" id="advantages">
          <SectionHead title="Надёжный поставщик и сервисный партнёр вашего производства" />
          <div className="advantage-feature">
            <figure>
              <Picture
                name="case-install"
                alt="Смонтированная система CompAir и MARK на объекте во Фрязино"
                width="850"
                height="590"
              />
              <figcaption>
                Монтаж оборудования CompAir и MARK, Фрязино
              </figcaption>
            </figure>
            <div className="experience-panel">
              <strong>
                16+ <span>лет</span>
              </strong>
              <p>
                Поставки, ремонт
                <br />и обслуживание
              </p>
              <hr />
              <h3>Сервисная мастерская в Москве</h3>
              <p>Дорожная ул., 60, стр. 22</p>
              <a className="text-link" href="#contacts">
                Контакты и расположение
              </a>
            </div>
          </div>
          <div className="grid three proof-grid">
            <div>
              <h3>Бесплатная консультация</h3>
              <p>Помогаем выбрать оборудование и комплектующие.</p>
            </div>
            <div>
              <h3>1-2 рабочих дня</h3>
              <p>Заявленный срок выезда. Условия согласуем по запросу.</p>
            </div>
            <div>
              <h3>Гарантия</h3>
              <p>
                На оборудование, запчасти и выполненные работы по согласованным
                условиям.
              </p>
            </div>
          </div>
          <div className="grid two proof-grid secondary-proof">
            <div>
              <Truck size={26} />
              <div>
                <h3>До терминала бесплатно</h3>
                <p>
                  Доставка до «Деловых Линий» в Москве. Перевозка по России
                  согласуется отдельно.
                </p>
              </div>
            </div>
            <div>
              <ShieldCheck size={26} />
              <div>
                <h3>Условия для постоянных клиентов</h3>
                <p>Рассрочка, постоплата и лизинг по согласованию.</p>
              </div>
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
        <section className="section surface" id="about">
          <div className="container about-grid">
            <div>
              <h2>
                Разбираемся в оборудовании, которое поставляем и обслуживаем
              </h2>
              <p>
                ZICOM поставляет компрессорное оборудование, запасные части и
                расходные материалы. Помогаем с выбором, выполняем монтаж,
                обслуживание и ремонт.
              </p>
              <p>
                Сервисная мастерская в Москве позволяет работать с оборудованием
                и его узлами на всех этапах эксплуатации.
              </p>
              <div className="about-links">
                <a
                  className="text-link"
                  href={site}
                  target="_blank"
                  rel="noreferrer"
                >
                  Подробнее о компании
                </a>
                <a className="text-link" href="#requisites">
                  Реквизиты компании
                </a>
              </div>
            </div>
            <Picture
              name="case-b40"
              alt="Восстановленный винтовой блок в мастерской ZICOM"
              width="540"
              height="560"
            />
          </div>
        </section>
        <section className="section container" id="process">
          <SectionHead
            title={
              <>
                От вашего запроса
                <br className="desktop-break" /> до поставки оборудования
              </>
            }
          />
          <div className="grid two process-grid">
            {[
              [
                "Получаем запрос",
                "Уточняем задачу, технические параметры и требования.",
              ],
              [
                "Подбираем решение",
                "Предлагаем оборудование или необходимые сервисные работы.",
              ],
              [
                "Согласовываем условия",
                "Уточняем стоимость, сроки и условия сотрудничества.",
              ],
              [
                "Выполняем обязательства",
                "Поставляем оборудование или выполняем согласованные работы.",
              ],
            ].map(([title, text], i) => (
              <div className="process-card" key={title}>
                <span className="step-number">0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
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
                  "Безналичный расчёт по счёту на юридическое лицо. Минимальный счёт: 5 000 ₽ с НДС. Для постоянных клиентов есть специальные условия.",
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
                <Picture name={img} alt={title} width="430" height="270" />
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
              <Picture
                name="direction-equipment"
                alt="Компрессорная станция в промышленном помещении"
                className="contact-photo"
                width="900"
                height="600"
              />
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
              <p className="work-hours">Пн-чт 9:00-17:00 · Пт 9:00-16:00</p>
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
            <a href="#catalog">Винтовые компрессоры</a>
            <a href="#catalog">Поршневые компрессоры</a>
            <a href="#catalog">Подготовка воздуха</a>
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
            onChange={(e) => setSearchQuery(e.target.value)}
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
              <Plus size={20} />
            </button>
          ))}
          {foundCategories.map((category) => (
            <a
              className="search-category"
              href={category.anchor || site + category.path}
              key={category.title}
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

createRoot(document.getElementById("root")).render(<App />);
