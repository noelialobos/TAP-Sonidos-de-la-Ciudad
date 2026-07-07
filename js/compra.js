/* Sistema de compra de entradas  */

document.addEventListener("DOMContentLoaded", function () {

    /*  Datos de eventis */
    const eventosFestival = [
        {
            evento: "Viernes 13 - Urban & Rock Alternativo",
            fecha: "2026-03-13",
            lugar: "Escenario Principal, Parque de la Ciudad",
            ciudad: "Santiago del Estero",
            horario: "18:00",
            artista: "Wos",
            genero: "Urban / Rap",
            precio: 45000,
            moneda: "ARS",
            entradas_disponibles: 1500
        },
        {
            evento: "Sábado 14 - Rock Nacional",
            fecha: "2026-03-14",
            lugar: "Escenario Principal, Parque de la Ciudad",
            ciudad: "Santiago del Estero",
            horario: "18:00",
            artista: "Los Fabulosos Cadillacs",
            genero: "Rock / Ska",
            precio: 45000,
            moneda: "ARS",
            entradas_disponibles: 1500
        },
        {
            evento: "Domingo 15 - Cuarteto y Cumbia",
            fecha: "2026-03-15",
            lugar: "Escenario Principal, Parque de la Ciudad",
            ciudad: "Santiago del Estero",
            horario: "18:00",
            artista: "La Mona Jiménez",
            genero: "Cuarteto",
            precio: 45000,
            moneda: "ARS",
            entradas_disponibles: 1500
        },
        {
            evento: "Abono 3 Días - Experiencia Completa",
            fecha: "2026-03-13 al 2026-03-15",
            lugar: "Parque de la Ciudad (5 escenarios)",
            ciudad: "Santiago del Estero",
            horario: "13:00",
            artista: "Line up completo del festival",
            genero: "Varios",
            precio: 110000,
            moneda: "ARS",
            entradas_disponibles: 800
        }
    ];

    /* Multiplicadores según el tipo de entrada */
    const multiplicadorTipo = {
        General: 1,
        VIP: 2,
        Palco: 3
    };

    /*  Carga de paises (Gist externo) */
    const URL_PAISES = "https://gist.githubusercontent.com/eduardolat/b2a252d17b17363fab0974bb0634d259/raw/countries.json";

    const paisesRespaldo = [
        { nameES: "Argentina" }, { nameES: "Chile" }, { nameES: "Uruguay" },
        { nameES: "Paraguay" }, { nameES: "Bolivia" }, { nameES: "Brasil" },
        { nameES: "España" }, { nameES: "México" }, { nameES: "Estados Unidos de América" }
    ];

    const selectPais = document.getElementById("paisResidencia");

    function poblarPaises(lista) {
        lista
            .slice()
            .sort((a, b) => a.nameES.localeCompare(b.nameES, "es"))
            .forEach(function (pais) {
                const opcion = document.createElement("option");
                opcion.value = pais.nameES;
                opcion.textContent = pais.nameES;
                selectPais.appendChild(opcion);
            });
    }

    if (selectPais) {
        fetch(URL_PAISES)
            .then(function (res) {
                if (!res.ok) throw new Error("Respuesta no válida");
                return res.json();
            })
            .then(function (data) {
                poblarPaises(data);
            })
            .catch(function () {
                // Respaldo local 
                poblarPaises(paisesRespaldo);
            });
    }

    /*  REFERENCIAS AL DOM */
    const form = document.getElementById("formularioCompra");
    if (!form) return; // Esta página no tiene el formulario de compra

    const campos = {
        nombre: document.getElementById("nombreComprador"),
        email: document.getElementById("emailComprador"),
        telefono: document.getElementById("telefonoComprador"),
        nacimiento: document.getElementById("fechaNacimiento"),
        pais: selectPais,
        evento: document.getElementById("eventoSelect"),
        tipoEntrada: document.getElementById("tipoEntrada"),
        cantidad: document.getElementById("cantidadEntradas"),
        numeroTarjeta: document.getElementById("numeroTarjeta"),
        vencimiento: document.getElementById("vencimientoTarjeta"),
        cvv: document.getElementById("cvvTarjeta"),
        nombreTarjeta: document.getElementById("nombreTarjeta")
    };

    const readonly = {
        descripcion: document.getElementById("descripcionEvento"),
        fecha: document.getElementById("fechaEvento"),
        ubicacion: document.getElementById("ubicacionEvento")
    };

    const mensajeEstado = document.getElementById("mensajeEstadoFormulario");
    const botonSubmit = document.getElementById("botonConfirmarCompra");
    const tarjetaPreview = document.getElementById("tarjetaPreview");
    const resumenBox = document.getElementById("resumenCompra");
    const contadorEl = document.getElementById("contadorRegresivo");

    /* Estado de validez de cada campo */
    const validez = {};

    /* UTILIDADES DE FEEDBACK VISUAL */
    function marcarCampo(input, esValido, mensaje) {
        const grupo = input.closest(".campo-grupo");
        const salida = grupo ? grupo.querySelector(".mensaje-error, .mensaje-exito") : null;

        input.classList.remove("input-valido", "input-invalido");
        input.classList.add(esValido ? "input-valido" : "input-invalido");

        if (salida) {
            salida.textContent = mensaje || "";
            salida.className = esValido ? "mensaje-exito" : "mensaje-error";
        }

        validez[input.id] = esValido;
        actualizarEstadoFormulario();
    }

    /*  VALIDADORES */
    const RE_NOMBRE = /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü\s]{3,}$/;
    const RE_EMAIL = /^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$/;
    const RE_TELEFONO = /^\d{10}$/;
    const RE_FECHA = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/;
    const RE_VENCIMIENTO = /^(0[1-9]|1[0-2])\/(\d{2})$/;

    function validarNombre(input) {
        const ok = RE_NOMBRE.test(input.value.trim());
        marcarCampo(input, ok, ok ? "Nombre válido." : "Solo letras y espacios, mínimo 3 caracteres.");
        return ok;
    }

    function validarEmail(input) {
        const ok = RE_EMAIL.test(input.value.trim());
        marcarCampo(input, ok, ok ? "Correo válido." : "Ingresá un correo electrónico válido.");
        return ok;
    }

    function validarTelefono(input) {
        const ok = RE_TELEFONO.test(input.value.trim());
        marcarCampo(input, ok, ok ? "Teléfono válido." : "Debe contener exactamente 10 dígitos numéricos.");
        return ok;
    }

    function validarNacimiento(input) {
        const valor = input.value.trim();
        const coincide = RE_FECHA.exec(valor);

        if (!coincide) {
            marcarCampo(input, false, "Formato requerido: dd/mm/aaaa.");
            return false;
        }

        const dia = parseInt(coincide[1], 10);
        const mes = parseInt(coincide[2], 10);
        const anio = parseInt(coincide[3], 10);
        const fecha = new Date(anio, mes - 1, dia);

        const fechaValida = fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
        if (!fechaValida) {
            marcarCampo(input, false, "La fecha ingresada no existe.");
            return false;
        }

        const hoy = new Date();
        let edad = hoy.getFullYear() - anio;
        const noCumplioAunEsteAnio = (hoy.getMonth() < mes - 1) || (hoy.getMonth() === mes - 1 && hoy.getDate() < dia);
        if (noCumplioAunEsteAnio) edad--;

        if (fecha > hoy) {
            marcarCampo(input, false, "La fecha de nacimiento no puede ser futura.");
            return false;
        }

        if (edad < 18) {
            marcarCampo(input, false, "Debés ser mayor de 18 años para comprar entradas.");
            return false;
        }

        marcarCampo(input, true, `Edad verificada: ${edad} años.`);
        return true;
    }

    function validarPais(input) {
        const ok = !!input.value;
        marcarCampo(input, ok, ok ? "País seleccionado." : "Seleccioná tu país de residencia.");
        return ok;
    }

    function validarCantidad(input) {
        const valor = Number(input.value);
        const ok = Number.isInteger(valor) && valor >= 1 && valor <= 6;
        marcarCampo(input, ok, ok ? "Cantidad válida." : "Debe ser un número entero entre 1 y 6 entradas.");
        actualizarResumen();
        return ok;
    }

    function validarTipoEntrada(input) {
        const ok = !!input.value;
        marcarCampo(input, ok, ok ? "Tipo de entrada seleccionado." : "Seleccioná el tipo de entrada.");
        actualizarResumen();
        return ok;
    }

    /* --- Datos de pago --- */
    function marcaTarjeta(numero) {
        if (/^4\d*/.test(numero)) return "visa";
        if (/^(5[1-5]|2[2-7])\d*/.test(numero)) return "mastercard";
        if (/^3[47]\d*/.test(numero)) return "amex";
        return null;
    }

    function validarNumeroTarjeta(input) {
        const limpio = input.value.replace(/\s+/g, "");
        const marca = marcaTarjeta(limpio);
        const ok = /^\d{16}$/.test(limpio) && !!marca;

        mostrarMarcaTarjeta(marca, limpio);

        marcarCampo(input, ok, ok ? `Tarjeta ${marca.toUpperCase()} válida (16 dígitos).` : "Ingresá los 16 dígitos de una tarjeta Visa, MasterCard o American Express.");
        actualizarLongitudCVV(marca);
        return ok;
    }

    function mostrarMarcaTarjeta(marca, numero) {
        if (!tarjetaPreview) return;
        const iconos = tarjetaPreview.querySelectorAll("i");
        iconos.forEach(function (i) { i.classList.remove("visible"); });

        const textoMarca = tarjetaPreview.querySelector("span");

        if (!numero) {
            if (textoMarca) textoMarca.textContent = "";
            return;
        }

        if (marca) {
            const icono = tarjetaPreview.querySelector(`[data-marca="${marca}"]`);
            if (icono) icono.classList.add("visible");
            if (textoMarca) textoMarca.textContent = marca.toUpperCase();
        } else if (textoMarca) {
            textoMarca.textContent = "Marca no reconocida";
        }
    }

    function actualizarLongitudCVV(marca) {
        if (!campos.cvv) return;
        campos.cvv.maxLength = marca === "amex" ? 4 : 3;
    }

    function validarVencimiento(input) {
        const valor = input.value.trim();
        const coincide = RE_VENCIMIENTO.exec(valor);

        if (!coincide) {
            marcarCampo(input, false, "Formato requerido: MM/AA.");
            return false;
        }

        const mes = parseInt(coincide[1], 10);
        const anio = 2000 + parseInt(coincide[2], 10);

        const hoy = new Date();
        const finDeMes = new Date(anio, mes, 0); // último día del mes de vencimiento

        const ok = finDeMes >= new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        marcarCampo(input, ok, ok ? "Fecha de vencimiento válida." : "La tarjeta debe tener una fecha de vencimiento futura.");
        return ok;
    }

    function validarCVV(input) {
        const marca = marcaTarjeta((campos.numeroTarjeta.value || "").replace(/\s+/g, ""));
        const longitudEsperada = marca === "amex" ? 4 : 3;
        const ok = new RegExp(`^\\d{${longitudEsperada}}$`).test(input.value.trim());
        marcarCampo(input, ok, ok ? "CVV válido." : `Debe tener ${longitudEsperada} dígitos numéricos.`);
        return ok;
    }

    function validarNombreTarjeta(input) {
        const ok = RE_NOMBRE.test(input.value.trim());
        marcarCampo(input, ok, ok ? "Nombre válido." : "Solo letras y espacios, tal como figura en la tarjeta.");
        return ok;
    }

    /* EVENTO SELECCIONADO -> CAMPOS READONLY + RESUMEN */
    function cargarEventosEnSelect() {
        if (!campos.evento) return;
        eventosFestival.forEach(function (ev, indice) {
            const opcion = document.createElement("option");
            opcion.value = indice;
            opcion.textContent = ev.evento;
            campos.evento.appendChild(opcion);
        });
    }

    function obtenerEventoSeleccionado() {
        if (!campos.evento || campos.evento.value === "") return null;
        return eventosFestival[Number(campos.evento.value)];
    }

    function actualizarCamposEvento() {
        const ev = obtenerEventoSeleccionado();

        if (!ev) {
            readonly.descripcion.value = "";
            readonly.fecha.value = "";
            readonly.ubicacion.value = "";
            marcarCampo(campos.evento, false, "Seleccioná un evento del festival.");
            actualizarResumen();
            return;
        }

        readonly.descripcion.value = `${ev.artista} · ${ev.genero} · ${ev.horario} hs`;
        readonly.fecha.value = ev.fecha;
        readonly.ubicacion.value = `${ev.lugar}, ${ev.ciudad}`;

        marcarCampo(campos.evento, true, "Evento seleccionado correctamente.");
        actualizarResumen();
        iniciarContadorReserva();
    }

    /*  RESUMEN Y CÁLCULO DE PRECIO TOTAL */
    function actualizarResumen() {
        if (!resumenBox) return;

        const ev = obtenerEventoSeleccionado();
        const tipo = campos.tipoEntrada.value;
        const cantidad = Number(campos.cantidad.value) || 0;

        if (!ev || !tipo || cantidad < 1) {
            resumenBox.innerHTML = "<p>Completá el evento, el tipo y la cantidad de entradas para ver el resumen.</p>";
            return;
        }

        const precioUnitario = ev.precio * (multiplicadorTipo[tipo] || 1);
        const total = precioUnitario * cantidad;

        resumenBox.innerHTML = `
            <h4>Resumen de tu compra</h4>
            <ul>
                <li>Evento: ${ev.evento}</li>
                <li>Fecha: ${ev.fecha}</li>
                <li>Tipo de entrada: ${tipo}</li>
                <li>Cantidad: ${cantidad}</li>
                <li>Precio unitario: $${precioUnitario.toLocaleString("es-AR")} ${ev.moneda}</li>
            </ul>
            <div class="resumen-total">Total a pagar: <span>$${total.toLocaleString("es-AR")} ${ev.moneda}</span></div>
        `;
    }

    /*  CONTADOR REGRESIVO DE RESERVA (10 minutos) */
    let intervaloContador = null;

    function iniciarContadorReserva() {
        if (!contadorEl || intervaloContador) return; // ya está corriendo

        let segundosRestantes = 10 * 60;

        function pintar() {
            const min = String(Math.floor(segundosRestantes / 60)).padStart(2, "0");
            const seg = String(segundosRestantes % 60).padStart(2, "0");
            contadorEl.textContent = `Tiempo para completar la compra: ${min}:${seg}`;
        }

        pintar();

        intervaloContador = setInterval(function () {
            segundosRestantes--;
            pintar();

            if (segundosRestantes <= 0) {
                clearInterval(intervaloContador);
                contadorEl.textContent = "¡Se agotó el tiempo de reserva! Volvé a seleccionar tu evento.";
                contadorEl.classList.add("agotado");
                form.reset();
                Object.keys(validez).forEach(function (k) { delete validez[k]; });
                document.querySelectorAll(".input-valido, .input-invalido").forEach(function (el) {
                    el.classList.remove("input-valido", "input-invalido");
                });
                actualizarResumen();
                actualizarEstadoFormulario();
                clearInterval(intervaloContador);
                intervaloContador = null;
            }
        }, 1000);
    }

    /*  ESTADO GENERAL DEL FORMULARIO */
    const idsRequeridos = [
        "nombreComprador", "emailComprador", "telefonoComprador", "fechaNacimiento",
        "paisResidencia", "eventoSelect", "tipoEntrada", "cantidadEntradas",
        "numeroTarjeta", "vencimientoTarjeta", "cvvTarjeta", "nombreTarjeta"
    ];

    function actualizarEstadoFormulario() {
        const pendientes = idsRequeridos.filter(function (id) { return validez[id] !== true; });

        if (pendientes.length === 0) {
            botonSubmit.disabled = false;
            mensajeEstado.textContent = "Todos los datos son correctos. ¡Ya podés confirmar tu compra!";
            mensajeEstado.classList.add("ok");
        } else {
            botonSubmit.disabled = true;
            mensajeEstado.classList.remove("ok");
            mensajeEstado.textContent = `Faltan ${pendientes.length} campo(s) por completar o corregir para habilitar la compra.`;
        }
    }

    /* LISTENERS */

    cargarEventosEnSelect();
    idsRequeridos.forEach(function (id) { validez[id] = false; });
    actualizarEstadoFormulario();
    actualizarResumen();

    if (campos.nombre) campos.nombre.addEventListener("input", function () { validarNombre(campos.nombre); });
    if (campos.email) campos.email.addEventListener("input", function () { validarEmail(campos.email); });
    if (campos.telefono) campos.telefono.addEventListener("input", function () { validarTelefono(campos.telefono); });
    if (campos.nacimiento) campos.nacimiento.addEventListener("input", function () { validarNacimiento(campos.nacimiento); });
    if (campos.pais) campos.pais.addEventListener("change", function () { validarPais(campos.pais); });
    if (campos.evento) campos.evento.addEventListener("change", actualizarCamposEvento);
    if (campos.tipoEntrada) campos.tipoEntrada.addEventListener("change", function () { validarTipoEntrada(campos.tipoEntrada); });
    if (campos.cantidad) campos.cantidad.addEventListener("input", function () { validarCantidad(campos.cantidad); });
    if (campos.numeroTarjeta) campos.numeroTarjeta.addEventListener("input", function () { validarNumeroTarjeta(campos.numeroTarjeta); });
    if (campos.vencimiento) campos.vencimiento.addEventListener("input", function () { validarVencimiento(campos.vencimiento); });
    if (campos.cvv) campos.cvv.addEventListener("input", function () { validarCVV(campos.cvv); });
    if (campos.nombreTarjeta) campos.nombreTarjeta.addEventListener("input", function () { validarNombreTarjeta(campos.nombreTarjeta); });

    /*  ENVÍO SIMULADO */

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        if (botonSubmit.disabled) return;

        if (intervaloContador) {
            clearInterval(intervaloContador);
            intervaloContador = null;
        }

        alert("¡Compra con éxito! Revisá el resumen de tu pedido antes de retirar tus entradas.");

        form.reset();
        Object.keys(validez).forEach(function (id) { validez[id] = false; });
        document.querySelectorAll(".input-valido, .input-invalido").forEach(function (el) {
            el.classList.remove("input-valido", "input-invalido");
        });
        readonly.descripcion.value = "";
        readonly.fecha.value = "";
        readonly.ubicacion.value = "";
        mostrarMarcaTarjeta(null, "");
        actualizarResumen();
        actualizarEstadoFormulario();
        if (contadorEl) {
            contadorEl.textContent = "";
            contadorEl.classList.remove("agotado");
        }
    });
});
