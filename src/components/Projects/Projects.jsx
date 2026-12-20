import { useState, useEffect, useRef } from "react";
import "photoswipe/dist/photoswipe.css";
import { Gallery, Item } from "react-photoswipe-gallery";
import styles from "./Projects.module.css";

// SEO-фолбэк: этот текст виден в HTML СРАЗУ, до ответа бэкенда.
// Замени описания на реальные, когда занесёшь проекты через админку —
// как только API вернёт непустой массив, seed автоматически заменится.
const seedProjects = [
  {
    _id: "seed-1",
    title: "Remont łazienki pod klucz – Szczecin Pogodno",
    description:
      "Kompleksowy remont łazienki w mieszkaniu w Szczecinie: nowa hydraulika, układanie płytek gresowych, montaż baterii i oświetlenia. Realizacja od stanu deweloperskiego do gotowego wnętrza.",
    images: [],
  },
  {
    _id: "seed-2",
    title: "Wykończenie kuchni – mieszkanie deweloperskie Szczecin",
    description:
      "Wykończenie kuchni w nowym mieszkaniu: gładzie, malowanie, zabudowa G-K, montaż paneli podłogowych i listew przypodłogowych. Praca wykonana zgodnie ze sztuką budowlaną i w ustalonym terminie.",
    images: [],
  },
  {
    _id: "seed-3",
    title: "Remont mieszkania pod klucz – Szczecin Centrum",
    description:
      "Pełen remont mieszkania: przeróbki instalacji elektrycznej i wodno-kanalizacyjnej, gładzie, malowanie, układanie płytek oraz montaż podłóg. Efekt: gotowe do zamieszkania wnętrze bez ukrytych kosztów.",
    images: [],
  },
];

// Карточка проекта. Все карточки одного размера: блок фото фиксированной
// высоты (или заглушка, если фото нет), заголовок и описание обрезаются,
// а кнопка "Czytaj więcej" появляется только если что-то реально обрезано.
function ProjectCard({ project }) {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const titleRef = useRef(null);
  const textRef = useRef(null);
  const hasImages = project.images && project.images.length > 0;

  useEffect(() => {
    const els = [titleRef.current, textRef.current].filter(Boolean);
    if (els.length === 0) return;

    const measure = () => {
      if (expanded) return; // пока раскрыто — кнопка "Zwiń" остаётся
      setCanExpand(els.some((el) => el.scrollHeight - el.clientHeight > 1));
    };

    measure();
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [expanded, project.title, project.description]);

  const openGallery = () =>
    document.getElementById(`gallery-item-${project._id}-0`)?.click();

  return (
    <div className={styles.card}>
      {hasImages ? (
        <Gallery>
          <div className={styles.imageWrapper}>
            <div
              className={styles.coverContainer}
              role="button"
              tabIndex={0}
              aria-label={`Zobacz zdjęcia: ${project.title}`}
              onClick={openGallery}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openGallery();
                }
              }}
            >
              <img
                src={project.images[0]}
                alt={project.title}
                className={styles.image}
                loading="lazy"
              />
              <div className={styles.overlay}>
                📷 Zobacz zdjęcia ({project.images.length})
              </div>
            </div>

            <div style={{ display: "none" }}>
              {project.images.map((img, index) => (
                <Item
                  key={index}
                  original={img}
                  thumbnail={img}
                  width="1800"
                  height="1800"
                >
                  {({ ref, open }) => (
                    <img
                      id={`gallery-item-${project._id}-${index}`}
                      ref={ref}
                      onClick={open}
                      src={img}
                      alt={`${project.title} – zdjęcie ${index + 1}`}
                    />
                  )}
                </Item>
              ))}
            </div>
          </div>
        </Gallery>
      ) : (
        <div className={styles.imageWrapper}>
          <div className={styles.placeholder}>Zdjęcia wkrótce</div>
        </div>
      )}

      <div className={styles.content}>
        <h3
          ref={titleRef}
          className={expanded ? styles.titleExpanded : styles.cardTitle}
        >
          {project.title}
        </h3>
        <p
          ref={textRef}
          className={expanded ? styles.expanded : styles.collapsed}
        >
          {project.description}
        </p>
        <div className={styles.moreSlot}>
          {canExpand && (
            <button
              type="button"
              className={styles.readMore}
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              {expanded ? "Zwiń ▲" : "Czytaj więcej ▼"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState(seedProjects);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/projects`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProjects(data);
        }
      })
      .catch(() => {
        // API недоступен (например, "холодный старт" бэкенда) —
        // seed остаётся на экране, страница не пустеет.
      });
  }, []);

  return (
    <section id="projects" className={styles.projects}>
      <h2 className={styles.title}>Nasze Realizacje</h2>
      <div className={styles.grid}>
        {projects.map((project) => (
          <ProjectCard key={project._id} project={project} />
        ))}
      </div>
    </section>
  );
}
