class GameState {
  constructor() {
    this.groups = { hiragana: null, katakana: null, romaji: null };
    this.selectedTiles = [];
    this.currentLevel = 1;
    this.structuresCleared = 0;
    this.totalCorrectMatches = 0;
    this.totalIncorrectAttempts = 0;
    this.isComplete = false;
    this.onLevelChange = null;
    this.onComplete = null;
    this.onNoMoves = null;
  }

  getKanaPerGroup() {
    return this.currentLevel + 2;
  }

  getStructureSize() {
    // Always select 3 tiles (1 from each group) to form a triplet
    return 3;
  }

  getTilesPerGroup() {
    return this.getKanaPerGroup();
  }

  generateBoard() {
    this.selectedTiles = [];
    const tilesPerGroup = this.getTilesPerGroup();
    const types = ["hiragana", "katakana", "romaji"];

    // Pick unique random tripletIds (shared across all 3 groups)
    const allIds = Array.from({ length: KANA_DATA.length }, (_, i) => i);
    for (let i = allIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allIds[i], allIds[j]] = [allIds[j], allIds[i]];
    }
    const tripletIds = allIds.slice(0, tilesPerGroup);

    for (const type of types) {
      const tilePool = tripletIds.map((tripletId, i) => ({
        id: `${type}-${i}`,
        tripletId,
        type,
        character: KANA_DATA[tripletId][type],
        matched: false,
        selected: false
      }));

      // Shuffle positions independently per group
      for (let i = tilePool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tilePool[i], tilePool[j]] = [tilePool[j], tilePool[i]];
      }

      // Grid dimensions
      const gridCols = Math.ceil(Math.sqrt(tilePool.length * 1.5));
      const gridRows = Math.ceil(tilePool.length / gridCols);

      tilePool.forEach((tile, i) => {
        tile.row = Math.floor(i / gridCols);
        tile.col = i % gridCols;
      });

      this.groups[type] = { tiles: tilePool, gridRows, gridCols };
    }
  }

  selectTile(tile) {
    if (tile.matched) return;

    // Only 1 selection per group (structure size = 3, 1 per group)
    const existing = this.selectedTiles.find(t => t.type === tile.type);
    if (existing) {
      existing.selected = false;
      tile.selected = true;
      const idx = this.selectedTiles.indexOf(existing);
      this.selectedTiles[idx] = tile;
      return;
    }

    tile.selected = true;
    this.selectedTiles.push(tile);
  }

  validateStructure() {
    const tiles = this.selectedTiles;
    if (tiles.length !== 3) return false;

    // Must have one of each type
    const types = new Set(tiles.map(t => t.type));
    if (types.size !== 3) return false;

    // All 3 must form a complete triplet (same tripletId)
    const tripletId = tiles[0].tripletId;
    return tiles.every(t => t.tripletId === tripletId);
  }

  clearMatched() {
    for (const tile of this.selectedTiles) {
      tile.matched = true;
      tile.selected = false;
    }
    this.totalCorrectMatches++;
    this.structuresCleared++;
    this.selectedTiles = [];

    // Check if all tiles are matched (no kana remains)
    const allMatched = ["hiragana", "katakana", "romaji"].every(
      type => this.groups[type].tiles.every(t => t.matched)
    );

    if (allMatched) {
      if (this.currentLevel >= 7) {
        this.isComplete = true;
        if (this.onComplete) this.onComplete();
      } else {
        this.currentLevel++;
        this.structuresCleared = 0;
        this.generateBoard();
        if (this.onLevelChange) this.onLevelChange();
      }
    }
  }

  clearSelections() {
    for (const tile of this.selectedTiles) {
      tile.selected = false;
    }
    this.selectedTiles = [];
    this.totalIncorrectAttempts++;
  }

  resetGame() {
    this.currentLevel = 1;
    this.structuresCleared = 0;
    this.totalCorrectMatches = 0;
    this.totalIncorrectAttempts = 0;
    this.isComplete = false;
    this.selectedTiles = [];
    this.generateBoard();
  }

  hasValidMoves() {
    const types = ["hiragana", "katakana", "romaji"];
    for (const type of types) {
      const unmatched = this.groups[type].tiles.filter(t => !t.matched);
      if (unmatched.length === 0) return false;
    }
    // Check if any valid triplet exists across unmatched tiles
    const hTiles = this.groups.hiragana.tiles.filter(t => !t.matched);
    const kTiles = this.groups.katakana.tiles.filter(t => !t.matched);
    const rTiles = this.groups.romaji.tiles.filter(t => !t.matched);
    const hIds = new Set(hTiles.map(t => t.tripletId));
    const kIds = new Set(kTiles.map(t => t.tripletId));
    const rIds = new Set(rTiles.map(t => t.tripletId));
    for (const id of hIds) {
      if (kIds.has(id) && rIds.has(id)) return true;
    }
    return false;
  }
}
