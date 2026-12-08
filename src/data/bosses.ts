export const BOSSES = [{
  id: 'curator', name: 'O Curador Sem Rosto',
  description: 'Guardião dos livros que a academia preferiu esquecer.',
  phases: [
    { threshold: 1, name: 'O arquivo desperta', attacks: ['circle', 'ring'] },
    { threshold: 0.5, name: 'Páginas do esquecimento', attacks: ['circle', 'ring', 'triple-circle'] },
  ],
  reward: 'Fragmentos do Arquivo',
}];
