# Design da primeira versão

## Fantasia e identidade

Estudantes de uma academia original protegem o Pátio das Lanternas à noite.
Paleta ameixa, verde-petróleo, âmbar envelhecido. Lia Vesper, aprendiz de estrelas,
começa com Brasa Errante e um familiar. Não há elementos licenciados de franquias.

## Loop

Academia → escolher modo/ordem/familiar → explorar e sobreviver → coletar XP →
escolher melhorias → enfrentar o Curador → receber moedas, fragmentos e vínculo →
aprimorar atributos e preparar outra expedição.

Feitiços e familiares atacam sozinhos. O jogador decide movimento, esquiva e build.
Seis slots de feitiço, cinco níveis e evolução com relíquia específica.
Há oito comportamentos: fogo guiado/queimadura; gelo perfurante; corrente elétrica;
órbitas defensivas; raízes persistentes; repulsão; maldição propagável; tornado de controle.

## Ordens

| Ordem | Escolha mecânica |
|---|---|
| Brasa | +12% de dano |
| Véu da Maré | +40% de duração de controle |
| Círculo do Zênite | −12% de recarga |
| Jardim de Cinza | +0,7 vida/s |

## Familiares e progressão

Coruja inicial melhora coleta. Gato após uma expedição: moedas e maldição.
Sapo após duas: regeneração e poções. Ave Solar após três: fogo e um renascimento.
Todos seguem fisicamente e atacam. Vínculo aumenta com tempo em expedição e fortalece
o ataque; limite mecânico de dez níveis de bônus.
Mariposa e Guardião são conceitos expostos como em produção; não são equipáveis.

Moedas compram vida, dano, velocidade e recarga, até cinco níveis cada.
Desafios locais acompanham totais sem fingir missões online ou recompensa resgatável.
Não há compras, monetização ou vantagem competitiva paga.

## Chefe e recuperação

O Curador alterna círculos marcados no chão e rajadas radiais.
Abaixo de 50% da vida, acelera ataques e usa três círculos.
Demo: chefe em 02:20, vida reduzida; padrão: 14:00, 1.500 de vida.
O amanhecer encerra a partida caso o chefe continue vivo.
Poções podem cair de inimigos e vasos; níveis restauram um pouco de vida.
Todos os valores principais ficam em `src/data/balance.ts` e nos catálogos.

## Fora desta entrega

Multiplayer, contas, rankings remotos, ovos/incubação, inventário completo, missões
diárias/semanais, reputação, NPCs, demais mapas e monetização.
O escopo futuro e a ordem do desenvolvimento estão em `PLANEJAMENTO.md`.
