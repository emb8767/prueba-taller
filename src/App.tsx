// Landing de prueba del taller. Todo es estático: no hay servidor ni claves.
// Cambia el número de WhatsApp por el del negocio (código de país 1 + número, sin guiones).
const WHATSAPP = 'https://wa.me/17875550100?text=' + encodeURIComponent('¡Hola! Quiero hacer un pedido.')

export default function App() {
  return (
    <main>
      <header className="hero">
        <p className="etiqueta">Hecho en Puerto Rico</p>
        <h1>Panadería Demo</h1>
        <p>Pan sobao, quesitos y mallorcas acabaditos de salir del horno, todos los días desde las 6:00 a.m.</p>
        <a className="boton" href={WHATSAPP} target="_blank" rel="noopener">
          Pide por WhatsApp
        </a>
      </header>

      <section>
        <h2>Lo más que se vende</h2>
        <ul className="productos">
          <li><strong>Pan sobao</strong><span>$2.50</span></li>
          <li><strong>Quesitos</strong><span>$1.75</span></li>
          <li><strong>Mallorca con jamón y queso</strong><span>$4.50</span></li>
        </ul>
      </section>

      <section>
        <h2>Cómo pagar</h2>
        <p>Aceptamos ATH Móvil, tarjeta y efectivo.</p>
      </section>

      <footer>
        <p>Página de prueba del taller: si ves esto en GitHub Pages, la publicación funciona.</p>
      </footer>
    </main>
  )
}
