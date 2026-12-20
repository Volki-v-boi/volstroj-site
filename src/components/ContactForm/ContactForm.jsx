import { useState } from "react"; // Добавляем хук
import styles from "./ContactForm.module.css";

export default function ContactForm() {
  // Создаем один объект для всех полей формы
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    service: "",
    message: "",
  });

  // Функция для обновления полей
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Функция отправки данных на сервер
  // idle | sending | success | error
  const [status, setStatus] = useState("idle");
  const [slow, setSlow] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // Чтобы страница не перезагружалась
    if (status === "sending") return; // защита от двойной отправки

    setStatus("sending");
    setSlow(false);
    // Бесплатный сервер может "просыпаться" до минуты — предупреждаем клиента
    const slowTimer = setTimeout(() => setSlow(true), 4000);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/leads`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      if (response.ok) {
        setStatus("success");
        setFormData({ name: "", phone: "", email: "", service: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch (error) {
      console.error("Błąd:", error);
      setStatus("error");
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
    }
  };

  return (
    <section id="contact" className={styles.contactSection}>
      <div className={styles.container}>
        <div className={styles.info}>
          <h2>Darmowa wycena</h2>
          <p>Zostaw swoje dane, a my skontaktujemy się z Tobą.</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <input
              type="text"
              name="name"
              placeholder="Twoje Imię"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <input
              type="tel"
              name="phone"
              placeholder="Numer telefonu"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <input
              type="email"
              name="email"
              placeholder="Twój adres e-mail"
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div className={styles.inputGroup}>
            <select
              name="service"
              value={formData.service}
              onChange={handleChange}
              required
            >
              <option value="">Wybierz usługę</option>
              <option value="Remont pod klucz">Wykończenie pod klucz</option>
              <option value="Lazienka">Remont łazienki</option>
              <option value="Układanie płytek">Układanie płytek</option>
              <option value="Malowanie">Malowanie i gładzie</option>
              <option value="Instalacje">Instalacje (hydraulika, elektryka)</option>
              <option value="Zabudowy G-K">Zabudowy z płyt G-K</option>
              <option value="Montaż podłóg">Montaż podłóg</option>
              <option value="Inne">Inne</option>
            </select>
          </div>
          <div className={styles.inputGroup}>
            <textarea
              name="message"
              placeholder="Opisz krótko swój projekt"
              value={formData.message}
              onChange={handleChange}
            ></textarea>
          </div>
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={status === "sending"}
          >
            {status === "sending" ? "Wysyłanie…" : "Wyślij zapytanie"}
          </button>

          <div aria-live="polite">
            {status === "sending" && slow && (
              <p className={styles.statusInfo}>
                Trwa wysyłanie — to może potrwać do minuty. Prosimy nie
                zamykać strony.
              </p>
            )}
            {status === "success" && (
              <p className={styles.statusOk}>
                Dziękujemy! Zgłoszenie zostało wysłane. Odezwiemy się
                wkrótce.
              </p>
            )}
            {status === "error" && (
              <p className={styles.statusErr}>
                Nie udało się wysłać zgłoszenia. Spróbuj ponownie lub zadzwoń:{" "}
                <a href="tel:+48660018024">+48 660 018 024</a>.
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
