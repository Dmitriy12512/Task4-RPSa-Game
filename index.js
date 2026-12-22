const $ = (id) => document.getElementById(id);
const container = $('button-container');

let round = false;
let moves = Array.from(
  document.querySelectorAll('.moves'),
  button => button.textContent.trim()
);
let computerChoice = null;
let roundReady = false;

async function resetGame() {
  round = false;
  roundReady = false;
  computerChoice = null;
  $('header').textContent = 'Pick Your Move!';
  $('text').textContent = 'You can change number of rows and rules in the settings';
  $('playAgain').hidden = true;
  $('computerReveal').hidden = true;
  $('computerReveal').textContent = '';
  $('computerCommitment').textContent = '';
  renderMoveButtons();

  const aRound = await RoundCommitment.create(moves);
  computerChoice = aRound.index;
  $('computerCommitment').textContent = `Computer commitment: ${aRound.commitment}`;
  roundReady = true;
  renderMoveButtons();
}

function renderMoveButtons() {
  container.replaceChildren();
  moves.forEach((move, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button moves';
    button.textContent = move;
    button.disabled = round || !roundReady;
    button.classList.toggle('disabled', round || !roundReady);
    button.addEventListener('click', () => playRound(index));
    container.append(button);
  });
}

function winner(playerChoice, selectedComputerChoice) {
  if (playerChoice === selectedComputerChoice) return "It's a draw";
  const distance = (playerChoice - selectedComputerChoice + moves.length) % moves.length;
  return distance <= (moves.length - 1) / 2 ? 'You win!' : 'Computer wins!';
}

async function playRound(playerChoice) {
  if (round || !roundReady) return;
  round = true;
  const result = winner(playerChoice, computerChoice);
  $('header').textContent = result;
  $('playAgain').hidden = false;
  container.querySelectorAll('button').forEach(button => {
    button.disabled = true;
    button.classList.add('disabled');
  });

  const reveal = await RoundCommitment.reveal();
  $('text').textContent = `You chose ${moves[playerChoice]}, Computer choose ${reveal.move}`;
  $('computerReveal').textContent =
    `key: ${reveal.key}${reveal.isValid ? ' (commitment verified)' : ' (commitment failed)'}`;
  $('computerReveal').hidden = false;
}

$('playAgain').addEventListener('click', resetGame);
resetGame();

window.RPSGame = {
  getMoves: () => [...moves],
  setMoves(newMoves) {
    moves = [...newMoves];
    resetGame();
  },
  resetGame
};
