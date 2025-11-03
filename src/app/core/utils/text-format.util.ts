/**
 * Convierte la primera letra de cada palabra en mayúscula
 * y el resto en minúscula.
 * Ejemplo: "aDMIN general del SISTEMA" → "Admin General Del Sistema"
 */
export function capitalizeTextAuto(text: string): string {
  if (!text) return '';
  const lowerText = text.toLowerCase().trim();
  const words = lowerText.split(/\s+/); // Maneja múltiples espacios
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/**
 * Convierte todo el texto a minúsculas.
 * Ejemplo: "ADMIN" → "admin"
 */
export function toLowerCaseText(text: string): string {
  return text ? text.toLowerCase() : '';
}

/**
 * Convierte todo el texto a mayúsculas.
 * Ejemplo: "admin general" → "ADMIN GENERAL"
 */
export function toUpperCaseText(text: string): string {
  return text ? text.toUpperCase() : '';
}
