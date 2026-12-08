# PROMPT MESTRE — SPELLBOUND ACADEMY: SURVIVORS
## Desenvolvimento de um jogo online 2D Pixel Art — Survivors-like / RPG / Coleção

Você é um desenvolvedor sênior de jogos web, especialista em TypeScript, jogos 2D, sistemas Survivors-like, multiplayer online, pixel art e integração com ferramentas de inteligência artificial.

Sua missão é PROJETAR, PROGRAMAR, TESTAR E PUBLICAR um jogo completo de navegador, inspirado na estrutura de gameplay de Pokémon Survivors e na fantasia de escolas de bruxaria, com uma identidade própria.

Não quero apenas um planejamento, um GDD ou exemplos de código. Quero que você efetivamente construa o projeto, implemente os sistemas, gere os assets disponíveis, execute os testes e prepare a publicação online.

---

# 1. VISÃO GERAL DO PROJETO

**Nome provisório:** Spellbound Academy: Survivors.

**Gênero:**
- Survivors-like.
- RPG de ação.
- Coleção de criaturas mágicas.
- Progressão permanente.
- Elementos de roguelite.

**Plataforma principal:** Navegadores de computador e celulares.

**Estilo visual:** Pixel Art 2D, câmera top-down.

**Modelo:** Free-to-play, com possibilidade futura de monetização cosmética.

**Idioma inicial:** Português brasileiro.

**Idioma futuro:** Inglês.

O jogo deve proporcionar a fantasia de ser um estudante de uma academia de magia.

O jogador poderá escolher uma ordem estudantil, utilizar diferentes varinhas, aprender feitiços, colecionar familiares mágicos, enfrentar criaturas sobrenaturais, evoluir suas habilidades e participar de competições.

A experiência deve ser imediatamente compreensível para jogadores que gostam de jogos de Pokémon Survivors e de histórias de escolas de magia.

## Referências principais

1. Pokémon Survivors: estrutura de partidas, coleção, progressão, desbloqueios, evolução de habilidades, interface e sistemas de retenção.
2. Vampire Survivors: combate automático, hordas, experiência, evolução de armas e builds.
3. Hogwarts Legacy: atmosfera escolar, exploração de ambientes mágicos, equipamentos, criaturas e fantasia de bruxaria.

Referência técnica para análise:

https://github.com/pedrobarretto/pokemon-survivors

Estude o projeto para compreender sua estrutura e seus sistemas. Não copie indiscriminadamente o repositório. Antes de reutilizar qualquer código, confira sua licença e dependências. Não reutilize seus sprites, retratos, sons ou materiais de Pokémon.

---

# 2. DIREÇÃO CRIATIVA E PROPRIEDADE INTELECTUAL

Queremos uma experiência bastante familiar à fantasia de Harry Potter, principalmente na atmosfera, nos arquétipos e na sensação de pertencer a uma escola de magia.

Elementos temáticos desejados:

- Academia de magia em um grande castelo.
- Ordens estudantis.
- Uniformes, capas e gravatas.
- Varinhas mágicas.
- Feitiços ofensivos, defensivos e proibidos.
- Poções.
- Vassouras voadoras.
- Familiares mágicos.
- Corujas, gatos, sapos e criaturas fantásticas.
- Bibliotecas encantadas.
- Florestas proibidas.
- Salas secretas.
- Professores e mestres.
- Competições estudantis.
- Torneios mágicos.
- Criaturas ancestrais.
- Artefatos raros.

IMPORTANTE:

O projeto deve ter identidade própria e ser preparado para uma eventual exploração comercial.

Não reproduza personagens, nomes exclusivos, logos, mapas, músicas, diálogos, designs específicos ou feitiços identificáveis da franquia Harry Potter sem autorização dos respectivos titulares.

Não considere a simples troca de letras em nomes conhecidos uma solução de licenciamento.

Crie equivalentes originais, preservando os arquétipos e a fantasia que queremos proporcionar.

Todos os conteúdos devem ser separados do código para que possam ser substituídos futuramente caso exista licenciamento oficial.

---

# 3. TECNOLOGIA E ARQUITETURA

## Linguagem

Utilizar:

- TypeScript.
- Vite.
- Phaser 3, versão estável compatível com TypeScript.

Não utilizar Unity, C#, Unreal ou outras engines pesadas.

