// carrusel.js — carrusel infinito por clones, botones y auto-rotación opcional
document.addEventListener('DOMContentLoaded', () => {
  const contenedor = document.querySelector('.contenedorCards');
  const carrusel = contenedor.querySelector('.carrusel');
  const productosOriginales = Array.from(carrusel.children).filter(el => el.classList.contains('producto'));
  const btnPrev = contenedor.querySelector('.btn-prev');
  const btnNext = contenedor.querySelector('.btn-next');

  if (!carrusel || productosOriginales.length === 0) {
    console.error('Carrusel: no se encontró .carrusel o no hay .producto.');
    return;
  }

  const visibles = 5; // cantidad visible simultáneamente
  const N = productosOriginales.length;

  // Si la cantidad de productos es menor o igual a visibles, no necesita looping
  if (N <= visibles) {
    // Asegurarse de que los productos ocupen el espacio correcto
    productosOriginales.forEach(p => p.style.flex = `0 0 calc(100% / ${visibles})`);
    // Opcional: esconder botones
    if (btnPrev) btnPrev.style.display = 'none';
    if (btnNext) btnNext.style.display = 'none';
    return;
  }

  // 1) Clonar últimos `visibles` y primeros `visibles`
  const fragmentStart = document.createDocumentFragment();
  const fragmentEnd = document.createDocumentFragment();

  const firstItems = productosOriginales.slice(0, visibles).map(node => node.cloneNode(true));
  const lastItems = productosOriginales.slice(-visibles).map(node => node.cloneNode(true));

  lastItems.forEach(n => fragmentStart.appendChild(n));   // prepend last
  firstItems.forEach(n => fragmentEnd.appendChild(n));    // append first

  // prepend clones (last items) y append clones (first items)
  carrusel.insertBefore(fragmentStart, carrusel.firstChild);
  carrusel.appendChild(fragmentEnd);

  // 2) Ajustes de estilo por item para que ocupen 1/visibles
  const todosItems = Array.from(carrusel.children);
  todosItems.forEach(item => {
    item.style.flex = `0 0 calc(100% / ${visibles})`;
    item.style.boxSizing = 'border-box';
  });

  // 3) Estado inicial: índice apunta al primer elemento ORIGINAL (que ahora está en position = visibles)
  let index = visibles;
  const totalItemsAfterClones = todosItems.length; // N + 2*visibles
  const itemWidthPercent = 100 / visibles;

  // aplicar transform inicial (sin transición)
  carrusel.style.transition = 'none';
  carrusel.style.transform = `translateX(-${index * itemWidthPercent}%)`;
  // forzar repaint antes de activar transición
  requestAnimationFrame(() => {
    carrusel.style.transition = 'transform 0.5s ease';
  });

  // Función principal para mover
  function move(direction) {
    if (!carrusel.style.transition) {
      carrusel.style.transition = 'transform 0.5s ease';
    }
    index += direction;
    carrusel.style.transform = `translateX(-${index * itemWidthPercent}%)`;
  }

  // Exponer función para onclick inline (si la dejás)
  window.moverCarrusel = move;

  // Botones
  if (btnPrev) btnPrev.addEventListener('click', () => move(-1));
  if (btnNext) btnNext.addEventListener('click', () => move(1));

  // Cuando termina la transición, ajustar el índice si estamos en clones
carrusel.addEventListener('transitionend', () => {
  // Si nos pasamos por la derecha (más allá del último original)
  if (index >= N + visibles) {
    index = visibles; // volver al primer original
    carrusel.style.transition = 'none';
    carrusel.style.transform = `translateX(-${index * itemWidthPercent}%)`;
    // restaurar transición después de un repaint
    requestAnimationFrame(() => {
      carrusel.style.transition = 'transform 0.5s ease';
    });
  }

  // Si nos pasamos por la izquierda (antes del primer original)
  if (index < visibles) {
    index = N + visibles - 1;
    carrusel.style.transition = 'none';
    carrusel.style.transform = `translateX(-${index * itemWidthPercent}%)`;
    requestAnimationFrame(() => {
      carrusel.style.transition = 'transform 0.5s ease';
    });
  }
});


  // Optional: auto-rotación (descomentar si querés)
  // let intervalo = setInterval(() => move(1), 3000);
  // contenedor.addEventListener('mouseenter', () => clearInterval(intervalo));
  // contenedor.addEventListener('mouseleave', () => intervalo = setInterval(() => move(1), 3000));
});
