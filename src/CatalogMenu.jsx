import React, { useEffect, useRef, useState } from "react";
import { CaretDown, ArrowRight } from "@phosphor-icons/react";
import { categories, site } from "./data";

const groups = [
  { title: "Компрессоры", items: categories.slice(0, 5) },
  { title: "Подготовка воздуха и запчасти", items: categories.slice(5) },
];

export default function CatalogMenu({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(categories[0]);
  const [mobile, setMobile] = useState(
    () => window.matchMedia("(max-width: 900px)").matches,
  );
  const [expandedGroup, setExpandedGroup] = useState(0);
  const root = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const change = () => {
      setMobile(media.matches);
      setOpen(false);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    const outside = (e) => {
      if (!root.current?.contains(e.target)) setOpen(false);
    };
    const escape = (e) => {
      if (e.key === "Escape" && open) {
        e.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const navigate = () => {
    setOpen(false);
    onNavigate();
  };

  return (
    <div
      className="catalog-navigation"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        className="catalog-trigger"
        aria-expanded={open}
        aria-controls="catalog-panel"
        onClick={() => setOpen(!open)}
      >
        Каталог <CaretDown size={14} />
      </button>
      {open && (
        <div className="mega-menu" id="catalog-panel">
          <div className="mega-inner">
            {groups.map((group, index) => (
              <div className="mega-group" key={group.title}>
                {mobile ? (
                  <button
                    className="mega-group-trigger"
                    aria-expanded={expandedGroup === index}
                    aria-controls={`catalog-group-${index}`}
                    onClick={() =>
                      setExpandedGroup(expandedGroup === index ? null : index)
                    }
                  >
                    {group.title}
                    <CaretDown size={15} />
                  </button>
                ) : (
                  <h3>{group.title}</h3>
                )}
                <div
                  id={`catalog-group-${index}`}
                  hidden={mobile && expandedGroup !== index}
                >
                  {group.items.map((category) => (
                    <a
                      href={category.anchor || site + category.path}
                      key={category.title}
                      onMouseEnter={() => setActive(category)}
                      onFocus={() => setActive(category)}
                      onClick={navigate}
                      {...(!category.anchor
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      {category.title}
                    </a>
                  ))}
                </div>
                {index === 1 && (
                  <div className="mega-footer">
                    <a className="mega-all" href="#catalog" onClick={navigate}>
                      Все категории <ArrowRight size={18} />
                    </a>
                    <a
                      href={site + "/catalog/"}
                      target="_blank"
                      rel="noreferrer"
                      onClick={navigate}
                    >
                      Полный каталог ZICOM
                    </a>
                  </div>
                )}
              </div>
            ))}
            <a
              className="mega-visual"
              href={active.anchor || site + active.path}
              onClick={navigate}
              {...(!active.anchor
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
            >
              <img
                key={active.image}
                src={`./images/${active.image}-960.webp?v=2`}
                width="960"
                height="640"
                alt={active.title}
              />
              <span>
                {active.title}
                <ArrowRight size={20} />
              </span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
