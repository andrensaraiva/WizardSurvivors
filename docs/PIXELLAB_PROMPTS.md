# PixelLab — prompts e retomada da produção

## Direção mestre

Pixel Art 16-bit limpa; escola de magia original; paleta ameixa/teal/âmbar; iluminação
superior esquerda; silhuetas legíveis; outline seletivo. Lia foi gerada primeiro e
inspecionada visualmente. Coruja, Livro e Curador usaram Lia como referência de estilo
por `style_character_id`. Os objetos usam a descrição de estilo nos prompts.

Ferramentas MCP efetivamente disponíveis nesta sessão: `create_character`,
`animate_character`, `create_topdown_tileset`, `create_map_object` e seus getters.
Personagens pro retornaram **oito direções**, inclusive quando a solicitação indicava quatro.
Os resultados reais constam no inventário; não supor custo/quantidade apenas pelo pedido.

## Prompts executados

### Lia Vesper

- Ferramenta: `create_character`, modo: v3 (padrão efetivo).
- ID: `0b052b31-d931-4025-afd1-04e04b125f33`; tamanho: 32x32px.
- Destino: `public/assets/characters/lia/`.

```text
Original magic academy student, warm brown skin, short dark wavy hair, deep aubergine violet school coat with antique gold trim, teal scarf, charcoal trousers, leather boots, small ashwood wand with warm amber tip. Friendly determined face, readable compact silhouette. Clean 16-bit RPG pixel art, limited dusk purple teal amber palette, dark selective outline, light from upper left. No hat, no franchise insignia.
```

### Coruja Nebulosa

- Ferramenta: `create_character`, modo: pro.
- ID: `0148c421-8274-4a62-bbe0-e3c7c0ed106d`; tamanho: 32x32px.
- Destino: `public/assets/familiars/owl.png`.

```text
Tiny friendly magical owl familiar, fluffy lavender body, cream facial disc, amber eyes, turquoise star on forehead, short wings. Dusk purple teal antique gold palette, upper-left light, readable 16-bit RPG silhouette.
```

### Livro Vivo

- Ferramenta: `create_character`, modo: pro.
- ID: `0a93776e-e714-4e47-9d8e-f16c20fc68f5`; tamanho: 32x32px.
- Destino: `public/assets/enemies/book.png`.

```text
An original animated spellbook monster, flying open dusty burgundy hardcover book with cream pages, tiny amber eye in spine, two little page wings. Compact readable enemy silhouette for magical academy RPG, dusk purple muted palette.
```

### Curador Sem Rosto

- Ferramenta: `create_character`, modo: pro.
- ID: `2c10f997-e159-40e5-b3c9-1cf66a5416ab`; tamanho: 64x64px.
- Destino: `public/assets/bosses/curator.png`.

```text
Original faceless arcane librarian boss, tall floating empty hood, layered dark plum robes, antique gold chains, hovering open grimoires on either side, cyan flame inside hood, imposing silhouette, no skull, no recognizable franchise elements. 16-bit RPG pixel art.
```

### Gato de Bruma

- Ferramenta: `create_map_object`, modo: basic.
- ID: `7de1a01b-ee7e-4a05-b143-7563137eaeea`; tamanho: 32x32px.
- Destino: `public/assets/familiars/cat.png`.

```text
A tiny magical mist cat familiar, lavender grey fur, curling mist tail, bright turquoise eyes, seated quadruped silhouette. Single isolated RPG sprite, 32 by 32, dusk muted palette, clean 16-bit pixel art, selective dark outline, upper left light.
```

### Sapo Alquimista

- Ferramenta: `create_map_object`, modo: basic.
- ID: `bbea60ac-7662-4808-beec-fe1b5606e5f2`; tamanho: 32x32px.
- Destino: `public/assets/familiars/toad.png`.

```text
A tiny friendly alchemist toad familiar, sage green skin, cream belly, small amber potion flask strapped to back, stout frog silhouette. Single isolated RPG sprite, clean 16-bit pixel art, selective dark outline, upper left light, limited dusk palette.
```

### Ave Solar

- Ferramenta: `create_map_object`, modo: basic.
- ID: `cd3ad866-ef23-476b-ad10-0feb2b809a96`; tamanho: 32x32px.
- Destino: `public/assets/familiars/solar.png`.

```text
A tiny friendly phoenix familiar, warm amber and apricot feathers, violet wing tips, bright cream belly, short flame tail. Single isolated RPG sprite, clean 16-bit pixel art, selective dark outline, upper left light, limited dusk palette.
```

### Panorama da academia

