let game;

function initGame() {
  game = new GameState();
  game.onLevelChange = () => {
    renderBoard(game);
    updateLevelIndicator(game);
  };
  game.onComplete = () => showCompletionOverlay(game);
  game.generateBoard();
  renderBoard(game);
  updateLevelIndicator(game);
}

function resetGame() {
  document.getElementById("completion-overlay").classList.add("hidden");
  hideNoMovesOverlay();
  game.resetGame();
  renderBoard(game);
  updateLevelIndicator(game);
}

document.addEventListener("DOMContentLoaded", () => {
  initGame();

  document.getElementById("new-game-btn").addEventListener("click", resetGame);
  document.getElementById("play-again-btn").addEventListener("click", resetGame);
  document.getElementById("no-moves-new-game-btn").addEventListener("click", resetGame);
});
