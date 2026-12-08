# Registro de assets — 08/12/2026

Todos os arquivos abaixo foram gerados pelo **PixelLab MCP**, exportados, baixados e
integrados ao projeto. Prompts em [PIXELLAB_PROMPTS.md](PIXELLAB_PROMPTS.md).
Não há dependência do PixelLab enquanto o jogador executa o jogo.

## Inventário

Caminhos relativos a `public/assets/`. Sprites PNG têm fundo transparente,
exceto o panorama (fundo opaco intencional) e o tileset.

| Asset | Caminho | Dimensões | Frames/direções | ID PixelLab |
|---|---|---|---|---|
| Lia Vesper | `characters/lia/` | 32x32px | 8 idle + 16 walk (4×4) / 8 direções | `0b052b31-d931-4025-afd1-04e04b125f33` |
| Coruja Nebulosa | `familiars/owl.png` | 32x32px | 8 idle / 8 direções | `0148c421-8274-4a62-bbe0-e3c7c0ed106d` |
| Livro Vivo | `enemies/book.png` | 32x32px | 8 idle / 8 direções | `0a93776e-e714-4e47-9d8e-f16c20fc68f5` |
| Curador Sem Rosto | `bosses/curator.png` | 64x64px | 8 idle / 8 direções | `2c10f997-e159-40e5-b3c9-1cf66a5416ab` |
| Gato de Bruma | `familiars/cat.png` | 32x32px | 1 / 1 direções | `7de1a01b-ee7e-4a05-b143-7563137eaeea` |
| Sapo Alquimista | `familiars/toad.png` | 32x32px | 1 / 1 direções | `bbea60ac-7662-4808-beec-fe1b5606e5f2` |
| Ave Solar | `familiars/solar.png` | 32x32px | 1 / 1 direções | `cd3ad866-ef23-476b-ad10-0feb2b809a96` |
| Panorama da academia | `backgrounds/academy.png` | 384x216px | 1 / 1 direções | `6c26fe22-c944-4495-a03a-01a1e3ef850a` |
| armor | `enemies/armor.png` | 32x32px | 1 / 1 direções | `4f6535ed-1ede-401b-a213-6be30db7cf92` |
| spirit | `enemies/spirit.png` | 32x32px | 1 / 1 direções | `e3c50093-545d-4a15-9f8e-f38fe2b7a018` |
| spider | `enemies/spider.png` | 32x32px | 1 / 1 direções | `e23b4d0b-81e6-4140-9fa8-ae970717fb4b` |
| root | `enemies/root.png` | 32x32px | 1 / 1 direções | `f5e04dcd-b4e5-4e4a-af84-1b5cf278a742` |
| firefly | `enemies/firefly.png` | 32x32px | 1 / 1 direções | `c5374b26-6fcb-4c30-8e63-d74485f93120` |
| raven | `enemies/raven.png` | 32x32px | 1 / 1 direções | `b5f15bac-31c8-4b79-8257-32ba62a7a22f` |
| golem | `enemies/golem.png` | 32x32px | 1 / 1 direções | `5b1eab66-e2ca-4838-a955-72e2af4db497` |
| tree | `tilesets/props/tree.png` | 64x80px | 1 / 1 direções | `d370e9cc-cf5a-459e-a96d-084068a71a7b` |
| fountain | `tilesets/props/fountain.png` | 64x64px | 1 / 1 direções | `05d5c272-8d33-4d5b-9a32-77926c035cad` |
| bench | `tilesets/props/bench.png` | 48x32px | 1 / 1 direções | `1e271062-6cca-4cc5-9747-3d824ea654b0` |
| building | `tilesets/props/building.png` | 160x128px | 1 / 1 direções | `a48d02fc-33ab-4c2e-861b-9619bb903359` |
| jar | `tilesets/props/jar.png` | 32x32px | 1 / 1 direções | `11eb5993-9dc7-4909-a6d7-0ec0d264bebb` |
| Tileset do Pátio | `tilesets/courtyard.png` | 64×64, tiles 16×16 | 16 tiles Wang / 1 direções | `1094a805-2673-4502-a17c-53f5854e2592` |

## Animação e integração

- Lia: idle em oito direções; caminhada `walking-4-frames` em sul/norte/leste/oeste,
  grupo `4c7d7b33-c1ad-4d80-89f9-35de687c2fa8`. Arquivos `walk-<direção>-<0..3>.png`.
- Coruja, Livro e Curador: oito direções exportadas em subpastas. A primeira versão
  renderiza a direção sul para eles; demais direções estão preservadas para animar depois.
- Gato, Sapo, Ave Solar e sete outros inimigos: um sprite estático cada.
- Familiares recebem flutuação/seguimento procedural; chefes/inimigos recebem
  movimento e efeitos de estados. Não são animações completas de ataque/morte.
- Árvores, fonte, banco, construção e jarro substituem a geometria de protótipo.
  Lanternas continuam desenhadas por código Phaser, com luz procedural.
- Ícones SVG, emblemas geométricos, menus, barras e cards: código original CSS/SVG.
- VFX: linhas, órbitas, anéis, áreas e partículas procedurais Phaser.
- `source-manifest.json` registra cada download; `node scripts/fetch-assets.mjs`
  recupera arquivos faltantes. Os arquivos baixados são versionados.
- `courtyard-metadata.json` guarda cantos Wang e bounding boxes. Não deduzir posição
  pela numeração dos tiles, que não corresponde às coordenadas da imagem exportada.

## Pendências de produção

- Run/cast/hurt/death da estudante; oito direções animadas completas.
- Idle/follow/attack/special dos familiares; animações dos oito inimigos e chefe.
- Atlas animados PixelLab de feitiços, UI pixelada e ícones 16×16 finais.
- Sprites de Mariposa Lunar, Guardião Espinhoso e seus sistemas (conceitos, não jogáveis).
- Tilesets/mapas adicionais, equipamentos e personagens futuros.

Os assets são uma primeira direção visual original, não uma aprovação final de arte
comercial. Antes de distribuição comercial, revisar consistência e os termos do serviço.

