import type { OrderDefinition } from './types';
export const ORDERS: OrderDefinition[] = [
  { id: 'ember', name: 'Ordem da Brasa', icon: '✹', color: '#e9a276', philosophy: 'A coragem acende caminhos.', bonus: '+12% de dano mágico', damage: 1.12, cooldown: 1, speed: 1, regen: 0, control: 1 },
  { id: 'tide', name: 'Véu da Maré', icon: '≋', color: '#83c2c7', philosophy: 'Toda corrente encontra seu curso.', bonus: '+40% de duração de controle', damage: 1, cooldown: 1, speed: 1, regen: 0, control: 1.4 },
  { id: 'zenith', name: 'Círculo do Zênite', icon: '✧', color: '#b8a0dc', philosophy: 'Conhecer é transformar.', bonus: '−12% de recarga dos feitiços', damage: 1, cooldown: 0.88, speed: 1, regen: 0, control: 1 },
  { id: 'ash', name: 'Jardim de Cinza', icon: '❧', color: '#a5bd88', philosophy: 'Mesmo das cinzas, a vida retorna.', bonus: '+0,7 de regeneração por segundo', damage: 1, cooldown: 1, speed: 1, regen: 0.7, control: 1 },
];
