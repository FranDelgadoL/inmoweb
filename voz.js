let recognition;
const btnVoz = document.getElementById('btn-voz');
const inputBusqueda = document.getElementById('query');

// Función para corrección automática simple
function corregirTexto(texto) {
  const correcciones = {
    'benta': 'venta',
    'balquiler': 'alquiler',
    'alquilo': 'alquiler',
    'depato': 'departamento',
    'departemento': 'departamento',
    'caza': 'casa',
    'lokal': 'local',
  };

  Object.entries(correcciones).forEach(([mal, bien]) => {
    const regex = new RegExp(`\\b${mal}\\b`, 'gi');
    texto = texto.replace(regex, bien);
  });

  return texto;
}

let textoParaConfirmar = ""; // variable global para guardar el texto

function activarVoz() {
  if (!('webkitSpeechRecognition' in window)) {
    alert('Lo siento, tu navegador no soporta búsqueda por voz.');
    return;
  }

  recognition = new webkitSpeechRecognition();
  recognition.lang = 'es-ES';
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onstart = () => {
    btnVoz.textContent = '🎙️ Escuchando...';
  };

  recognition.onerror = (event) => {
    console.error('Error en reconocimiento de voz:', event.error);
    btnVoz.textContent = '🎤 Hablar';
  };

  recognition.onend = () => {
    btnVoz.textContent = '🎤 Hablar';
  };

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    if (finalTranscript) {
      const corregido = corregirTexto(finalTranscript.trim());
      textoParaConfirmar = corregido;
      mostrarConfirmacion(corregido);
    } else {
      inputBusqueda.value = interimTranscript;
    }
  };

  recognition.start();
}

function mostrarConfirmacion(texto) {
  const modal = document.getElementById('modalConfirmacion');
  const textoElemento = document.getElementById('textoReconocido');
  textoElemento.textContent = texto;
  modal.style.display = 'flex';
}

// Confirmar y buscar
function confirmarBusqueda() {
  const modal = document.getElementById('modalConfirmacion');
  inputBusqueda.value = textoParaConfirmar;
  modal.style.display = 'none';
  buscar();
}

// Cancelar sólo oculta modal
function cancelarBusqueda() {
  const modal = document.getElementById('modalConfirmacion');
  modal.style.display = 'none';
}
