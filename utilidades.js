function normalizarTexto(texto) {
  return texto.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/gi, "");
}

function identificarIntencionYTipo(palabrasClave) {
  const intenciones = ["venta", "alquiler", "comprar", "vender", "alquilar", "alquilo"];
  const tipos = ["casa", "departamento", "dpto", "terreno", "local", "oficina"];
  const ubicaciones = ["asuncion", "luque", "san lorenzo", "lambare", "fernando", "mariano", "ciudad del este"];

  let intencion = palabrasClave.find(p => intenciones.includes(p));
  if (intencion === "comprar" || intencion === "vender") intencion = "venta";
  if (["alquilar", "alquilo"].includes(intencion)) intencion = "alquiler";

  let tipo = palabrasClave.find(p => tipos.includes(p));
  if (tipo === "dpto") tipo = "departamento";

  let ubicacion = palabrasClave.find(p => ubicaciones.includes(p));
  let palabrasFiltradas = palabrasClave.filter(p => ![intencion, tipo, ubicacion].includes(p));

  return { intencion, tipo, ubicacion, palabrasFiltradas };
}
