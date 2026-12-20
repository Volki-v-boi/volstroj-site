import { useState, useEffect, useRef } from "react";
import styles from "./Reviews.module.css";

// Карточка отзыва: у всех карточек одинаковая высота, длинный текст
// обрезается (6 строк). По кнопке "Czytaj więcej" полный отзыв открывается
// в окне поверх страницы — макет не прыгает и не растягивается.
function ReviewCard({ rev }) {
  const [open, setOpen] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const textRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;

    // Кнопка нужна только если текст реально не поместился в 6 строк.
    const measure = () => setCanExpand(el.scrollHeight - el.clientHeight > 1);

    measure();
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [rev.text]);

  // Открытие окна: нативный <dialog> сам закрывается по Esc, держит фокус
  // внутри и возвращает его на кнопку после закрытия.
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // страница под окном не скроллится
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <div className={styles.card}>
      <div className={styles.stars}>{"★".repeat(rev.rating)}</div>
      <p ref={textRef} className={styles.text}>
        "{rev.text}"
      </p>
      <div className={styles.moreSlot}>
        {canExpand && (
          <button
            type="button"
            className={styles.moreBtn}
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
          >
            Czytaj więcej
          </button>
        )}
      </div>
      <h4>{rev.name}</h4>

      {open && (
        <dialog
          ref={dialogRef}
          className={styles.modal}
          aria-label={`Opinia: ${rev.name}`}
          onClose={() => setOpen(false)}
          onClick={(e) => {
            // клик по затемнённому фону (а не по самому окну) закрывает окно
            if (e.target === dialogRef.current) dialogRef.current.close();
          }}
        >
          <button
            type="button"
            className={styles.modalClose}
            onClick={() => dialogRef.current?.close()}
            aria-label="Zamknij"
          >
            ✕
          </button>
          <div className={styles.modalStars}>{"★".repeat(rev.rating)}</div>
          <p className={styles.modalText}>{rev.text}</p>
          <div className={styles.modalName}>{rev.name}</div>
        </dialog>
      )}
    </div>
  );
}

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [formData, setFormData] = useState({ name: "", text: "", rating: 5 });

  // 1. Загружаем одобренные отзывы из базы

  useEffect(() => {
    const fetchApprovedReviews = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/reviews`);
        const data = await res.json();
        // Защита: если бэкенд ещё "просыпается" (cold start) и отвечает
        // не массивом (ошибка, пустой объект и т.п.) — не обновляем состояние,
        // иначе reviews.map() ниже упадёт и весь сайт погаснет белым экраном.
        if (Array.isArray(data)) {
          setReviews(data);
        }
      } catch (err) {
        console.error("Błąd pobierania opinii:", err);
      }
    };
    fetchApprovedReviews();
  }, []);

  // 2. Функция отправки нового отзыва
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        alert("Dziękujemy! Twoja opinia została wysłana do moderacji.");
        setFormData({ name: "", text: "", rating: 5 });
      }
    } catch (error) {
      console.log(error.message);
      alert("Błąd wysyłania opinii.");
    }
  };

  return (
    <section id="reviews" className={styles.reviews}>
      <h2>Opinie naszych klientów</h2>

      {/* Список отзывов из базы.
          ВАЖНО: сюда НЕ добавляем фейковые/примерные отзывы — это фейковые
          testimonials, за это можно получить проблемы и с законом (запрет
          fake reviews в ЕС), и с Google (снятие карточки бизнеса).
          Реальное решение — как только появятся первые настоящие клиенты,
          попросить оставить отзыв (можно прямо здесь, форма ниже уже есть). */}
      <div className={styles.grid}>
        {reviews.length === 0 && (
          <p className={styles.emptyState}>
            Dopiero zaczynamy zbierać opinie — zostaw pierwszą i pomóż innym
            nam zaufać!
          </p>
        )}
        {reviews.map((rev) => (
          <ReviewCard key={rev._id} rev={rev} />
        ))}
      </div>

      {reviews.length > 0 && (
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "AggregateRating",
            itemReviewed: { "@type": "LocalBusiness", name: "Volstroj" },
            ratingValue: (
              reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            ).toFixed(1),
            reviewCount: reviews.length,
          })}
        </script>
      )}

      {/* ФОРМА ДОБАВЛЕНИЯ (которой не было) */}
      <div className={styles.addReview}>
        <h3>Zostaw swoją opinię</h3>
        <form onSubmit={handleSubmit} className={styles.reviewForm}>
          <input
            type="text"
            placeholder="Twoje Imię"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <select
            value={formData.rating}
            onChange={(e) =>
              setFormData({ ...formData, rating: Number(e.target.value) })
            }
          >
            <option value="5">5 Gwiazdek</option>
            <option value="4">4 Gwiazdki</option>
            <option value="3">3 Gwiazdki</option>
            <option value="2">2 Gwiazdki</option>
            <option value="1">1 Gwiazdka</option>
          </select>
          <textarea
            placeholder="Twoja opinia..."
            required
            value={formData.text}
            onChange={(e) => setFormData({ ...formData, text: e.target.value })}
          />
          <button type="submit">Wyślij opinię</button>
        </form>
      </div>
    </section>
  );
}
