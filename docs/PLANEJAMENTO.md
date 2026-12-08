# Planejamento — Spellbound Academy: Survivors

Atualizado em 08/12/2026. Este arquivo descreve o destino e a ordem do trabalho.
O estado realmente entregue está em [EXECUTADO.md](EXECUTADO.md).

## Objetivo da primeira entrega

Uma versão pequena e jogável no navegador, com um estudante original, Pátio das
Lanternas, movimento, combate automático, experiência, três escolhas por nível,
familiar físico, hordas com comportamentos diferentes, chefe, resultado e save local.
Base TypeScript/Vite/Phaser 3, responsiva e expansível por arquivos de dados.

## Etapas e critérios de conclusão

1. **Fundação:** estrutura modular, dependências fixadas, Git, documentação de continuidade,
   TypeScript estrito, testes e build funcionando.
2. **Vertical slice:** oito feitiços com comportamentos distintos, oito inimigos,
   quatro familiares utilizáveis, um chefe com ataques telegrafados e fases,
   partida padrão de 15 minutos e demonstração curta. Loop completo com recompensas.
3. **Progressão:** melhorias permanentes, vínculo, desbloqueios, grimório e bestiário.
   Depois: ovos, incubação, duplicatas, variantes, equipamentos e receitas de evolução.
4. **Academia:** menus funcionais, quatro ordens originais e estudante inicial;
   expandir histórias, salas, NPCs e reputação depois de estabilizar o combate.
5. **Online:** Supabase, autenticação opcional, sincronização resiliente, perfis,
   histórico, ranking global/diário/semanal. RLS e validação server-side obrigatórios.
   Depende de projeto Supabase e configuração real. Visitante deve funcionar offline.
6. **Publicação:** Actions com testes/build e deploy GitHub Pages na `main`;
   validar a URL efetivamente publicada. Não usar Pages como servidor de jogo.
7. **Expansão:** demais mapas, estudantes, arte completa, missões, conquistas,
   eventos; cooperação em tempo real somente após estabilizar o modo individual.

## Arte

PixelLab MCP disponível nesta sessão. Primeiro estabelecer protagonista e paleta
ameixa/verde-petróleo/âmbar; depois gerar familiar, inimigos, chefe e tiles compatíveis.
Resolução de referência 384×216; estudante 32×32, chefe 64×64, tiles 16×16.
Registrar assets reais em `ASSET_LIST.md`; arte temporária deve estar identificada.
Não depender de gerar toda a arte para programar o loop.

## Qualidade

- Testes de dano, colisão, cooldown, XP, ofertas, sinergias, receitas, save e recompensas.
- Teste automatizado de partida completa e testes de navegador desktop/celular.
- Sem botões decorativos, rankings inventados ou integração fingida.
- Alterações de schema de save exigem migração e tratamento de falha de armazenamento.
- Registrar limitações e distinguir simulação automatizada de playtest humano.

## Próxima sessão

Leia `EXECUTADO.md`, execute `npm.cmd ci`, `npm.cmd test` e `npm.cmd run build`.
Consulte o backlog priorizado ao final do registro antes de iniciar uma nova funcionalidade.

## Marcos alcançados nesta entrega

- Fundação e loop da vertical slice implementados e compiláveis.
- Oito feitiços, oito inimigos, quatro familiares utilizáveis, quatro ordens e chefe.
- Progressão local básica e hub funcional antecipados das etapas 2/3.
- Arte PixelLab integrada; animações completas e refinamento final de UI/VFX pendentes.
- 20 testes automatizados de regras/saves/partida, oito de navegador e smoke da
  build em subpasta passaram. Demo e expedição vencidas pela simulação na seed de teste.
- GitHub Pages publicado e verificado com sucesso; prova e URL em `EXECUTADO.md`.
  Isso entrega a hospedagem do frontend. Os serviços online de Supabase seguem pendentes.

Prioridade imediata após a entrega: playtest humano e dispositivos físicos, animações
e coleção. A etapa Supabase continua pendente, sem conexão ou credenciais fictícias.
