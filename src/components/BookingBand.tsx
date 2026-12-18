import { useUi } from '../i18n'
import { RichText } from '../i18n/RichText'
import './BookingBand.css'

/* Franja de reservas de la portada: explica cómo se reserva (hablando con la
 * escuela). Sin botones propios: la tira CTA del footer, justo debajo, ya
 * lleva Reservar y WhatsApp. */

export default function BookingBand() {
  const ui = useUi()
  return (
    <section className="booking-band" aria-labelledby="booking-band-title">
      <div className="booking-band__card" data-reveal="">
        <div className="booking-band__copy">
          <p className="booking-band__eyebrow">{ui.bookingBand.eyebrow}</p>
          <h2 className="booking-band__title" id="booking-band-title">
            {ui.bookingBand.title}
          </h2>
          <p className="booking-band__text">
            <RichText text={ui.bookingBand.text} />
          </p>
        </div>

        <div className="booking-band__side">
          <ol className="booking-band__steps">
            {ui.bookingBand.steps.map((label, i) => (
              <li className="booking-band__step" key={label}>
                <span className="booking-band__step-num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {label}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
