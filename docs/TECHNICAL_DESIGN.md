# Arquitetura técnica — v0.1

## Limites dos módulos

- `src/data`: definições de oito feitiços, quatro ordens, seis conceitos de familiares
  (quatro jogáveis), oito inimigos, um estudante, chefe e constantes de balanceamento.
- `Run`: simulação TypeScript sem dependência de Phaser/DOM. Controla tempo,
  movimentação, vida, coletas, XP, familiar, resultado e filas de nível.
- `CombatSystem`: comportamentos de feitiços, projéteis, estados, zonas e sinergias.
- `EnemySystem`: geração por ondas, IA e ataques do chefe. Consome dados de inimigos.
- `choices`: gera três ofertas sem repetição; respeita seis slots e cinco níveis.
  Evoluções exigem a relíquia correspondente e são declaradas em `spells.ts`.
- `ArenaScene`: adapta estado a sprites, tiles, efeitos, teclado e controle.
- `AcademyUI`: menus/HUD HTML, diálogos, toque e ciclo academia/partida/resultado.
- `SaveStore`: validação, moeda, histórico, backups, importação/exportação e melhorias.
- `online.ts`: estado indisponível explícito. Não simula conexão nem aceita ranking.

## Relógio e determinismo

Passo máximo de simulação: 1/60 s na cena, acumulando o delta real e respeitando pausa.
Um frame grande é limitado a 100 ms para não saltar por colisões depois de suspender a aba.
Modo de desenvolvimento pode executar múltiplos passos (4×/12×).
RNG determinístico por seed. IDs de partidas usam `crypto.randomUUID` quando disponível.

Partida padrão 900 s; demonstração 180 s. Ondas usam o relógio padrão, proporcionalmente
remapeado para a demo. Chefe em 840 s/140 s respectivamente. Ao surgir o chefe,
a pressão de spawns diminui para dar espaço aos padrões telegrafados.

## Colisões e apresentação

Colisões simples de círculos contra retângulos, resolvidas em dois eixos.
Isso mantém as regras testáveis sem iniciar o renderizador; Phaser faz câmera,
sprites, animações e composição do mundo. Espírito e corvo podem ignorar sólidos.
Projéteis têm ID e conjunto de alvos já atingidos para não duplicar impactos.

Render de referência 384×216 em paisagem; 216×384 no retrato, mesma área de referência.
Nearest-neighbor, sem antialias; FIT pode usar escala fracionária em telas pequenas.
Pixel-perfect inteiro em todas as dimensões de tela ainda não é garantido.
Tiles Wang são escolhidos pelos quatro cantos, recortados pelos `bounding_box`
reais do metadata e compostos uma vez em textura, evitando milhares de objetos de cena.

Limites: 120 inimigos, 260 projéteis, 180 coletas (mesmo tipo é fundido sem perder valor),
130 efeitos transitórios. Sem física pesada ou WebAssembly. Partículas de combate são
primitivas Phaser procedurais. Números de dano podem ser desativados nas configurações.

## Salvamento

Chave `spellbound-academy.save.v1`, schema `version: 1`.
Moedas, melhorias, ordem, familiar, vínculo, estatísticas, descobertas e últimas 20 partidas.
Importação valida tipos, limites, catálogos e históricos antes de substituir o estado.
Escritas preservam o save válido anterior em `.backup`; leitura tenta esse backup se
o principal estiver corrompido e preserva o conteúdo original em `.corrupt`.
Falha de localStorage mantém sessão exportável e informa a limitação.
Recompensa é idempotente por ID de partida no histórico recente e na UI da sessão.

Não é um sistema antitrapaça: saves locais são editáveis. A fase online deve usar
servidor autoritativo de validação, RLS e resultados separados de partidas locais.
Não usar `service_role` no cliente nem tratar o teste local `dev=1` como prova de ranking.

## Publicação

Workflow GitHub Actions: Node 22.12, `npm ci`, Vitest, Chromium/Playwright, build Vite,
artefato e deploy Pages. Caminhos relativos (`base: './'`) atendem `/WizardSurvivors/`.
Arte e fontes ficam versionadas; não executar geração PixelLab na build ou no cliente.
Tokens nunca fazem parte de arquivos ou argumentos. Script de Pages consulta o
credential helper em memória quando houver credencial Git existente.

## Extensão

Novo feitiço com comportamento existente: cadastrar dados/ícone em `spells.ts`
e relíquia em `artifacts.ts`. Um comportamento inédito requer handler no combate.
Nova ordem: cadastrar bônus em `orders.ts`. Novo inimigo com IA existente:
dados, sprite e inclusão na onda. Novos mapas/estudantes exigem também seus seletores,
pois a primeira entrega oferece apenas o pátio e Lia.

Antes de evoluir o schema, introduzir migração e teste de save antigo. Evitar
alterar a chave sem migração, o que faria o jogador parecer ter perdido progresso.
