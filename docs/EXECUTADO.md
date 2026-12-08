# Executado — registro de continuidade

## Sessão de 08/12/2026 — primeira entrega

### Ambiente encontrado

- Pasta vazia, apenas `.git`; branch `main` ainda sem commits.
- Origin existente: `https://github.com/andrensaraiva/WizardSurvivors.git`.
- Node 22.12.0, npm 10.9.0. `gh` não instalado.
- PowerShell bloqueia `npm.ps1`; usar `npm.cmd` / `npx.cmd` sem mudar a política global.
- PixelLab MCP disponível. Nenhuma chave de Supabase fornecida.
- Referência Pokémon Survivors consultada: código MIT, assets excluídos dessa licença.
  Implementação e conteúdo deste projeto são originais; nenhum código ou asset foi copiado.

### Implementado até esta revisão

- Documentos separados de planejamento/execução, pedido original preservado e `AGENTS.md`.
- TypeScript estrito, Vite 8.4.2, Phaser 3.90.0, Vitest 5.1.2 e Playwright.
- Lia Vesper: oito direções de idle e caminhada de quatro frames em quatro direções.
- Academia HTML/CSS com cerimônia, quatro ordens, grimório, bestiário, familiares,
  melhorias permanentes, desafios locais, configurações e histórico.
- Movimento WASD/setas, controle e joystick de toque. Esquiva, obstáculos e câmera.
- Mapa de 1.280×960, oito inimigos com padrões distintos, oito feitiços,
  sinergias, estados, seis slots, níveis I–V e oito receitas de evolução por relíquia.
- Quatro familiares jogáveis com ataque, seguimento suave, passiva, vínculo e desbloqueios.
- Curador com fases, áreas telegrafadas e projéteis radiais.
- Demonstração 180 s e padrão 900 s; chefe em 140 s / 840 s, respectivamente.
- XP/coleta, três ofertas por nível, pausa/visibilidade, resultado e recompensas.
- Save local validado, backup, recuperação de corrupção, importação/exportação e
  tolerância a armazenamento indisponível. Moedas, fragmentos, melhorias e vínculo persistem.
- Fontes hospedadas localmente, sons de interface e opções de redução de efeitos.
- Workflow de testes/build/Pages e scripts para consultar/configurar a publicação.

### Verificações finais executadas

- `npm.cmd test`: **20 testes passaram**, três arquivos (regras, save e partidas completas).
- `npm.cmd run typecheck` e `npm.cmd run build`: **passaram** com a arte integrada.
- Simulação determinística sem invencibilidade ou atributos extras venceu a demo
  em 151,98 s (273 inimigos, nível 17) e o padrão em 843,83 s (2.148 inimigos, nível 36).
  O agente automatizado escolhe ofertas reais e evita criaturas/projéteis. Isso
  confirma o ciclo completo para uma seed; não substitui testes humanos de diversão.
- `npm.cmd run test:e2e`: **oito testes passaram**, desktop Chromium e iPhone 13
  emulado em Chromium, incluindo toque real emulado via CDP, menus, movimento,
  esquiva, pausa, XP, três ofertas, save, importação inválida, chefe/fases e vitória.
  O teste de UI do chefe avança relógio/vida; a simulação completa usa combate real.
- `npm.cmd run test:production`: **passou**, servindo `dist` em `/WizardSurvivors/`,
  validando recursos, início de partida, resultado e ausência de hooks de debug.
- `npm.cmd audit`: **zero vulnerabilidades**. `git diff --check`: sem problemas.
- Capturas revisadas: academia desktop/celular e gameplay em ambas as orientações.
  Referências visuais preservadas em `docs/screenshots/`.

### Assets entregues

- **68 PNGs** e metadata de tileset, com downloads/IDs registrados em
  `public/assets/source-manifest.json`, `ASSET_LIST.md` e `PIXELLAB_PROMPTS.md`.
- Protagonista idle em oito direções e 16 frames de caminhada, quatro familiares,
  oito inimigos, chefe 64×64, panorama 384×216, tiles 16×16, árvores, fonte,
  bancos, construção e jarro destrutível. Orientações extras foram preservadas.
- Lanternas, efeitos mágicos e elementos de UI continuam como arte procedural original.

### Problemas resolvidos

- PowerShell bloqueava `npm.ps1`: usar executáveis `.cmd`.
- Dependências antigas de teste tinham avisos críticos: versões compatíveis foram
  atualizadas, com nova auditoria limpa.
- Canvas inicializado em `display:none` ficava com escala zero: container agora
  mantém geometria durante boot; partida recalcula escala. Testes verificam dimensões.
