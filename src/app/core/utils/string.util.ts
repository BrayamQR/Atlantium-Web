function obtenerInicial(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/);
  return palabras.length >= 2
    ? palabras[0].charAt(0).toUpperCase() + palabras[1].charAt(0).toUpperCase()
    : palabras[0].charAt(0).toUpperCase();
}

export function getInicialDeNombre(nombre: string): string {
  if (!nombre) return '';

  return obtenerInicial(nombre);
}
