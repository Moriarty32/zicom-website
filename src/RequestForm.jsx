import React, { useEffect, useId, useRef, useState } from "react";
import {
  GearSix,
  CaretDown,
  Paperclip,
  X,
  WarningCircle,
  DownloadSimple,
  EnvelopeSimple,
  Check,
  Copy,
} from "@phosphor-icons/react";
const types = [
  "Оборудование",
  "Коммерческое предложение",
  "Запчасти",
  "Сервис и ремонт",
  "Монтаж",
  "Консультация",
];
const hints = {
  Оборудование:
    "Укажите расход и давление воздуха, режим работы и город. Если параметры неизвестны — перечислите подключаемое оборудование.",
  "Коммерческое предложение":
    "Укажите модель или требования, количество, город поставки и желаемую дату. Для согласования закупки приложите спецификацию.",
  Запчасти:
    "Укажите марку, модель, артикул и количество. Если артикула нет, приложите фото шильдика и детали.",
  "Сервис и ремонт":
    "Укажите модель, город и адрес оборудования. Для ремонта — симптомы и код ошибки; для ТО — наработку и дату последнего обслуживания.",
  Монтаж:
    "Укажите оборудование, город, готовность помещения и желаемую дату запуска. План размещения можно приложить файлом.",
  Консультация:
    "Опишите производство, подключаемое оборудование и задачу. Неизвестные параметры можно оставить пустыми.",
};
const base64 = (text) => {
  let binary = "";
  new TextEncoder()
    .encode(text)
    .forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary);
};
const wrap = (text) => (text.match(/.{1,76}/g) || []).join("\r\n");
export default function RequestForm({
  draft,
  setDraft,
  file,
  setFile,
  context = "",
  compact = false,
}) {
  const errorId = useId();
  const hintId = useId();
  const [error, setError] = useState(null);
  const [prepared, setPrepared] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showText, setShowText] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const contactRef = useRef(null);
  const signature = JSON.stringify([
    draft,
    context,
    file && [file.name, file.size, file.lastModified],
  ]);
  const currentSignature = useRef(signature);
  currentSignature.current = signature;
  useEffect(() => {
    setPrepared(null);
    setCopied(false);
    setError(null);
  }, [signature]);
  const update = (event) =>
    setDraft((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  const body = () =>
    `Запрос в ZICOM\n\nНаправление: ${draft.type}\nИмя: ${draft.name || "Не указано"}\nКомпания: ${draft.company || "Не указана"}\nКонтакт: ${draft.contact}\n${context ? `\nОборудование / задача: ${context}\n` : ""}\nКомментарий: ${draft.comment || "Без комментария"}${file ? `\n\nПриложение: ${file.name}` : ""}`;
  const chooseFile = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    let message = "";
    if (!selected.size)
      message = "Файл пустой. Выберите документ или фотографию с содержимым.";
    else if (selected.size > 10 * 1024 * 1024)
      message = "Размер файла должен быть не больше 10 МБ.";
    else if (
      !/\.(pdf|docx?|xlsx?|txt|csv|jpe?g|png|webp|heic)$/i.test(selected.name)
    )
      message =
        "Допустимы PDF, DOC, DOCX, XLS, XLSX, TXT, CSV, JPG, PNG, WebP или HEIC.";
    if (message) {
      setError({
        field: "file",
        message: message + (file ? " Предыдущее приложение сохранено." : ""),
      });
      event.target.value = "";
      return;
    }
    setFile(selected);
    setError(null);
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
      setError({
        field: "contact",
        message: "Укажите корректный email или телефон с кодом города.",
      });
      contactRef.current?.focus();
      return;
    }
    const text = body();
    const subject = `Запрос ZICOM: ${draft.type}`;
    const mailto = `mailto:info@zicom.ru?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    const method =
      file ||
      event.nativeEvent.submitter?.value === "eml" ||
      mailto.length > 1800
        ? "eml"
        : "email";
    setBusy(true);
    setError(null);
    try {
      if (method === "eml") {
        const headers = [
          "To: info@zicom.ru",
          `Subject: =?UTF-8?B?${base64(subject)}?=`,
          "X-Unsent: 1",
          "MIME-Version: 1.0",
        ];
        let content;
        if (file) {
          const data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1] || "");
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
          const boundary = `zicom-${crypto.randomUUID()}`;
          const name = file.name.replace(/[\r\n"\\]/g, "_");
          content = [
            ...headers,
            `Content-Type: multipart/mixed; boundary="${boundary}"`,
            "",
            `--${boundary}`,
            "Content-Type: text/plain; charset=UTF-8",
            "Content-Transfer-Encoding: base64",
            "",
            wrap(base64(text)),
            `--${boundary}`,
            `Content-Type: ${file.type || "application/octet-stream"}`,
            "Content-Transfer-Encoding: base64",
            `Content-Disposition: attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
            "",
            wrap(data),
            `--${boundary}--`,
            "",
          ].join("\r\n");
        } else
          content = [
            ...headers,
            "Content-Type: text/plain; charset=UTF-8",
            "Content-Transfer-Encoding: base64",
            "",
            wrap(base64(text)),
            "",
          ].join("\r\n");
        const url = URL.createObjectURL(
          new Blob([content], { type: "message/rfc822" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = "zicom-request.eml";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      } else window.location.href = mailto;
      if (currentSignature.current === signature) setPrepared(method);
    } catch {
      setError({
        field: "general",
        message:
          "Не удалось подготовить письмо. Скопируйте текст ниже и отправьте его на info@zicom.ru.",
      });
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body());
      setCopied(true);
    } catch {
      setShowText(true);
      setError({
        field: "general",
        message:
          "Автоматическое копирование недоступно. Выделите текст запроса ниже и скопируйте вручную.",
      });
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
      <label>
        Телефон или email <span className="required">*</span>
        <input
          ref={contactRef}
          autoComplete="email"
          name="contact"
          value={draft.contact}
          onChange={update}
          placeholder="Телефон с кодом или name@company.ru"
          required
          maxLength={150}
          aria-invalid={error?.field === "contact"}
          aria-describedby={error?.field === "contact" ? errorId : undefined}
        />
      </label>
      <label>
        Тип запроса
        <span className="select-wrap">
          <select name="type" value={draft.type} onChange={update}>
            {types.map((type) => (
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
          placeholder="Известные параметры, модель или описание задачи"
          aria-describedby={hintId}
          rows="3"
          maxLength={4000}
        />
      </label>
      <p className="request-hint" id={hintId}>
        {hints[draft.type]}
      </p>
      <details className="optional-fields">
        <summary>
          Имя и компания <span>необязательно</span>
        </summary>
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
      </details>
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
          aria-invalid={error?.field === "file"}
          aria-describedby={error?.field === "file" ? errorId : undefined}
          onClick={() => fileRef.current?.click()}
        >
          <Paperclip size={22} />
          <span>
            {file ? file.name : "Прикрепить ТЗ или фото шильдика"}
            <small>
              {file
                ? `${Math.max(1, Math.round(file.size / 1024))} КБ · будет включён в письмо`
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
          {error.message}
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
          : "Откроется почтовая программа. Длинный запрос будет сохранён в .eml: откройте файл и отправьте письмо."}{" "}
        Данные остаются на вашем устройстве до отправки.
      </p>
      <div className="request-fallback">
        <button className="text-link" onClick={copy} type="button">
          <Copy size={16} />
          Скопировать текст
        </button>
        {!file && (
          <button
            className="text-link"
            type="submit"
            value="eml"
            disabled={busy}
          >
            Скачать .eml
          </button>
        )}
      </div>
      <p className="form-note">
        Почта в браузере? Скопируйте текст и отправьте на{" "}
        <a href="mailto:info@zicom.ru">info@zicom.ru</a>
        {file ? ", приложив файл вручную" : ""}.
      </p>
      {copied && (
        <p role="status" className="copy-status">
          Текст скопирован{file ? ". Приложите файл к письму вручную" : ""}.
        </p>
      )}
      {showText && (
        <label>
          Текст для ручного копирования
          <textarea
            readOnly
            value={body()}
            rows={6}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
      {prepared && (
        <div className="form-success" role="status">
          <Check size={22} />
          <div>
            <strong>Письмо подготовлено</strong>
            <p>
              {prepared === "eml"
                ? "Откройте zicom-request.eml и отправьте на info@zicom.ru."
                : "Завершите отправку в почтовой программе."}{" "}
              ZICOM ещё не получил запрос.
            </p>
          </div>
        </div>
      )}
    </form>
  );
}
