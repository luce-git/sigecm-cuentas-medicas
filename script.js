// NAVEGACIÓN ENTRE LAS VISTAS
const enlaces = document.querySelectorAll(".menu nav a");
const vistas = document.querySelectorAll(".vista");

enlaces.forEach(enlace => {
    enlace.addEventListener("click", function(event) {
        event.preventDefault();

        const destino = this.dataset.vista;

        vistas.forEach(vista => {
            vista.classList.remove("activa");
        });

        enlaces.forEach(item => {
            item.classList.remove("activo");
        });

        document.getElementById(destino).classList.add("activa");
        this.classList.add("activo");
    });
});


// REGISTRO DE FACTURAS
const formulario = document.querySelector(".formulario");
const botonRegistro = formulario.querySelector("button");

botonRegistro.addEventListener("click", function() {

    const campos = formulario.querySelectorAll("input");

    const numero = campos[0].value.trim();
    const prestador = campos[1].value.trim();
    const fecha = campos[2].value;
    const valor = campos[3].value;

    if (!numero || !prestador || !fecha || !valor) {
        alert("Por favor, completa todos los campos.");
        return;
    }

    const tabla = document.querySelector("#facturas table tbody");

    // Evitar registrar dos veces el mismo número
    const facturaDuplicada = Array.from(tabla.querySelectorAll("tr")).some(fila =>
        fila.cells[0].textContent.trim().toLowerCase() === numero.toLowerCase()
    );

    if (facturaDuplicada) {
        alert("Esta factura ya se encuentra registrada.");
        return;
    }

    const fila = document.createElement("tr");

    const valorFormato = Number(valor).toLocaleString("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });

    [numero, prestador, valorFormato, "Pendiente"].forEach(texto => {
        const celda = document.createElement("td");
        celda.textContent = texto;
        fila.appendChild(celda);
    });

    tabla.appendChild(fila);

    // Mostrar también en el panel principal
    const tablaInicio = document.querySelector("#inicio table tbody");
    tablaInicio.appendChild(fila.cloneNode(true));

    // Actualizar indicadores
    const total = tabla.querySelectorAll("tr").length + 123;

    document.querySelectorAll("#total-facturas, #total-reportes")
        .forEach(indicador => {
            indicador.textContent = total;
        });

    const pendientes = document.querySelector("#cuentas-pendientes");

    if (pendientes) {
        pendientes.textContent = Number(pendientes.textContent) + 1;
    }

    // Agregar la nueva factura al selector de glosas
    agregarFacturaAlSelector(numero);

    formulario.reset();

    alert("Factura registrada correctamente.");
});


// SELECTOR DE FACTURAS PARA LAS GLOSAS
const selectorFactura = document.querySelector("#factura-glosa");

function agregarFacturaAlSelector(numero) {

    const existe = Array.from(selectorFactura.options).some(opcion =>
        opcion.value.toLowerCase() === numero.toLowerCase()
    );

    if (!existe) {
        const opcion = document.createElement("option");
        opcion.value = numero;
        opcion.textContent = numero;
        selectorFactura.appendChild(opcion);
    }
}

// Cargar las facturas que ya están registradas
const facturasExistentes = document.querySelectorAll(
    "#facturas table tbody tr"
);

facturasExistentes.forEach(fila => {
    const numero = fila.cells[0].textContent.trim();
    agregarFacturaAlSelector(numero);
});


// SELECTOR DE CÓDIGOS DE GLOSA
const selectorCodigo = document.querySelector("#codigo-glosa");
const descripcionGlosa = document.querySelector("#descripcion-glosa");

// Cargar los códigos desde el catálogo
if (window.catalogoGlosas) {

    window.catalogoGlosas.forEach(glosa => {
        const opcion = document.createElement("option");
        opcion.value = glosa.codigo;
        opcion.textContent = glosa.codigo + " - " + glosa.nombre;
        selectorCodigo.appendChild(opcion);
    });

} else {
    console.error("No se encontró el catálogo de glosas.");
}

// Mostrar la descripción al seleccionar un código
selectorCodigo.addEventListener("change", function() {

    const codigoSeleccionado = this.value;

    const glosaSeleccionada = window.catalogoGlosas?.find(glosa =>
        glosa.codigo === codigoSeleccionado
    );

    descripcionGlosa.value = glosaSeleccionada
        ? glosaSeleccionada.descripcion
        : "";
});


// REGISTRO DE NUEVAS GLOSAS
const formularioGlosa = document.querySelector(".formulario-glosa");
const botonGlosa = formularioGlosa.querySelector("button");

botonGlosa.addEventListener("click", function() {

    const factura = selectorFactura.value;
    const codigo = selectorCodigo.value;
    const descripcion = descripcionGlosa.value;
    const fecha = document.querySelector("#fecha-glosa").value;

    if (!factura || !codigo || !descripcion || !fecha) {
        alert("Por favor, completa todos los campos.");
        return;
    }

    // Crear una nueva fila
    const tablaGlosas = document.querySelector("#tabla-glosas");
    const fila = document.createElement("tr");

    const fechaFormato = fecha.split("-").reverse().join("/");

    [factura, codigo + " - " + descripcion, fechaFormato, "Pendiente"]
        .forEach(texto => {
            const celda = document.createElement("td");
            celda.textContent = texto;
            fila.appendChild(celda);
        });

    tablaGlosas.appendChild(fila);

    formularioGlosa.reset();

    alert("Glosa registrada correctamente.");
});