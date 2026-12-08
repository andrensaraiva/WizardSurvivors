import type { FamiliarDefinition } from './types';
export const FAMILIARS: FamiliarDefinition[] = [
  { id: 'owl', name: 'Coruja Nebulosa', icon: '◉', color: 0xb8aad8, rarity: 'Incomum', description: 'Uma pequena guardiã das noites da academia. Vê tesouros onde outros veem sombras.', passive: '+22 de alcance de coleta', power: 7, unlock: 0 },
  { id: 'cat', name: 'Gato de Bruma', icon: '♠', color: 0xa49cce, rarity: 'Raro', description: 'Silencioso como a névoa. Suas garras deixam uma maldição passageira.', passive: '+20% de moedas; ataques amaldiçoam', power: 8, unlock: 1 },
  { id: 'toad', name: 'Sapo Alquimista', icon: '♣', color: 0x93b782, rarity: 'Incomum', description: 'Carrega um pequeno frasco de orvalho. Nunca deixa um amigo para trás.', passive: '+0,6 de regeneração por segundo', power: 5, unlock: 2 },
  { id: 'solar', name: 'Ave Solar', icon: '✹', color: 0xeeb56b, rarity: 'Épico', description: 'Uma centelha com asas. Seu canto pode trazer você de volta à batalha.', passive: 'Renasça uma vez com 40% da vida', power: 12, unlock: 3 },
  { id: 'moth', name: 'Mariposa Lunar', icon: '❋', color: 0xb5d6e0, rarity: 'Raro', description: 'Seu pólen prateado parece suspender o tempo.', passive: 'Conceito planejado: lentidão e magia', power: 6, unlock: 99 },
  { id: 'thorn', name: 'Guardião Espinhoso', icon: '❧', color: 0x9bb17f, rarity: 'Raro', description: 'Um broto ancestral que aprendeu a caminhar.', passive: 'Conceito planejado: raízes defensivas', power: 10, unlock: 99 },
];
