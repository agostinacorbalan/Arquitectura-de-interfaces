/* Interacciones del sitio */

// Actividades: al elegir una tarjeta se resalta y se actualiza el afiche.
const tarjetasActividad = document.querySelectorAll('.tarjeta-actividad');
const afiche = document.getElementById('afiche');
const aficheImagen = document.getElementById('afiche-imagen');

// En mobile el afiche viaja dentro de la tarjeta seleccionada;
// en tablet y desktop vuelve a su columna al costado del listado.
const vistaCompacta = window.matchMedia('(max-width: 47.99em)');
const contenedorActividades = afiche.parentElement;

function ubicarAfiche() {
  const seleccionada = document.querySelector('.tarjeta-actividad--destacada');
  const destino = vistaCompacta.matches && seleccionada ? seleccionada : contenedorActividades;

  if (afiche.parentElement !== destino) destino.appendChild(afiche);
}

function seleccionarActividad(tarjeta, { mantenerPosicion = false } = {}) {
  const topAntes = tarjeta.getBoundingClientRect().top;

  tarjetasActividad.forEach((t) => {
    t.classList.remove('tarjeta-actividad--destacada');
    t.querySelector('.tarjeta-actividad__selector').setAttribute('aria-pressed', 'false');
  });
  tarjeta.classList.add('tarjeta-actividad--destacada');
  tarjeta.querySelector('.tarjeta-actividad__selector').setAttribute('aria-pressed', 'true');

  const { aficheImg, aficheAlt } = tarjeta.dataset;
  if (aficheImg) {
    aficheImagen.src = aficheImg;
    aficheImagen.alt = aficheAlt || '';
  }

  ubicarAfiche();

  if (mantenerPosicion) {
    const desfase = tarjeta.getBoundingClientRect().top - topAntes;
    if (desfase) window.scrollBy({ top: desfase, behavior: 'instant' });
  }
}

vistaCompacta.addEventListener('change', ubicarAfiche);

seleccionarActividad(document.querySelector('.tarjeta-actividad--destacada'));

// Rotación automática: pasa a la actividad siguiente cada 20s.
// Solo rota si: es desktop (en mobile/tablet el afiche se mueve dentro de la lista y
// movería el contenido), la sección está a la vista, la pestaña está visible, no se está
// usando el mouse/teclado sobre la sección.

const INTERVALO_ROTACION = 20000; // 20 segundos
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
const seccionActividades = document.getElementById('actividades');
let temporizador = null;
let seccionVisible = false;
let conMouse = false;
let conFoco = false;

function indiceActual() {
  return [...tarjetasActividad].findIndex((t) => t.classList.contains('tarjeta-actividad--destacada'));
}

function hayRotacion() {
  return !sinMovimiento.matches && !vistaCompacta.matches;
}

function puedeRotar() {
  return hayRotacion() && seccionVisible && !document.hidden && !conMouse && !conFoco;
}

function detenerRotacion() {
  clearInterval(temporizador);
  temporizador = null;
}

function iniciarRotacion() {
  detenerRotacion();
  if (!puedeRotar()) return;
  temporizador = setInterval(() => {
    const siguiente = tarjetasActividad[(indiceActual() + 1) % tarjetasActividad.length];
    seleccionarActividad(siguiente);
  }, INTERVALO_ROTACION);
}

function elegirManual(tarjeta) {
  seleccionarActividad(tarjeta, { mantenerPosicion: true });
  iniciarRotacion(); // reinicia la cuenta de 20 s
}

tarjetasActividad.forEach((tarjeta) => {
  tarjeta.addEventListener('click', () => elegirManual(tarjeta));
});

seccionActividades.addEventListener('mouseenter', () => { conMouse = true; iniciarRotacion(); });
seccionActividades.addEventListener('mouseleave', () => { conMouse = false; iniciarRotacion(); });
seccionActividades.addEventListener('focusin', () => { conFoco = true; iniciarRotacion(); });
seccionActividades.addEventListener('focusout', (evento) => {
  if (!seccionActividades.contains(evento.relatedTarget)) {
    conFoco = false;
    iniciarRotacion();
  }
});

new IntersectionObserver(([entrada]) => {
  seccionVisible = entrada.isIntersecting;
  iniciarRotacion();
}, { threshold: 0.2 }).observe(seccionActividades);

document.addEventListener('visibilitychange', iniciarRotacion);
sinMovimiento.addEventListener('change', iniciarRotacion);
vistaCompacta.addEventListener('change', iniciarRotacion);
iniciarRotacion();

//Menú hamburguesa (mobile): abre/cierra, se cierra al elegir un enlace o con Escape.
const botonMenu = document.querySelector('.btn-hamburguesa');
const menu = document.getElementById('menu-principal');

function alternarMenu(abrir) {
  menu.classList.toggle('barra-navegacion--abierta', abrir);
  botonMenu.setAttribute('aria-expanded', String(abrir));
}

botonMenu.addEventListener('click', () => {
  alternarMenu(botonMenu.getAttribute('aria-expanded') !== 'true');
});

menu.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) alternarMenu(false);
});

document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') alternarMenu(false);
});

// Formulario de voluntariado: validación + mensaje de estado.
const formulario = document.getElementById('formulario-voluntariado');
const mensaje = document.getElementById('mensaje-formulario');
const confirmacion = document.getElementById('confirmacion-voluntariado');

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  mensaje.classList.remove('seccion-voluntariado__mensaje--error', 'seccion-voluntariado__mensaje--exito');

  if (!formulario.checkValidity()) {
    mensaje.classList.add('seccion-voluntariado__mensaje--error');
    mensaje.textContent = 'Completá todos los campos con datos válidos.';
    formulario.reportValidity();
    return;
  }

  //El formulario se oculta y en su lugar aparece el mensaje de confirmación.
  formulario.reset();
  formulario.hidden = true;
  confirmacion.hidden = false;
  confirmacion.focus(); // el foco pasa al mensaje para quien navega con teclado o lector de pantalla
});

//Botón "volver arriba": aparece al bajar un poco y lleva al inicio de la página.
const botonSubir = document.querySelector('.btn-subir');
const DISTANCIA_APARICION = 400; // a partir de donde se muestra

function actualizarBotonSubir() {
  botonSubir.classList.toggle('btn-subir--visible', window.scrollY > DISTANCIA_APARICION);
}

window.addEventListener('scroll', actualizarBotonSubir, { passive: true });
actualizarBotonSubir();

botonSubir.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
  // El botón se oculta al llegar arriba.
  document.querySelector('.logo-biblioteca').focus({ preventScroll: true });
});