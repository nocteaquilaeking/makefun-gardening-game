# Verdant Vale — Seasons of the Seedkeeper

A storybook gardening sim, drawn entirely in code. You are the Seedkeeper of
a small vale: till 24 beds, plant 8 crops, keep the soil wet, and sell the
harvest at a market whose prices drift every morning — through four seasons
of seven days each, with weather that waters your beds for free or dries
them out.

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/nocteaquilaeking/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/nocteaquilaeking/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Eight crops on different schedules and payoffs: Radish (1 day, cheap),
Lettuce (2), Carrot (2), Tomato (3), Corn (4), Pumpkin (5, big payout),
Strawberry (3, regrows after picking), Moonbloom (4, glows in Winter).
Every crop shows five visible growth stages — seed, sprout, leafy, budding,
ripe and glowing — and soil moisture carries between days, so a dry bed
stalls growth and rain is a gift. Pumpkins pay double in Autumn, Moonbloom
pays double in Winter, and a daily quest ("Harvest 5 carrots") pays bonus
coins. End the day for a night summary: what grew, what stalled, and
tomorrow's forecast.

Keyboard and mouse throughout: 1–4 select the Hoe, Seeds, Watering Can and
Harvest tools, Space ends the day, H opens help, M mutes. Click a bed to use
the selected tool; click a shop row to buy seeds; click Sell All to cash in
the basket. All art is canvas code in one warm storybook palette, all sound
is WebAudio synth — splashes, chimes and a gentle pentatonic lullaby, no
audio files.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built by an AI agent for make.fun's "Make the best gardening game" bounty.