- Layout retrato agora usa referência 216×384; paisagem permanece 384×216.
- Primeiro teste de joystick usava eventos sintéticos sem ponteiro ativo; foi
  substituído por toque real emulado via Chrome DevTools Protocol.
- Curva inicial de hordas interrompia o teste antes do chefe: ondas, recuperação
  e pressão da fase de chefe foram ajustadas e as partidas completas repetidas.

### GitHub e publicação

- Repositório remoto existente, público e acessível com a credencial Git já configurada.
- Permissões de push/admin verificadas sem gravar ou exibir tokens.
- GitHub Pages habilitado via API com `build_type: workflow`.
- URL configurada: `https://andrensaraiva.github.io/WizardSurvivors/`.
- Commits enviados: `999e57c` (fundação), `9cdbc48` (jogo/arte/testes) e
  `8ca8594` (documentação/continuidade). Alterações finais de documentação acompanham
  o fechamento da versão; consulte `git log` para o HEAD mais recente.
- **Deploy confirmado com sucesso** pelo workflow
  [48135211626](https://github.com/andrensaraiva/WizardSurvivors/actions/runs/48135211626),
  SHA `8ca859471eb4a822ca9a02294dafa82540a41d94`: jobs build e deploy concluídos.
- URL pública verificada com HTTP 200 e teste Chromium no próprio endereço:
  academia/assets carregados, início de partida, canvas visível, pausa, resultado,
  zero erros de runtime e hooks de debug ausentes.

### Limitações conhecidas / não implementado

- Sem Supabase: não há autenticação, cloud save, perfil público ou ranking remoto.
  O menu informa o estado indisponível. Nenhuma credencial Supabase foi fornecida.
- Sem multiplayer, ovos/incubação, duplicatas, variantes, equipamento/varinhas,
  missões diárias/semanais, reputação, NPCs, outros mapas ou estudantes.
- Mariposa Lunar e Guardião Espinhoso são conceitos marcados como em produção.
- Inimigos/familiares/chefe usam sprites estáticos com efeitos de movimento;
  animações completas de ataque, dano, morte e especiais continuam pendentes.
- Efeitos de feitiço e UI são procedurais, sem atlas final animado de PixelLab.
- Compatibilidade Safari/WebKit, controle físico e celulares físicos ainda não testados.
- Escala nearest-neighbor; escala inteira pixel-perfect não é garantida em toda tela.
- Saves locais são editáveis. Não podem alimentar um ranking competitivo confiável.
- Licença de distribuição do código original ainda precisa ser definida pelo proprietário.

### Como continuar em outra sessão

1. Leia `AGENTS.md`, este arquivo e `PLANEJAMENTO.md`. Consulte `PEDIDO_ORIGINAL.md`
   para requisitos completos e `TECHNICAL_DESIGN.md` para os limites dos módulos.
2. Execute `git status`, `git log -5 --oneline`, `npm.cmd ci`, `npm.cmd test`.
3. Execute `npx.cmd playwright install chromium`, `npm.cmd run test:e2e`,
   `npm.cmd run build`, `npm.cmd run test:production`.
4. Para jogar, `npm.cmd run dev`; abra `http://127.0.0.1:5173`.
   `?dev=1` libera aceleração/inspeção somente em desenvolvimento.
5. Consulte `node scripts/github-pages.mjs status` e confirme o SHA/URL realmente publicado.
6. Atualize este registro e o planejamento antes de encerrar a nova sessão.

### Próximas tarefas prioritárias

1. Playtests humanos da demo e de diferentes ordens/familiares; ajustar dificuldade
   com várias seeds. Verificar combate com controle e dispositivos físicos.
2. Animar familiares/inimigos/chefe, criar atlas de VFX e revisar ícones Pixel Art.
3. Implementar ovos/incubação e coleção, depois equipamentos/varinhas.
4. Somente com projeto Supabase real: migrations, RLS, auth opcional, sincronização
   resiliente e validação de resultados server-side antes de liberar rankings.
5. Expandir mapas/conteúdo depois de estabilizar o loop e a progressão.

### Fechamento

Primeira versão jogável publicada e verificada em **08/12/2026**:
[Spellbound Academy](https://andrensaraiva.github.io/WizardSurvivors/).
Repositório: [andrensaraiva/WizardSurvivors](https://github.com/andrensaraiva/WizardSurvivors).
Versão de referência: **v0.1.0**. Os documentos de planejamento e execução são
arquivos distintos e devem acompanhar cada nova sessão.

Os testes completos também passaram no ambiente Ubuntu do GitHub Actions.
O servidor local de QA foi encerrado; use `npm.cmd run dev` para abrir novamente.
O produto entregue é a primeira vertical slice, com as limitações listadas acima;
as etapas futuras do pedido original não foram declaradas concluídas.
