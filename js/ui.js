const HEX_SIZE = 64;
const HEX_GAP = 6;

function getHexPosition(row, col) {
  const x = col * (HEX_SIZE + HEX_GAP) + (row % 2 === 0 ? 0 : (HEX_SIZE + HEX_GAP) / 2);
  const y = row * (HEX_SIZE * 0.75 + HEX_GAP);
  return { x, y };
}

function renderGroup(game, type) {
  const containerEl = document.getElementById(`group-${type}`);
  containerEl.innerHTML = "";
  const group = game.groups[type];

  const totalWidth = group.gridCols * (HEX_SIZE + HEX_GAP) + HEX_SIZE;
  const totalHeight = group.gridRows * (HEX_SIZE * 0.75 + HEX_GAP) + HEX_SIZE * 0.25;
  containerEl.style.width = `${totalWidth}px`;
  containerEl.style.height = `${totalHeight}px`;

  for (const tile of group.tiles) {
    const el = document.createElement("div");
    el.className = `hex-tile tile-${tile.type}`;
    if (tile.matched) el.classList.add("matched");
    if (tile.selected) el.classList.add("selected");
    el.textContent = tile.character;
    el.dataset.id = tile.id;

    const pos = getHexPosition(tile.row, tile.col);
    el.style.left = `${pos.x}px`;
    el.style.top = `${pos.y}px`;

    el.addEventListener("click", () => onTileClick(game, tile, el));
    containerEl.appendChild(el);
  }
}

function renderBoard(game) {
  renderGroup(game, "hiragana");
  renderGroup(game, "katakana");
  renderGroup(game, "romaji");
}

function onTileClick(game, tile, el) {
  if (tile.matched) return;

  // Replace if this type already selected (1 per group)
  const existing = game.selectedTiles.find(t => t.type === tile.type);
  if (existing) {
    const prevEl = document.querySelector(`.hex-tile[data-id="${existing.id}"]`);
    if (prevEl) prevEl.classList.remove("selected");
  }

  game.selectTile(tile);
  el.classList.add("selected");

  // Auto-validate when 3 tiles selected (1 per group)
  if (game.selectedTiles.length === 3) {
    const valid = game.validateStructure();
    if (valid) {
      game.clearMatched();
      renderBoard(game);
      updateLevelIndicator(game);
      if (!game.isComplete && !game.hasValidMoves()) {
        showNoMovesOverlay();
      }
    } else {
      // Shake animation
      const selectedEls = document.querySelectorAll(".hex-tile.selected");
      selectedEls.forEach(e => e.classList.add("shake"));
      const firstEl = selectedEls[0];
      if (firstEl) {
        firstEl.addEventListener("animationend", () => {
          selectedEls.forEach(e => e.classList.remove("shake", "selected"));
          game.clearSelections();
        }, { once: true });
      }
    }
  }
}

function updateLevelIndicator(game) {
  const el = document.getElementById("level-indicator");
  el.textContent = `Level ${game.currentLevel} — ${game.getKanaPerGroup()} kana per group`;
}

function showCompletionOverlay(game) {
  const overlay = document.getElementById("completion-overlay");
  const statsText = document.getElementById("stats-text");
  statsText.innerHTML =
    `Levels completed: ${game.currentLevel} / 7<br>` +
    `Total structures matched: ${game.totalCorrectMatches}<br>` +
    `Incorrect attempts: ${game.totalIncorrectAttempts}`;
  overlay.classList.remove("hidden");
}

function showNoMovesOverlay() {
  document.getElementById("no-moves-overlay").classList.remove("hidden");
}

function hideNoMovesOverlay() {
  document.getElementById("no-moves-overlay").classList.add("hidden");
}
