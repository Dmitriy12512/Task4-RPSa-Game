const $ = (id) => document.getElementById(id);
const container = $('button-container');

let round = false;
let moves = Array.from(
  document.querySelectorAll('.moves'),
  button => button.textContent.trim()
);
let computerChoice = computerIndex();

function computerIndex() {
  return Math.floor(Math.random() * moves.length);
}

function resetGame() {
  round = false;
  computerChoice = computerIndex();
  $('header').textContent = 'Pick Your Move!';
  $('text').textContent = 'You can change number of rows and rules in the settings';
  $('playAgain').hidden = true;
  renderMoveButtons();
}

function renderMoveButtons() {
  container.replaceChildren();
  moves.forEach((move, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button moves';
    button.textContent = move;
    button.disabled = round;
    button.classList.toggle('disabled', round);
    button.addEventListener('click', () => playRound(index));
    container.append(button);
  });
}

function winner(playerChoice, selectedComputerChoice) {
  if (playerChoice === selectedComputerChoice) return "It's a draw";
  const distance = (playerChoice - selectedComputerChoice + moves.length) % moves.length;
  return distance <= (moves.length - 1) / 2 ? 'You win!' : 'Computer wins!';
}

function playRound(playerChoice) {
  if (round) return;
  round = true;
  const result = winner(playerChoice, computerChoice);
  $('header').textContent = result;
  $('text').textContent = `You chose ${moves[playerChoice]}, Computer chose ${moves[computerChoice]}`;
  $('playAgain').hidden = false;
  container.querySelectorAll('button').forEach(button => { button.disabled = true; button.classList.add('disabled'); });
}

$('playAgain').addEventListener('click', resetGame);
renderMoveButtons();

window.RPSGame = {
  getMoves: () => [...moves],
  setMoves(newMoves) {
    moves = [...newMoves];
    resetGame();
  },
  resetGame
};
