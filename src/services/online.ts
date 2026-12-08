// Configuration boundary for phase 4. Local play never waits for a network request.
export function onlineStatus() {
  return { available: false as const, message: 'O modo online chega em uma próxima etapa. Seu progresso é salvo neste navegador e pode ser exportado.' };
}
