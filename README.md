# Spellbound Academy: Survivors

RPG de ação original no navegador: estudante de magia, combate automático,
familiares e expedições Survivors-like em português brasileiro.

**Primeira entrega:** versão 0.1.0 jogável, com demonstração de 3 minutos e expedição
de 15 minutos. O modo online com Supabase faz parte de uma etapa posterior.

**[Jogar a versão publicada](https://andrensaraiva.github.io/WizardSurvivors/)**

## Executar

Requer Node **22.12.0 ou superior compatível** e npm. No PowerShell deste computador,
use `npm.cmd` porque a execução de arquivos `.ps1` está bloqueada.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra `http://127.0.0.1:5173`. Em outro sistema, `npm` funciona normalmente.

```powershell
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run test:production
npm.cmd run preview
```

`dist/` é a demonstração de produção. Use um servidor HTTP; não abra o HTML
diretamente com `file://`. As fontes e artes estão no projeto, sem CDNs em runtime.

## Jogar

- WASD / setas: movimentar. Controle: analógico esquerdo.
- Espaço / botão de esquiva / botão A: Passo Etéreo, com 3 s de recarga.
- Celular: joystick virtual e botão de esquiva; retrato e paisagem são suportados.
- Feitiços e familiar atacam automaticamente. Recolha cristais para evoluir.
- Cada nível oferece três escolhas e pausa o mundo.
- Esc / P: pausar. Trocar de aba também pausa.
- Nível V + relíquia compatível permite evolução; consulte o Grimório.
- Derrote o Curador antes do fim. Ele surge em 02:20 na demo e 14:00 na expedição.

As recompensas ficam no navegador. Em Configurações, exporte e importe saves.
Não há cadastro, loja paga, multiplayer ou ranking remoto nesta entrega.

## Estrutura

```text
src/data/               Conteúdo e balanceamento editáveis
src/game/combat/        Feitiços, projéteis, colisões e regras
src/game/enemies/       Hordas e padrões de chefe
src/game/entities/      Tipos do estado da simulação
src/game/progression/   Ofertas de nível e evolução
src/game/systems/       Orquestração independente do renderizador
src/game/world/         Mapa e obstáculos
src/game/scenes/        Apresentação Phaser
src/ui/                 Menus HTML, HUD e controles de toque
src/save/               Schema, validação, backup e progressão
src/services/           Áudio e limite da futura integração online
public/assets/          Exportações reais do PixelLab e metadados
tests/                  Regras, saves, partidas completas e navegador
docs/                   Planejamento, execução, arte e arquitetura
.github/workflows/      Testes, build e GitHub Pages
```

Para continuar em outra sessão, comece por [AGENTS.md](AGENTS.md),
[PLANEJAMENTO.md](docs/PLANEJAMENTO.md) e [EXECUTADO.md](docs/EXECUTADO.md).
O [pedido original](docs/PEDIDO_ORIGINAL.md) também foi preservado.

## Desenvolvimento e publicação

`http://127.0.0.1:5173/?dev=1` expõe velocidade de simulação 1×, 4× e 12×.
O acesso de inspeção `window.__spellbound` existe somente no servidor de desenvolvimento
com esse parâmetro. Resultados locais nunca devem ser aceitos como ranking confiável.

Push na `main` executa testes unitários, testes de navegador, build e publicação.
Pull requests executam verificações sem deploy. Ative GitHub Pages em
**Settings → Pages → Source → GitHub Actions**. `scripts/github-pages.mjs status`
consulta o estado; `enable` configura usando a credencial Git já existente, sem gravar tokens.

Vite usa `base: './'`, adequado ao caminho `/WizardSurvivors/` do GitHub Pages.
Mantenha `main` estável; crie branches `feat/...` e `fix/...` para mudanças posteriores.
O estado de publicação verificado está em `docs/EXECUTADO.md`.

## Arte e dependências

Arte original produzida no PixelLab, com IDs e prompts em
[ASSET_LIST.md](docs/ASSET_LIST.md) e [PIXELLAB_PROMPTS.md](docs/PIXELLAB_PROMPTS.md).
Não há assets de Pokémon ou Harry Potter. O projeto de referência foi estudado
conceitualmente; nenhum código foi copiado. Veja [THIRD_PARTY.md](THIRD_PARTY.md).

A licença de distribuição do código original ainda será definida pelo proprietário.