- Ferramenta: `create_map_object`, modo: basic.
- ID: `6c26fe22-c944-4495-a03a-01a1e3ef850a`; tamanho: 384x216px.
- Destino: `public/assets/backgrounds/academy.png`.

```text
Wide atmospheric panorama of an ORIGINAL magical academy castle at blue hour, asymmetric tall slim slate purple towers, warm amber lit windows, mossy stone bridge and enchanted forest, crescent moon, fireflies, teal dusk sky, tiny lanterns, detailed clean 16-bit pixel art landscape, deep aubergine forest teal antique gold palette, no text, no recognizable franchise landmark.
```

### armor

- Ferramenta: `create_map_object`, modo: basic.
- ID: `4f6535ed-1ede-401b-a213-6be30db7cf92`; tamanho: 32x32px.
- Destino: `public/assets/enemies/armor.png`.

```text
Animated empty suit of armor, round heavy silver violet steel plates, tarnished gold trim, cyan glow inside visor, holding tiny shield. Original magic academy monster, single isolated full body top-down 32x32 RPG sprite, clean 16-bit pixel art, selective dark outline, upper left light, limited muted dusk palette.
```

### spirit

- Ferramenta: `create_map_object`, modo: basic.
- ID: `e3c50093-545d-4a15-9f8e-f38fe2b7a018`; tamanho: 32x32px.
- Destino: `public/assets/enemies/spirit.png`.

```text
Small floating ash spirit, translucent pale blue grey wisp, two dim lavender eyes, tattered flowing tail, a few ash particles. Original magic academy monster, single isolated top-down 32x32 RPG sprite, clean 16-bit pixel art, selective outline, upper left light, muted dusk palette.
```

### spider

- Ferramenta: `create_map_object`, modo: basic.
- ID: `e23b4d0b-81e6-4140-9fa8-ae970717fb4b`; tamanho: 32x32px.
- Destino: `public/assets/enemies/spider.png`.

```text
Crystal spider monster, eight short sharp legs, chunky lilac gemstone abdomen, turquoise highlights, two amber eyes, clear spider silhouette. Original magic academy enemy, single isolated top-down 32x32 RPG sprite, clean 16-bit pixel art, selective dark outline, upper left light, muted dusk palette.
```

### root

- Ferramenta: `create_map_object`, modo: basic.
- ID: `f5e04dcd-b4e5-4e4a-af84-1b5cf278a742`; tamanho: 32x32px.
- Destino: `public/assets/enemies/root.png`.

```text
Cursed root creature, gnarled twisting sage green and brown roots, glowing magenta eyes, small thorny crown, squat recognizable plant silhouette. Original magic academy enemy, single isolated top-down 32x32 RPG sprite, clean 16-bit pixel art, selective dark outline, upper left light, muted dusk palette.
```

### firefly

- Ferramenta: `create_map_object`, modo: basic.
- ID: `c5374b26-6fcb-4c30-8e63-d74485f93120`; tamanho: 32x32px.
- Destino: `public/assets/enemies/firefly.png`.

```text
Dark magical firefly enemy, small navy bug body, gold glowing abdomen, two delicate transparent purple wings, amber antennae. Single isolated top-down 32x32 RPG sprite, clean 16-bit pixel art, selective dark outline, upper left light, limited muted dusk palette.
```

### raven

- Ferramenta: `create_map_object`, modo: basic.
- ID: `b5f15bac-31c8-4b79-8257-32ba62a7a22f`; tamanho: 32x32px.
- Destino: `public/assets/enemies/raven.png`.

```text
Arcane raven monster, plum black feathers, sharp dark violet beak, cyan rune on breast, wide folded wings, two amber eyes. Single isolated full body top-down 32x32 RPG sprite, clean 16-bit pixel art, selective dark outline, upper left light, limited muted dusk palette.
```

### golem

- Ferramenta: `create_map_object`, modo: basic.
- ID: `5b1eab66-e2ca-4838-a955-72e2af4db497`; tamanho: 32x32px.
- Destino: `public/assets/enemies/golem.png`.

```text
Heavy library golem, squat body of grey stone blocks and stacked old leather books, moss green highlights, cyan eyes in stone head, huge fists, gold rune. Original magic academy monster, single isolated full body top-down 32x32 RPG sprite, clean 16-bit pixel art, selective dark outline, upper left light, limited muted dusk palette.
```

### tree

- Ferramenta: `create_map_object`, modo: basic.
- ID: `d370e9cc-cf5a-459e-a96d-084068a71a7b`; tamanho: 64x80px.
- Destino: `public/assets/tilesets/props/tree.png`.

