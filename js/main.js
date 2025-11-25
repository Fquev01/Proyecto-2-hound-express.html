// REFERENCIAS DEL DOM

const form = document.getElementById("registroetiqueta");
const inputGuia = document.getElementById("Guia");
const inputOrigen = document.getElementById("Origen");
const inputDestino = document.getElementById("Destino");
const inputDestinatarios = document.getElementById("Destinatarios");
const inputFechaCreacion = document.getElementById("FechaCreacion");
const selectEstado = document.getElementById("Estado");
const flujo = ["Pendiente", "En tránsito", "Entregado"];

// Panel general
const totalGuiasDOM = document.getElementById("Totalguias");
const guiasTransitoDOM = document.getElementById("guiastransito");
const guiasEntregadasDOM = document.getElementById("guiasentregadas");

// Elementos opcionales para lista e historial (solo existen en Listadeguias)
const contenedorGuias = document.getElementById("contenedorGuias");
const modal = document.getElementById("modalHistorial");
const modalContenido = document.getElementById("listaHistorial");

// LOCALSTORAGE

let guias = JSON.parse(localStorage.getItem("guias")) || [];

// Al cargar:
actualizarPanelGeneral();
if (contenedorGuias) mostrarGuias();

// REGISTRO DE GUÍAS

form?.addEventListener("submit", function (e) {
    e.preventDefault();

    if (
        inputGuia.value.trim() === "" ||
        inputOrigen.value.trim() === "" ||
        inputDestino.value.trim() === "" ||
        inputDestinatarios.value.trim() === "" ||
        inputFechaCreacion.value.trim() === "" ||
        selectEstado.value.trim() === ""
    ) {
        mostrarAlerta("Todos los campos son obligatorios.");
        return;
    }

    if (guias.some(g => g.numero === inputGuia.value.trim())) {
        mostrarAlerta("El número de guía ya existe.");
        return;
    }

    const nuevaGuia = {
        numero: inputGuia.value.trim(),
        origen: inputOrigen.value.trim(),
        destino: inputDestino.value.trim(),
        destinatarios: inputDestinatarios.value.trim(),
        fechaCreacion: inputFechaCreacion.value.trim(),
        estado: selectEstado.value.trim(),
        historial: [
            {
                estado: selectEstado.value.trim(),
                fecha: new Date().toLocaleString(),
            },
        ],
    };

    guias.push(nuevaGuia);
    localStorage.setItem("guias", JSON.stringify(guias));

    form.reset();
    actualizarPanelGeneral();

    mostrarAlerta("Guía registrada correctamente ✔", "success");
});

// ALERTAS

function mostrarAlerta(mensaje, tipo = "error") {
    let div = document.createElement("div");
    div.textContent = mensaje;
    div.style.padding = "10px";
    div.style.marginTop = "10px";
    div.style.borderRadius = "8px";
    div.style.fontWeight = "bold";
    div.style.textAlign = "center";

    if (tipo === "error") {
        div.style.background = "#ffcccc";
        div.style.color = "#b00000";
        div.style.border = "1px solid red";
    } else {
        div.style.background = "#ccffe0";
        div.style.color = "#007a33";
        div.style.border = "1px solid #00a34f";
    }

    form?.appendChild(div);

    setTimeout(() => div.remove(), 3000);
}

// PANEL ESTADO GENERAL

function actualizarPanelGeneral() {
    const total = guias.length;
    const transito = guias.filter(g => g.estado.toLowerCase() === "en transito" || g.estado.toLowerCase() === "en tránsito").length;
    const entregadas = guias.filter(g => g.estado.toLowerCase() === "entregado" || g.estado.toLowerCase() === "entregada").length;

    const activas = total - entregadas;

    if (totalGuiasDOM) totalGuiasDOM.textContent = activas;
    if (guiasTransitoDOM) guiasTransitoDOM.textContent = transito;
    if (guiasEntregadasDOM) guiasEntregadasDOM.textContent = entregadas;
}

// LISTA DE GUÍAS (Listadeguias.html)

function mostrarGuias() {
    if (!contenedorGuias) return;

    contenedorGuias.innerHTML = "";

    guias.forEach((g, index) => {
        const div = document.createElement("div");
        div.className = "guia-card";

        div.innerHTML = `
            <p><b>N° Guía:</b> ${g.numero}</p>
            <p><b>Origen:</b> ${g.origen}</p>
            <p><b>Destino:</b> ${g.destino}</p>
            <p><b>Estado actual:</b> ${g.estado}</p>

            <button class="btn-actualizar" onclick="actualizarEstado(${index})">
                Actualizar Estado
            </button>

            <button class="btn-historial" onclick="verHistorial(${index})">
                Ver Historial
            </button>
        `;

        contenedorGuias.appendChild(div);
    });
}

// AVANZAR ESTADO

function actualizarEstado(index) {
    let guia = guias[index];

    let actual = flujo.indexOf(guia.estado);

    if (actual === -1 || actual === flujo.length - 1) {
        alert("Esta guía ya llegó a su estado final: ENTREGADO.");
        return;
    }

    let nuevoEstado = flujo[actual + 1];

    guia.estado = nuevoEstado;
    guia.historial.push({
        estado: nuevoEstado,
        fecha: new Date().toLocaleString(),
    });

    localStorage.setItem("guias", JSON.stringify(guias));

    actualizarPanelGeneral();
    mostrarGuias();
}

// HISTORIAL EN MODAL

function verHistorial(index) {
    if (!modal || !modalContenido) return;

    modalContenido.innerHTML = "";

    guias[index].historial.forEach(evento => {
        let li = document.createElement("li");
        li.textContent = `${evento.estado} — ${evento.fecha}`;
        modalContenido.appendChild(li);
    });

    modal.style.display = "flex";
}

// CERRAR MODAL

function cerrarModal() {
    if (modal) modal.style.display = "none";
}
