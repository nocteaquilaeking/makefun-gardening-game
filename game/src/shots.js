// Verdant Vale — shots: deterministic scene presets behind ?shot=cover|planting|
// harvest|autumn. Each one sets up a real game state (real beds, real crops,
// real inventories) so a screenshot is a render of the game's own code, not a
// mock-up. The game then draws exactly what a player would see.

function setBed(state, index, cropId, progress, moisture) {
  const bed = state.beds[index];
  bed.tilled = true;
  bed.crop = cropId;
  bed.progress = progress;
  bed.moisture = moisture;
  bed.pop = 0;
}

function plantRow(state, row, cropId, progress, moisture) {
  for (let col = 0; col < 6; col += 1) setBed(state, row * 6 + col, cropId, progress, moisture);
}

function scatter(state, placements) {
  for (const [index, cropId, progress, moisture] of placements) setBed(state, index, cropId, progress, moisture);
}

function seedPouch(state, pouch) {
  state.seeds = { ...pouch };
}

export function stageShot(name, state) {
  state.floaters = [];
  state.particles = [];
  state.banner = null;
  state.summary = null;
  state.helpOpen = false;
  state.shopOpen = true;

  if (name === 'planting') {
    // Early Spring: fresh tilled beds, seed shop open, planting in progress.
    state.seasonIndex = 0;
    state.day = 1;
    state.weather = 'sunny';
    state.coins = 34;
    state.score = 12;
    state.level = 1;
    state.tool = 'seed';
    state.selectedSeed = 'carrot';
    seedPouch(state, { radish: 4, lettuce: 3, carrot: 2, tomato: 1 });
    state.harvest = {};
    for (let i = 0; i < 12; i += 1) {
      const bed = state.beds[i];
      bed.tilled = true;
      bed.moisture = 25;
    }
    setBed(state, 0, 'radish', 0.05, 55);
    setBed(state, 1, 'radish', 0.05, 55);
    setBed(state, 2, 'lettuce', 0.02, 55);
    setBed(state, 6, 'carrot', 0.02, 40);
    state.quest = { crop: 'carrot', cropName: 'Carrot', target: 5, progress: 0, reward: 32, done: false };
    state.message = 'Spring Day 1 — till the beds and plant your first seeds!';
    return;
  }

  if (name === 'harvest') {
    // Late Summer: ripe pumpkins and tomatoes glowing, basket full, +coins floating.
    state.seasonIndex = 1;
    state.day = 6;
    state.weather = 'sunny';
    state.coins = 287;
    state.score = 342;
    state.level = 3;
    state.tool = 'harvest';
    state.selectedSeed = 'pumpkin';
    seedPouch(state, { pumpkin: 2, corn: 3, tomato: 1, strawberry: 2 });
    state.harvest = { tomato: 6, corn: 4, carrot: 5, strawberry: 3 };
    scatter(state, [
      [0, 'pumpkin', 1, 70], [1, 'pumpkin', 1, 70], [2, 'tomato', 1, 65],
      [3, 'tomato', 1, 65], [4, 'corn', 1, 60], [5, 'corn', 0.9, 60],
      [6, 'tomato', 1, 70], [7, 'strawberry', 1, 55], [8, 'strawberry', 0.85, 55],
      [9, 'pumpkin', 0.95, 70], [12, 'carrot', 1, 60], [13, 'carrot', 0.9, 60],
      [14, 'lettuce', 1, 55], [18, 'radish', 1, 50], [19, 'radish', 0.8, 50],
    ]);
    state.floaters = [
      { bed: 0, text: '+55 coins', life: 3, maxLife: 3 },
      { bed: 2, text: '+24 coins', life: 3, maxLife: 3 },
      { bed: 7, text: '+20 coins', life: 3, maxLife: 3 },
    ];
    state.quest = { crop: 'tomato', cropName: 'Tomato', target: 5, progress: 5, reward: 32, done: true };
    state.message = 'Harvest time! Ripe crops glow — pick them before the day ends.';
    return;
  }

  if (name === 'autumn') {
    // Autumn rain: season-change banner, pumpkins and moonbloom in focus.
    state.seasonIndex = 2;
    state.day = 2;
    state.weather = 'rainy';
    state.coins = 198;
    state.score = 260;
    state.level = 3;
    state.tool = 'water';
    state.selectedSeed = 'pumpkin';
    seedPouch(state, { pumpkin: 3, corn: 2, moonbloom: 2, carrot: 1 });
    state.harvest = { pumpkin: 2, corn: 3 };
    plantRow(state, 0, 'pumpkin', 0.75, 100);
    plantRow(state, 1, 'corn', 0.9, 100);
    scatter(state, [
      [12, 'moonbloom', 0.6, 90], [13, 'moonbloom', 0.45, 90],
      [14, 'pumpkin', 1, 100], [15, 'pumpkin', 0.8, 100],
      [18, 'carrot', 0.7, 85], [19, 'lettuce', 0.5, 85],
    ]);
    state.banner = { title: 'Autumn has come!', sub: 'Pumpkins pay double now.', age: 0.6, dismissable: true };
    state.quest = { crop: 'pumpkin', cropName: 'Pumpkin', target: 4, progress: 2, reward: 28, done: false };
    state.message = 'Rain waters every bed for free — a good day to plant pumpkins.';
    return;
  }

  // cover (default): mid-game lush Summer garden, mixed stages, watering can in hand.
  state.seasonIndex = 1;
  state.day = 4;
  state.weather = 'sunny';
  state.coins = 342;
  state.score = 410;
  state.level = 4;
  state.tool = 'water';
  state.selectedSeed = 'tomato';
  seedPouch(state, { radish: 5, lettuce: 3, carrot: 4, tomato: 2, corn: 2, strawberry: 1 });
  state.harvest = { carrot: 4, lettuce: 2, radish: 6 };
  scatter(state, [
    [0, 'radish', 1, 80], [1, 'lettuce', 0.7, 75], [2, 'carrot', 0.5, 70],
    [3, 'tomato', 0.65, 80], [4, 'corn', 0.45, 75], [5, 'strawberry', 0.85, 60],
    [6, 'tomato', 0.3, 85], [7, 'tomato', 1, 80], [8, 'corn', 0.9, 70],
    [9, 'pumpkin', 0.55, 75], [10, 'pumpkin', 0.4, 75], [11, 'lettuce', 1, 65],
    [12, 'carrot', 1, 70], [13, 'radish', 0.25, 80], [14, 'strawberry', 0.6, 60],
    [15, 'corn', 0.2, 85], [18, 'tomato', 0.85, 80], [19, 'pumpkin', 0.7, 75],
    [20, 'lettuce', 0.45, 70], [21, 'carrot', 0.75, 65],
  ]);
  state.floaters = [{ bed: 7, text: '+24 coins', life: 3, maxLife: 3 }];
  state.quest = { crop: 'carrot', cropName: 'Carrot', target: 5, progress: 3, reward: 32, done: false };
  state.message = 'Summer Day 4 — the garden is thriving. Keep those beds watered!';
}
