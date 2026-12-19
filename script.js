const boton = document.querySelector('button');
const accion = boton.querySelector('.accion');
boton.addEventListener('click', () => {
  const abrir = boton.getAttribute('aria-expanded') !== 'true';
  boton.setAttribute('aria-expanded', String(abrir));
  accion.textContent = abrir ? 'Cerrar el sobre' : 'Abrir el sobre';
});
const carta = document.querySelector('dialog');
let espera;
boton.setAttribute('aria-haspopup','dialog');
boton.addEventListener('click', () => {
  clearTimeout(espera);
  if (boton.getAttribute('aria-expanded') === 'true') {
    espera = setTimeout(() => {
      carta.showModal();
      carta.scrollTop = 0;
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1450);
  }
});
carta.addEventListener('close', () => {
  boton.setAttribute('aria-expanded', 'false');
  accion.textContent = 'Abrir el sobre';
  boton.focus();
});
const preguntas = [
  '¿Cuál es tu color favorito?',
  '¿Cuál es tu comida favorita?',
  '¿Cuál es tu postre favorito?',
  '¿Cuáles son tus flores favoritas?',
  '¿Cuál es tu canción favorita?',
  '¿Qué película o serie podrías ver mil veces?',
  '¿Qué pequeño detalle te hace feliz?',
  '¿Qué cosas no te gustan?',
  '¿Cómo sería tu día perfecto?',
  '¿Cuál es uno de tus mayores sueños?',
  '¿Cómo sería tu cita ideal?',
  '¿Qué detalles valoras más de una persona?',
  '¿Qué cualidades te atraen de una persona?',
  '¿Prefieres las sorpresas o los planes organizados?',
  '¿Cuál fue tu primera impresión de mí?',
  '¿Hay algún lugar al que te gustaría que fuéramos juntos?',
  '¿Qué te gustaría conocer de mí?'
];
const grupos = ['🌷 Sobre tus gustos','✨ Tu personalidad','💕 Un poquito más romántico','🙈 Preguntas con un toque coqueto'];
const opciones = {
  10: ['Una cena bonita','Un picnic al atardecer','Una noche de películas','Una aventura improvisada','Una salida a la playa'],
  11: ['Las palabras bonitas','El tiempo de calidad','Los pequeños regalos','Los abrazos','Las acciones y el apoyo'],
  13: ['Las sorpresas','Los planes organizados','Un poquito de ambos']
};
function dibujarOpciones(){
  const lista = buscar('#opciones');
  lista.replaceChildren();
  const items = opciones[indice];
  campo.hidden = !!items;
  lista.hidden = !items;
  if (!items) return;
  const multiple = indice === 11;
  const pista = document.createElement('div');
  pista.textContent = multiple ? 'Puedes elegir varias opciones.' : 'Elige una opción.';
  lista.append(pista);
  for(const texto of items){
    const fila = document.createElement('label');
    const input = document.createElement('input');
    input.type = multiple ? 'checkbox' : 'radio';
    input.name = 'eleccion';
    input.value = texto;
    input.checked = respuestas[indice].split(', ').includes(texto);
    input.onchange = () => {
      respuestas[indice] = Array.from(lista.querySelectorAll(':checked'), el=>el.value).join(', ');
      rotulo();
    };
    fila.append(input,texto);
    lista.append(fila);
  }
  const limpiar = document.createElement('button');
  limpiar.className = 'sec';
  limpiar.textContent = 'Quitar selección';
  limpiar.onclick = () => {
    lista.querySelectorAll('input').forEach(el=>el.checked=false);
    respuestas[indice] = '';
    rotulo();
  };
  lista.append(limpiar);
}
const respuestas = preguntas.map(() => '');
const buscar = selector => carta.querySelector(selector);
const bienvenida = buscar('article');
const quiz = buscar('#quiz');
const fin = buscar('#fin');
const campo = buscar('textarea');
const barra = buscar('progress');
const siguiente = buscar('#avanzar');
let indice = 0;
barra.max = preguntas.length;

function rotulo() {
  siguiente.textContent = !respuestas[indice].trim() ? 'Saltar' :
    indice === preguntas.length - 1 ? 'Terminar' : 'Siguiente →';
}

function mostrar(panel, sentido = 1) {
  for (const parte of [bienvenida, quiz, fin]) parte.hidden = parte !== panel;
  entrada(panel, sentido);
  const titulo = panel.querySelector('h2');
  carta.setAttribute('aria-labelledby', titulo.id);
  if (carta.open) {
    (panel === bienvenida ? buscar('#inicio') : titulo).focus({preventScroll:true});
    carta.scrollTop = 0;
  }
}

function ir(posicion) {
  if (posicion < 0) return mostrar(bienvenida);
  if (posicion === preguntas.length) {
    const total = respuestas.filter(r => r.trim()).length;
    buscar('#estado').textContent = total
      ? 'Respuestas: ' + total + ' de ' + preguntas.length + '. Elige el chat y confirma el envío en WhatsApp. Si recargas la página, se borran tus respuestas.'
      : 'Responde al menos una pregunta para activar el botón de WhatsApp.';
    prepararMensaje();
    return mostrar(fin);
  }
  const sentido = posicion < indice || !fin.hidden ? -1 : 1;
  indice = posicion;
  barra.value = indice + 1;
  buscar('#paso').textContent = 'PREGUNTA ' + barra.value + ' DE ' + preguntas.length;
  buscar('#pregunta').textContent = preguntas[indice];
  buscar('#grupo').textContent = grupos[indice<6 ? 0 : indice<10 ? 1 : indice<14 ? 2 : 3];
  campo.value = respuestas[indice];
  dibujarOpciones();
  rotulo();
  mostrar(quiz, sentido);
}

buscar('#fin h2').id = 'gracias';
campo.addEventListener('input', () => {
  respuestas[indice] = campo.value;
  rotulo();
});
buscar('#inicio').onclick = () => ir(indice);
buscar('#atras').onclick = () => ir(indice - 1);
siguiente.onclick = () => ir(indice + 1);
buscar('#revisar').onclick = () => ir(respuestas.some(r => r.trim()) ? preguntas.length - 1 : 0);
carta.addEventListener('close', () => {
  buscar('#inicio').textContent = indice ? 'Continuar →' : 'Empezar →';
  mostrar(bienvenida);
});

const reducir = matchMedia('(prefers-reduced-motion: reduce)');
function corazones(final = false) {
  if (reducir.matches) return;
  const capa = document.createElement('div');
  capa.className = 'lluvia';
  capa.setAttribute('aria-hidden','true');
  const caja = document.querySelector('.sobre').getBoundingClientRect();
  const contenedor = final ? fin : document.body;
  contenedor.append(capa);
  for (let i = 0; i < 12; i++) {
    const corazon = document.createElement('span');
    const lado = i % 2 ? 1 : -1;
    const n = Math.floor(i / 2);
    corazon.textContent = n % 2 ? '♡' : '♥';
    corazon.style.fontSize = (14 + n % 3 * 5) + 'px';
    corazon.style.left = final ? (lado < 0 ? '1%' : '94%') :
      (caja.left + caja.width * (.5 + lado * (.12 + .058 * n))) + 'px';
    corazon.style.top = final ? '85%' : (caja.top + caja.height * .35) + 'px';
    capa.append(corazon);
    const dx = lado * (final ? 4 : 28 + 7 * n);
    const dy = final ? fin.clientHeight * .78 : caja.height * .98;
    corazon.animate([
      {opacity:0,transform:'translate(-50%,0) scale(.35)'},
      {opacity:.82,offset:.3},
      {opacity:0,transform:'translate(calc(-50% + ' + dx + 'px),-' + dy + 'px) rotate(' + lado * 24 + 'deg)'}
    ],{duration:final ? 1600 : 980,delay:(final ? 80 : 150) + i * (final ? 65 : 25),easing:'ease-out'});
  }
  setTimeout(()=>capa.remove(),final ? 2500 : 1450);
}
function limpiarAdornos(){
  document.querySelectorAll('.lluvia').forEach(capa=>capa.remove());
}
boton.addEventListener('click',()=>{
  limpiarAdornos();
  if (boton.getAttribute('aria-expanded') === 'true') corazones();
});
carta.addEventListener('close',limpiarAdornos);
reducir.addEventListener('change',limpiarAdornos);
function entrada(panel, sentido) {
  limpiarAdornos();
  if (reducir.matches || !carta.open) return;
  const piezas = panel === quiz ? [buscar('#pregunta'),campo.hidden ? buscar('#opciones') : campo] : [panel];
  for (const pieza of piezas) {
    pieza.getAnimations().forEach(a=>a.cancel());
    pieza.animate([{opacity:.25,transform:'translateX(' + sentido * 12 + 'px)'},{opacity:1,transform:'none'}],
      {duration:290,easing:'ease-out'});
  }
  if (panel === fin) corazones(true);
}



function prepararMensaje() {
  const partes = respuestas.flatMap((valor,i) =>
    valor.trim() ? [preguntas[i] + '\n' + valor.trim()] : []);
  buscar('#wa').setAttribute('aria-disabled', String(!partes.length));
  buscar('details').hidden = buscar('#copiar').hidden = !partes.length;
  buscar('#revisar').textContent = partes.length ? '← Revisar' : 'Responder ahora';
  buscar('details').open = false;
  buscar('#aviso').textContent = '';
  const mensaje = partes.length ? ['El arte de conocerte 💌', ...partes].join('\n\n') : '';
  buscar('#mensaje').textContent = mensaje;
  const enlace = buscar('#wa');
  enlace.removeAttribute('href');
  if (mensaje) {
    const url = new URL('https://wa.me/');
    url.searchParams.set('text', mensaje);
    enlace.href = url.href;
  }
}

buscar('#copiar').onclick = async () => {
  const mensaje = buscar('#mensaje');
  try {
    await navigator.clipboard.writeText(mensaje.textContent);
    buscar('#aviso').textContent = 'Mensaje copiado.';
  } catch {
    buscar('details').open = true;
    const rango = document.createRange();
    rango.selectNodeContents(mensaje);
    const seleccion = window.getSelection();
    seleccion.removeAllRanges();
    seleccion.addRange(rango);
    buscar('#aviso').textContent = 'Seleccioné el mensaje para que lo copies.';
  }
};