```text
A lush original magical academy courtyard tree, rounded layered dark teal green canopy, small clusters of sage leaves, twisting brown trunk, tiny amber lights caught in branches. Full standalone tree sprite, roots at bottom center, clean 16-bit RPG pixel art, high top down view, selective dark outline, upper left light, muted dusk palette, transparent background.
```

### fountain

- Ferramenta: `create_map_object`, modo: basic.
- ID: `05d5c272-8d33-4d5b-9a32-77926c035cad`; tamanho: 64x64px.
- Destino: `public/assets/tilesets/props/fountain.png`.

```text
An antique enchanted academy courtyard stone fountain, round grey violet stepped basin seen from above, teal water, small central stone pillar with sparkling cyan water jet, tiny moss edges. Full isolated scene prop, clean 16-bit RPG pixel art, high top down view, selective dark outline, upper left light, muted dusk palette, transparent background.
```

### bench

- Ferramenta: `create_map_object`, modo: basic.
- ID: `1e271062-6cca-4cc5-9747-3d824ea654b0`; tamanho: 48x32px.
- Destino: `public/assets/tilesets/props/bench.png`.

```text
Antique wooden garden bench, dark brown wood slats, moss on edges, two wrought iron legs, warm aged gold bolts, no floor. Full isolated scene prop for magical academy courtyard, clean 16-bit RPG pixel art, high top down view, selective dark outline, upper left light, muted dusk palette, transparent background.
```

### building

- Ferramenta: `create_map_object`, modo: basic.
- ID: `a48d02fc-33ab-4c2e-861b-9619bb903359`; tamanho: 160x128px.
- Destino: `public/assets/tilesets/props/building.png`.

```text
A small original magical academy stone gatehouse building, asymmetrical grey violet stone walls, steep dark plum slate roof, one narrow chimney, warm amber windows, arched wooden door, patches of ivy. Whole isolated exterior building sprite, clean 16-bit RPG pixel art, high top down view, selective dark outline, upper left light, limited muted dusk palette, transparent background.
```

### jar

- Ferramenta: `create_map_object`, modo: basic.
- ID: `11eb5993-9dc7-4909-a6d7-0ec0d264bebb`; tamanho: 32x32px.
- Destino: `public/assets/tilesets/props/jar.png`.

```text
A small breakable clay potion jar with dark terracotta glaze, antique gold lid and narrow turquoise decorative stripe. Single isolated object for magical academy RPG, clean readable 16-bit pixel art, high top down view, selective dark outline, upper left light, muted dusk palette, transparent background.
```

### Tileset do Pátio

- Ferramenta: `create_topdown_tileset`, modo: standard.
- ID: `1094a805-2673-4502-a17c-53f5854e2592`; tamanho: 64×64, tiles 16×16.
- Destino: `public/assets/tilesets/courtyard.png`.

```text
Lower: Dark muted desaturated forest teal grass in a magical academy courtyard at blue hour, tiny subtle grass blades, clean readable 16-bit pixel art, upper left light
Upper: Antique pale grey violet stone cobblestone path, aged square paving stones, little moss in seams, top down magical academy courtyard at blue hour
Transition: Mossy irregular grass edge against cobbled stone
```

## Caminhada da estudante

`animate_character` para Lia, template `walking-4-frames`, direções sul/leste/norte/oeste.
Quatro frames por direção. Consulte o grupo registrado em `ASSET_LIST.md`.

## Limitações encontradas

- `style_character_id` exige `mode: pro`.
- `max_colors`/paleta não funcionam no modo padrão; a primeira tentativa foi recusada,
  antes de iniciar um job, e repetida sem esses parâmetros.
- Objetos exigem pelo menos 32×32: a tentativa de jarro 16×16 foi recusada e
  substituída por um export 32×32, escalado somente na apresentação Phaser.
- Panorama é um objeto de fundo opaco; isso é intencional na composição do hub.

## Fila para próxima sessão

1. Reutilizar IDs existentes com getters, sem gerar novamente assets já prontos.
2. Animar idle/ataque do familiar inicial e padrões do Curador; inspecionar cada export.
3. Gerar VFX de fogo, gelo e raio mantendo a paleta, empacotar atlas e integrar.
4. Animar os demais inimigos e os três familiares estáticos.
5. Criar ícones 16×16 e UI pixelada; depois ampliar os mapas.

Não substituir PixelLab por imagens genéricas sem autorização. Registre prompt,
job, dimensões, direções e arquivos realmente exportados ao atualizar esta fila.