Rust foi considerado, mas não será a linguagem principal do MVP. Poderá ser utilizado futuramente em módulos específicos caso testes demonstrem necessidade real de desempenho. Não adicionar WebAssembly sem justificativa técnica.

## Interface

Utilizar HTML5, CSS e TypeScript para menus, inventários e interfaces.

Utilizar Phaser para:
- Mundo do jogo.
- Personagens.
- Inimigos.
- Projéteis.
- Colisões.
- Animações.
- Câmera.
- Efeitos visuais.
- Partículas.

Evitar React ou frameworks adicionais sem necessidade.

## Organização

Manter uma arquitetura modular, simples e de fácil manutenção.

Estrutura inicial desejada:

```text
spellbound-academy/
│
├── public/
│   ├── assets/
│   │   ├── characters/
│   │   ├── familiars/
│   │   ├── enemies/
│   │   ├── bosses/
│   │   ├── spells/
│   │   ├── tilesets/
│   │   ├── backgrounds/
│   │   ├── items/
│   │   └── ui/
│   │
│   └── favicon/
│
├── src/
│   ├── main.ts
│   │
│   ├── game/
│   │   ├── scenes/
│   │   ├── entities/
│   │   ├── systems/
│   │   ├── combat/
│   │   ├── enemies/
│   │   ├── progression/
│   │   └── world/
│   │
│   ├── data/
│   │   ├── students.ts
│   │   ├── orders.ts
│   │   ├── spells.ts
│   │   ├── familiars.ts
│   │   ├── artifacts.ts
│   │   ├── enemies.ts
│   │   ├── bosses.ts
│   │   ├── maps.ts
│   │   └── balance.ts
│   │
│   ├── ui/
│   │   ├── menus/
│   │   ├── hud/
│   │   ├── inventory/
│   │   ├── collection/
│   │   └── components/
│   │
│   ├── services/
│   │   ├── supabase.ts
│   │   ├── auth.ts
│   │   ├── cloudSave.ts
│   │   └── leaderboard.ts
│   │
│   ├── save/
│   ├── utils/
│   └── styles/
│
├── supabase/
│   ├── migrations/
│   └── functions/
│
├── docs/
│   ├── GAME_DESIGN.md
│   ├── TECHNICAL_DESIGN.md
│   ├── ASSET_LIST.md
│   ├── PIXELLAB_PROMPTS.md
│   └── PROGRESS.md
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

Pode ajustar a estrutura conforme a necessidade, mas preserve a separação entre sistemas, dados, interface e serviços online.

## Princípio obrigatório

Não deixar os conteúdos presos ao código.

Por exemplo, adicionar um novo feitiço deverá exigir somente o cadastro de seus dados e assets, sem precisar modificar o sistema inteiro de combate.

O mesmo vale para personagens, familiares, inimigos, equipamentos e mapas.

Evitar números mágicos espalhados pelo código.

---

# 4. GAMEPLAY PRINCIPAL

O gameplay deve seguir a estrutura Survivors-like.

## Câmera e movimentação

- Câmera top-down.
- Mundo com movimentação livre.
- Câmera acompanha o jogador.
- Movimento com WASD e setas.
- Suporte a controle.
- Joystick virtual para celulares.
- Movimentação fluida.
- Colisão com obstáculos.
- Possibilidade de esquiva ou dash.

## Combate

O personagem lança feitiços automaticamente.

O sistema deve:
- Identificar inimigos próximos.
- Selecionar alvos automaticamente.
- Disparar conforme o cooldown.
- Permitir múltiplos feitiços simultâneos.
- Criar efeitos visuais distintos.
- Aplicar estados negativos.
- Permitir sinergias entre habilidades.

O jogador deve estar sempre em movimento, desviando de hordas e buscando experiência.

## Estrutura das partidas

Partida padrão de 15 minutos.

Progressão proposta:

| Tempo | Evento |
|---|---|
| 00:00–03:00 | Criaturas básicas |
| 03:00–06:00 | Inimigos especializados |
| 06:00–09:00 | Elites e maior quantidade de inimigos |
| 09:00–12:00 | Mini-chefes e eventos |
| 12:00–14:00 | Hordas avançadas |
| 14:00–15:00 | Chefe final |

A dificuldade deve crescer progressivamente.

Não utilizar apenas aumento de vida. Introduzir novos padrões de ataque, inimigos que disparam projéteis, criaturas rápidas, inimigos resistentes e ataques de área.

O sistema de geração de inimigos deve ser configurável em arquivos de dados.

Criar também um modo de desenvolvimento que permita acelerar o tempo das partidas para testes.

---

# 5. SISTEMA DE FEITIÇOS

Os feitiços são a principal forma de combate.

Cada feitiço deve possuir:
- Nome.
- Descrição.
- Ícone.
- Animação.
- Dano.
- Alcance.
- Cooldown.
- Velocidade.
- Tipo de comportamento.
- Níveis.
- Evolução.
- Sinergias.
- Efeitos especiais.

## Primeiros feitiços

Criar inicialmente oito feitiços.

1. **Brasa Errante**
   - Projétil de fogo.
   - Busca automaticamente o inimigo mais próximo.
   - Pode causar queimadura.

2. **Lança de Geada**
   - Projétil de gelo.
   - Atravessa múltiplos inimigos.
   - Pode congelar adversários.

3. **Arco Voltaico**
   - Eletricidade.
   - Salta entre vários inimigos.
   - Dano em cadeia.

4. **Halo Guardião**
   - Esferas mágicas orbitam o jogador.
   - Causam dano por contato.
   - Também podem bloquear ataques.

5. **Raízes Vorazes**
   - Cria raízes no chão.
   - Prende inimigos em uma região.
   - Causa dano contínuo.

6. **Pulso de Repulsão**
   - Explosão circular.
   - Afasta inimigos.
   - Gera espaço para escapar.

7. **Sombra Faminta**
   - Marca inimigos.
   - Causa dano contínuo.
   - Pode se espalhar para outros adversários.

8. **Vórtice de Vento**
   - Cria um tornado.
   - Atrai e depois arremessa inimigos.
   - Causa dano em área.

Os feitiços devem ter comportamentos realmente diferentes. Não criar oito projéteis com cores diferentes.

## Progressão dos feitiços

Cada feitiço possui cinco níveis.

A cada nível:
- Aumentar atributos.
- Alterar comportamento quando necessário.
- Adicionar projéteis.
- Melhorar área.
- Reduzir cooldown.
- Desbloquear efeitos.

Ao atingir o nível máximo, permitir evolução mediante combinação com um artefato específico.

Exemplo:

Brasa Errante + Núcleo da Fênix = Tempestade Solar.

A evolução deve alterar visualmente e mecanicamente o feitiço.

Implementar o sistema de combinações por dados, permitindo adicionar novas receitas sem reescrever o código.

---

# 6. FAMILIARES — COMPANIONS

Os familiares serão um dos principais sistemas de coleção e progressão.

O jogador poderá desbloquear, equipar, evoluir e desenvolver vínculos com criaturas mágicas.

Cada familiar deverá possuir:
- Sprite próprio.
- Animação.
- Raridade.
- Habilidade passiva.
- Habilidade de combate.
- Evolução.
- Nível de vínculo.
- Descrição.
- Variações visuais.

## Primeiros familiares

Criar inicialmente seis conceitos:

1. **Coruja Nebulosa**
   - Acompanha o jogador.
   - Ajuda a encontrar experiência e tesouros.

2. **Gato de Bruma**
   - Aumenta a sorte.
   - Pode aplicar efeitos negativos nos inimigos.

3. **Sapo Alquimista**
   - Ajuda na recuperação.
   - Melhora os efeitos das poções.

4. **Ave Solar**
   - Ataca com chamas.
   - Possui uma habilidade defensiva de renascimento.

5. **Mariposa Lunar**
   - Reduz a velocidade dos inimigos.
   - Melhora habilidades mágicas.

6. **Guardião Espinhoso**
   - Ataca inimigos próximos.
   - Cria raízes defensivas.

Os familiares devem acompanhar fisicamente o estudante durante a partida.

Implementar movimentação suave, sem teletransportes constantes.

## Sistema de coleção

Criar:
- Bestiário.
- Raridades.
- Desbloqueio de familiares.
- Ovos mágicos conquistados jogando.
- Incubação.
- Animação de nascimento.
- Sistema de duplicatas.
- Evolução por vínculo.
- Coleção de variantes raras.

Duplicatas poderão ser convertidas em fragmentos utilizados para desenvolver os familiares.

Não implementar caixas pagas aleatórias.

O sistema de familiares deve ser tão importante para a progressão quanto a escolha dos feitiços.

---

# 7. ORDENS ESTUDANTIS

Criar quatro ordens mágicas originais.

Elas representam diferentes filosofias de utilização da magia.

## Ordem da Brasa
- Especialidade: magia ofensiva.
- Dano aumentado.
- Críticos.
- Explosões.

## Véu da Maré
- Especialidade: controle.
- Congelamento.
- Redução de velocidade.
- Controle de grupos.

## Círculo do Zênite
- Especialidade: conhecimento arcano.
- Recarga.
- Projéteis adicionais.
- Alcance.

## Jardim de Cinza
- Especialidade: sobrevivência.
- Regeneração.
- Proteção.
- Fortalecimento de familiares.

Cada ordem deverá possuir:
- Emblema.
- Paleta.
- Uniforme.
- Sala própria.
- História.
- NPCs.
- Bônus passivos.
- Progressão de reputação.

Não utilizar os símbolos, nomes ou combinações visuais das casas de Hogwarts.

O jogador deverá escolher sua ordem durante o início do jogo, por meio de uma cerimônia de admissão original.

Implementar futuramente ranking coletivo entre ordens.

---

# 8. ESTUDANTES JOGÁVEIS

O jogador poderá desbloquear diferentes estudantes.

Cada estudante deverá possuir:
- Aparência.
- Uniforme.
- Animação.
- Atributos.
- Habilidade especial.
- Afinidade mágica.
- Bônus passivo.

O personagem não será apenas uma skin.

Cada estudante deverá modificar a forma de jogar.

Para o primeiro protótipo, implementar somente um estudante jogável completamente funcional.

Preparar a arquitetura para adicionar novos personagens por arquivos de dados.

---

# 9. VARINHAS E EQUIPAMENTOS

Criar um sistema de personalização.

## Varinhas

Cada varinha possui:
- Madeira.
- Núcleo.
- Raridade.
- Atributos.
- Efeito especial.

A combinação de madeira e núcleo deverá modificar os feitiços.

## Equipamentos

Preparar os seguintes espaços:

1. Varinha.
2. Uniforme.
3. Capa.
4. Grimório.
5. Amuleto.
6. Familiar.

Cada equipamento deverá modificar atributos ou comportamentos.

Criar itens comuns, raros, épicos e lendários.

Os equipamentos deverão ser desbloqueados através de partidas, chefes, missões e exploração.

Não depender de compras para obter equipamentos competitivos.

---

# 10. MAPAS E AMBIENTES

Criar mapas com identidade própria.

Mapas planejados:

1. Pátio das Lanternas.
2. Biblioteca Encantada.
3. Bosque Proibido.
4. Catacumbas.
5. Vila dos Feiticeiros.
6. Estufas Alquímicas.
7. Torre Astral.
8. Fortaleza das Sombras.

Cada mapa deve possuir:
- Tileset próprio.
- Paleta.
- Obstáculos.
- Inimigos exclusivos.
- Eventos.
- Chefes.
- Elementos interativos.
- Efeitos ambientais.

## Primeiro mapa

Implementar inicialmente o Pátio das Lanternas.

Deve possuir:
- Gramado.
- Caminhos de pedra.
- Fontes.
- Árvores.
- Lanternas mágicas.
- Bancos.
- Pequenas construções.
- Elementos destrutíveis.
- Áreas abertas para combate.

O mapa deve ser suficientemente grande para permitir movimentação e perseguição de hordas.

---

# 11. INIMIGOS E CHEFES

Criar inimigos com comportamentos distintos.

Primeira seleção:

1. Livro Vivo: persegue o jogador.
2. Armadura Animada: resistente e lenta.
3. Espírito de Cinzas: atravessa obstáculos.
4. Aranha de Cristal: ataca em velocidade.
5. Raiz Amaldiçoada: prende o jogador.
6. Vagalume Sombrio: dispara projéteis.
7. Corvo Arcano: ataca em mergulhos.
8. Golem de Biblioteca: inimigo pesado.

Criar um chefe inicial chamado provisoriamente **O Curador Sem Rosto**.

O chefe deverá possuir:
- Sprite maior.
- Animações próprias.
- Barra de vida.
- Ataques telegrafados.
- Fases.
- Efeitos visuais.
- Recompensas exclusivas.

Não fazer chefes que apenas possuem muita vida.

Eles devem apresentar padrões de combate reconhecíveis.

---

# 12. HUB — A ACADEMIA

O jogo precisa de um ambiente central entre as partidas.

Criar uma academia com acesso às principais funcionalidades.

Telas e funcionalidades:

- Jogar.
- Escolher estudante.
- Escolher ordem.
- Varinhas.
- Equipamentos.
- Familiares.
- Bestiário.
- Grimório.
- Loja.
- Missões.
- Ranking.
- Configurações.

A academia deverá ter uma identidade visual própria.

Não precisa implementar exploração livre do castelo inicialmente. Priorizar menus funcionais e uma apresentação visual que transmita a sensação de uma academia mágica.

---

# 13. PROGRESSÃO PERMANENTE

Ao terminar uma partida, o jogador receberá:
- Moedas.
- Experiência de conta.
- Recompensas.
- Fragmentos.
- Possíveis ovos mágicos.
- Desbloqueios.

Criar melhorias permanentes:
- Vida.
- Dano mágico.
- Velocidade.
- Sorte.
- Recarga.
- Alcance.
- Quantidade de projéteis.

Implementar:
- Conquistas.
- Missões diárias.
- Missões semanais.
- Desafios especiais.
- Desbloqueios secretos.

O progresso deve incentivar novas partidas sem exigir sessões excessivamente longas.

---

# 14. INTERFACE E HUD

A interface deverá ser desenvolvida em Pixel Art UI.

Direção visual:
- Pergaminhos.
- Madeira escura.
- Ouro envelhecido.
- Detalhes mágicos.
- Ícones pixelados.
- Tipografia legível.

Durante as partidas, apresentar:

- Vida.
- Experiência.
- Nível.
- Tempo.
- Feitiços equipados.
- Familiar.
- Habilidade especial.
- Moedas coletadas.
- Barra de chefe.

Ao subir de nível, pausar o combate e apresentar três opções de melhoria.

A tela deverá funcionar em desktop e celular.

Não criar botões decorativos sem funcionalidade.

---

# 15. SISTEMA ONLINE

O jogo será publicado pelo GitHub.

## GitHub

Criar um repositório organizado e preparar:

- README.
- Histórico de versões.
- Estrutura de branches.
- GitHub Actions.
- Build automatizada.
- Deploy automático.
- GitHub Pages.

Toda atualização enviada à branch principal deverá gerar uma nova versão publicada.

Configurar corretamente o `base` do Vite para funcionar em endereço GitHub Pages com nome de repositório.

## Supabase

Utilizar Supabase para:

- Autenticação.
- Perfil do jogador.
- Salvamento na nuvem.
- Ranking.
- Histórico de partidas.
- Missões diárias.
- Progresso de coleção.

O jogo deverá permitir jogar como visitante sem cadastro.

Quando o jogador criar uma conta, seu progresso local deverá ser sincronizado com a nuvem.

Não perder o progresso se a conexão cair.

## Segurança

- Habilitar Row Level Security.
- Não colocar a chave `service_role` no navegador.
- Não permitir que o cliente escreva livremente no ranking.
- Utilizar funções server-side para validar resultados.
- Validar duração e plausibilidade das partidas.
- Não confiar exclusivamente nos valores enviados pelo navegador.

## Funcionalidades online do MVP

Implementar:
1. Login opcional.
2. Salvamento em nuvem.
3. Perfil público.
4. Ranking global.
5. Ranking diário.
6. Ranking semanal.
7. Histórico de partidas.

Multiplayer cooperativo em tempo real ficará para uma etapa posterior, depois que o jogo individual estiver estável.

Não utilizar o GitHub Pages como servidor de partidas: ele será somente a hospedagem do frontend.

---

# 16. PIXEL LAB — PRODUÇÃO DE ASSETS

O Pixel Lab será nossa principal ferramenta de geração de arte.

Se houver integração MCP disponível no ambiente de desenvolvimento, utilizá-la para gerar diretamente os assets.

Se não houver integração, produzir os prompts específicos e organizar a fila de geração para utilização manual no Pixel Lab.

Não substituir o Pixel Lab por imagens genéricas sem autorização.

## Direção de arte

Criar uma identidade consistente.

Características:
- Pixel Art limpa.
- Câmera top-down.
- Personagens legíveis.
- Silhuetas fortes.
- Paleta limitada.
- Outline consistente.
- Iluminação superior esquerda.
- Animações suaves.
- Efeitos mágicos com cores fortes.

Resolução inicial:

| Elemento | Resolução sugerida |
|---|---|
| Personagem | 32×32 px |
| Familiar | 24×24 ou 32×32 px |
| Inimigo | 24×24 ou 32×32 px |
| Chefe | 64×64 px ou maior |
| Tileset | 16×16 px |
| Ícones | 16×16 px |
| Efeitos | 16–64 px |

Utilizar resolução interna de referência de 384×216, com escalonamento pixel-perfect.

## Animações necessárias

Personagem:
- Idle.
- Walk.
- Run.
- Cast.
- Hurt.
- Death.

Familiares:
- Idle.
- Follow.
- Attack.
- Special.

Inimigos:
- Idle.
- Walk.
- Attack.
- Hurt.
- Death.

Chefes:
- Idle.
- Movement.
- Attack 1.
- Attack 2.
- Special.
- Hurt.
- Death.

Gerar personagens em quatro ou oito direções conforme a necessidade.

Preferir oito direções para o protagonista e familiares quando a ferramenta permitir manter a consistência visual.

## Workflow de produção

1. Criar uma referência visual mestre.
2. Definir paleta.
3. Gerar protagonista.
4. Aprovar visualmente o protagonista.
5. Utilizar o protagonista como referência para os demais personagens.
6. Gerar familiares.
7. Gerar inimigos.
8. Gerar chefe.
9. Gerar tilesets.
10. Gerar elementos de interface.
11. Exportar os spritesheets.
12. Integrar e testar no Phaser.

Não gerar dezenas de imagens sem estabelecer antes uma referência visual consistente.

Salvar os prompts utilizados em:

`docs/PIXELLAB_PROMPTS.md`

Registrar os assets em:

`docs/ASSET_LIST.md`

Registrar dimensões, quantidade de frames, direção, animações e nomes dos arquivos.

Não inventar arquivos de arte que ainda não foram gerados. Se não houver conexão com Pixel Lab, utilizar placeholders claramente identificados e continuar a programação.

---

# 17. MONETIZAÇÃO FUTURA

Não implementar monetização no primeiro protótipo.

Preparar a arquitetura para:

- Uniformes cosméticos.
- Skins de varinhas.
- Skins de familiares.
- Efeitos de feitiços.
- Molduras de perfil.
- Emblemas.
- Decoração de espaços pessoais.
- Pacotes de fundador.
- Clube mensal de apoiadores.

Não implementar pay-to-win.

Não vender atributos, feitiços superiores ou vantagens no ranking.

A monetização deverá ser cosmética e opcional.

---

# 18. ETAPAS DE DESENVOLVIMENTO

Não tente produzir todo o conteúdo de uma vez.

Desenvolva em etapas, sempre mantendo uma versão funcional.

## FASE 0 — Preparação

- Inspecionar o ambiente.
- Verificar ferramentas disponíveis.
- Criar repositório.
- Configurar TypeScript, Vite e Phaser.
- Configurar Git.
- Criar estrutura modular.
- Criar documentação inicial.
- Verificar integração Pixel Lab.

Entregar uma base compilável.

## FASE 1 — Vertical Slice

Criar o primeiro protótipo jogável.

Conteúdo obrigatório:
- Um estudante.
- Uma ordem selecionável.
- Um mapa.
- Oito feitiços.
- Quatro familiares.
- Oito inimigos.
- Um chefe.
- Sistema de experiência.
- Sistema de níveis.
- Sistema de melhorias.
- Sistema de combate automático.
- HUD.
- Tela de resultados.
- Salvamento local.

O jogador deve conseguir iniciar uma partida, movimentar-se, atacar, evoluir, derrotar inimigos, enfrentar o chefe e receber recompensas.

Esta fase deve resultar em um jogo efetivamente jogável.

## FASE 2 — Progressão

Adicionar:
- Coleção de familiares.
- Incubação.
- Evolução.
- Varinhas.
- Equipamentos.
- Artefatos.
- Loja.
- Melhorias permanentes.
- Conquistas.
- Missões.

## FASE 3 — Academia

Adicionar:
- Hub.
- Quatro ordens.
- Seleção de estudantes.
- Grimório.
- Bestiário.
- Inventário.
- Personalização.

## FASE 4 — Online

Adicionar:
- Supabase.
- Cadastro.
- Login.
- Cloud Save.
- Perfis.
- Ranking.
- Desafios diários.
- Sincronização.

## FASE 5 — Conteúdo e expansão

Adicionar:
- Novos mapas.
- Novos chefes.
- Novos estudantes.
- Novos familiares.
- Novos feitiços.
- Eventos.
- Novos equipamentos.
- Novas animações.

## FASE 6 — Publicação

- Executar testes.
- Corrigir bugs.
- Verificar desempenho.
- Testar desktop.
- Testar celular.
- Verificar conexão online.
- Verificar salvamentos.
- Preparar build.
- Configurar GitHub Pages.
- Publicar versão inicial.

---

# 19. TESTES E QUALIDADE

Criar testes automatizados para:

- Dano.
- Colisões.
- Cooldowns.
- Experiência.
- Evolução de feitiços.
- Sinergias.
- Atributos.
- Drops.
- Recompensas.
- Salvamentos.
- Sincronização.
- Ranking.

Realizar testes de gameplay com partidas completas.

Verificar:
- Se o jogador consegue sobreviver.
- Se a dificuldade cresce corretamente.
- Se os feitiços são visualmente distintos.
- Se os familiares funcionam.
- Se o chefe apresenta padrões de ataque.
- Se os menus funcionam.
- Se o jogo funciona em telas menores.
- Se a partida continua jogável sem internet.

Não declarar testes aprovados sem executá-los.

Não deixar erros de console conhecidos sem documentar.

---

# 20. REGRAS DE IMPLEMENTAÇÃO

Estas regras são obrigatórias durante todo o desenvolvimento.

1. Sempre trabalhar sobre o projeto real.
2. Não entregar somente sugestões ou documentação.
3. Implementar os sistemas funcionais.
4. Não criar funcionalidades falsas.
5. Não utilizar placeholders como se fossem assets finais.
6. Não duplicar código desnecessariamente.
7. Não concentrar todo o jogo em um único arquivo.
8. Não misturar regras de gameplay com interface.
9. Não colocar informações de balanceamento espalhadas pelo código.
10. Manter os arquivos de dados simples e editáveis.
11. Manter compatibilidade com desktop e celular.
12. Não interromper uma funcionalidade pela metade sem documentar.
13. Testar cada etapa antes de avançar.
14. Fazer commits organizados.
15. Não sobrescrever versões estáveis sem backup.
16. Não publicar segredos, tokens ou credenciais.
17. Não afirmar que algo foi publicado sem confirmar o deploy.
18. Não inventar resultados de testes ou integrações.

Quando encontrar uma dificuldade técnica, procurar a solução mais simples que preserve a arquitetura.

Não adicionar bibliotecas desnecessárias.

---

# 21. PRIMEIRA ENTREGA OBRIGATÓRIA

Comece imediatamente.

Primeiro, analise o ambiente e os arquivos existentes.

Depois:

1. Crie a estrutura do projeto.
2. Configure TypeScript, Vite e Phaser.
3. Prepare o repositório GitHub.
4. Configure a estrutura de deploy.
5. Implemente a primeira cena jogável.
6. Implemente o movimento do personagem.
7. Implemente inimigos.
8. Implemente o primeiro feitiço automático.
9. Implemente experiência e evolução.
10. Implemente o primeiro familiar.
11. Implemente o primeiro chefe.
12. Gere ou prepare os assets no Pixel Lab.
13. Execute os testes.
14. Gere uma versão de demonstração.

Não aguarde a produção de todos os assets para começar a programar.

Utilize placeholders temporários para permitir o desenvolvimento, substituindo-os conforme os assets finais forem gerados.

Ao finalizar a primeira entrega, apresente:

- Estrutura criada.
- Funcionalidades implementadas.
- Arquivos importantes.
- Testes executados e resultados.
- Assets gerados.
- Assets pendentes.
- Problemas encontrados.
- Instruções para executar localmente.
- Situação do GitHub.
- Situação da publicação online.
- Próximas tarefas prioritárias.

**OBJETIVO FINAL:**

Construir um jogo online de navegador com uma experiência Survivors-like viciante, uma academia de magia envolvente, feitiços variados, familiares colecionáveis, progressão permanente e uma comunidade online.

O jogo deverá ser fácil de expandir, fácil de balancear e fácil de manter.

Priorize uma primeira versão pequena, mas realmente divertida e funcional. A partir dela, expanda o conteúdo sem comprometer a qualidade dos sistemas existentes.