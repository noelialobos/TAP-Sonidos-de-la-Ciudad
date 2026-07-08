

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form');
  if (!form) return;

  const campos = {
    nombre: {
      el: document.getElementById('nombre'),
      // Solo letras (incluye acentos) y espacios, mínimo 3 caracteres
      regex: /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{3,}$/,
      mensajeError: 'El nombre solo puede contener letras y espacios (mín. 3 caracteres).'
    },
    email: {
      el: document.getElementById('email'),
      regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      mensajeError: 'Ingresa un correo electrónico válido (ej: usuario@correo.com).'
    },
    asunto: {
      el: document.getElementById('asunto'),
      regex: /^.{3,}$/, // al menos 3 caracteres, no solo espacios
      mensajeError: 'El asunto debe tener al menos 3 caracteres.'
    },
    mensaje: {
      el: document.getElementById('mensaje'),
      regex: /^.{10,}$/s, // al menos 10 caracteres
      mensajeError: 'El mensaje debe tener al menos 10 caracteres.'
    }
  };

  // Span de error debajo de cada campo
  Object.values(campos).forEach(campo => {
    if (!campo.el) return;
    let error = campo.el.parentElement.querySelector('.error-mensaje');
    if (!error) {
      error = document.createElement('span');
      error.className = 'error-mensaje';
      error.style.color = '#e53935';
      error.style.fontSize = '0.85rem';
      error.style.display = 'block';
      error.style.marginTop = '4px';
      campo.el.parentElement.appendChild(error);
    }
    campo.error = error;
  });

  function validarCampo(clave) {
    const campo = campos[clave];
    if (!campo || !campo.el) return true;

    const valor = campo.el.value.trim();
    const esValido = campo.regex.test(valor);

    if (!esValido) {
      campo.el.classList.add('input-invalido');
      campo.el.classList.remove('input-valido');
      campo.error.textContent = campo.mensajeError;
    } else {
      campo.el.classList.remove('input-invalido');
      campo.el.classList.add('input-valido');
      campo.error.textContent = '';
    }

    return esValido;
  }

  // Validación en tiempo real mientras el usuario escribe
  Object.keys(campos).forEach(clave => {
    const campo = campos[clave];
    if (!campo.el) return;
    campo.el.addEventListener('input', () => validarCampo(clave));
    campo.el.addEventListener('blur', () => validarCampo(clave));
  });

  // Validación al enviar el formulario
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let formularioValido = true;
    Object.keys(campos).forEach(clave => {
      const valido = validarCampo(clave);
      if (!valido) formularioValido = false;
    });

    if (formularioValido) {
      alert('¡Gracias! Tu consulta fue enviada correctamente.');
      form.reset();
      // Limpiar estilos de validación tras el reset
      Object.values(campos).forEach(campo => {
        if (campo.el) campo.el.classList.remove('input-valido', 'input-invalido');
        if (campo.error) campo.error.textContent = '';
      });
    } else {
      // Enfocar el primer campo con error
      const primerError = Object.values(campos).find(c => c.el && c.el.classList.contains('input-invalido'));
      if (primerError) primerError.el.focus();
    }
  });
});