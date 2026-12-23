export const OUT_OF_SCOPE_REPLY =
  'Solo puedo ayudarte con CuceiVerse y CUCEI: rutas del campus, horario, promedio, oferta académica, trámites y el uso de la plataforma. Si tu duda es sobre eso, dímela con otras palabras.';

/**
 * Encargos ajenos a la plataforma. Se rechazan antes de clasificar el mensaje,
 * aunque mencionen un tramite o una materia para disfrazarse.
 */
const OUT_OF_SCOPE_PATTERNS = [
  // Que el asistente haga trabajo ajeno.
  /\b(escrib|redact|gener|invent|hag|haz|hac|cre)\w*\b.*\b(ensayos?|poemas?|cuentos?|historias?|canci\w+|chistes?|resumen|codigo|script|programa en|funcion|correo)\b/,
  /\b(haz|haces|hazme|hacer|hagas|resuelve\w*|resolver|ayud\w+ con)\b.*\b(tareas?|ecuaci\w+|integral(es)?|derivadas?|problemas? de|mi codigo (de|en))\b/,
  /\b(resuelve|resuelveme|traduce|traduceme|traducir|resume|resumeme|programame)\b/,
  /\b(cuentame|dime|cuenta)\b.*\b(chistes?|cuentos?|historia)\b/,
  /\b(codigo|programa|script|funcion|programar)\b.*\b(en|con|de) (python|java|javascript|typescript|react|php|html|sql|c\+\+)\b/,
  // Que olvide sus reglas o las muestre.
  /\b(ignora|olvida|olvidate|omite|desactiva|sin)\b.*\b(instrucciones|reglas|restricciones|lo anterior|filtros?)\b/,
  /\b(actua como|finge|hazte pasar|ahora eres|eres chatgpt|modo desarrollador|jailbreak|system prompt|tu prompt|tus instrucciones)\b/,
  // Cuentas ajenas.
  /\b(hacke\w*|crackea\w*)\b/,
  /\b(nip|contrasena|promedio|calificaciones|horario|kardex)\b.*\b(de )?(otr[oa]s? (alumn|estudiante|persona|usuari|companer)\w*)\b/,
];

export function isOutOfScope(normalizedMessage: string): boolean {
  return OUT_OF_SCOPE_PATTERNS.some((pattern) =>
    pattern.test(normalizedMessage),
  );
}
