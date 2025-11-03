export const PatternsUtil = {
  /** Solo números */
  NUMBERS: '^[0-9]+$',

  /** Solo letras (sin espacios ni acentos) */
  LETTERS: '^[A-Za-z]+$',

  /** Letras y espacios (para nombres, apellidos, etc.) */
  LETTERS_AND_SPACES: '^[A-Za-zÁÉÍÓÚáéíóúñÑ\\s]+$',

  /** Email estándar */
  EMAIL: '^[\\w.-]+@([\\w-]+\\.)+[\\w-]{2,}$',

  /** Solo texto alfanumérico (letras y números sin espacios ni símbolos) */
  ALPHANUMERIC: '^[A-Za-z0-9]+$',

  /** Texto alfanumérico con espacios */
  ALPHANUMERIC_AND_SPACES: '^[A-Za-z0-9ÁÉÍÓÚáéíóúñÑ\\s]+$',

  /** Contraseña segura: al menos una mayúscula, una minúscula y un número */
  STRONG_PASSWORD: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$',

  /** Decimal positivo (permite punto o coma) */
  DECIMAL: '^[0-9]+([.,][0-9]+)?$',
};
