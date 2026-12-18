import { IconArrowUpRight, IconBrandWhatsapp } from '@tabler/icons-react'
import { useUi } from '../i18n'
import { RichText } from '../i18n/RichText'
import logoMontara from '../assets/logos/logo_montara.webp'
import './MontaraBanner.css'

/* Banner de la colaboración con Montara Baqueira (alquiler de material), justo
 * al final de la portada, entre BookingBand y el footer. El cupón del 15% no se publica: se pide por
 * WhatsApp con el mensaje ya redactado, el mismo wa.me que BookingBand y la
 * píldora. El enlace secundario lleva a la web de Montara, donde se aplica.
 *
 * En el título, lo que va entre ** ** (el porcentaje) sale resaltado en lima:
 * es el único uso del lima intenso fuera de la barra promo, y es promo. */

const WHATSAPP_BASE = 'https://wa.me/34699820954'
const MONTARA_URL = 'https://montarabaqueira.com/'

export default function MontaraBanner() {
  const ui = useUi()
  const whatsappUrl = `${WHATSAPP_BASE}?text=${encodeURIComponent(
    ui.common.waMontara,
  )}`

  return (
    <section className="montara-banner" aria-labelledby="montara-banner-title">
      <div className="montara-banner__card" data-reveal="">
        <img
          className="montara-banner__logo"
          src={logoMontara}
          alt="Montara Baqueira"
          width={104}
          height={64}
          loading="lazy"
          decoding="async"
        />
        <p className="montara-banner__eyebrow">{ui.montaraBanner.eyebrow}</p>
        <h2 className="montara-banner__title" id="montara-banner-title">
          <RichText text={ui.montaraBanner.title} />
        </h2>
        <p className="montara-banner__text">{ui.montaraBanner.text}</p>
        <div className="montara-banner__actions">
          <a
            className="k-btn k-btn--primary"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconBrandWhatsapp size={18} stroke={1.8} aria-hidden="true" />
            {ui.montaraBanner.button}
          </a>
          <a
            className="k-btn k-btn--ghost"
            href={MONTARA_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {ui.montaraBanner.link}
            <IconArrowUpRight size={16} stroke={1.8} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
