const $ = (id) => document.getElementById(id);

const container = $('button-container');
let round = false;
let moves = Array.from(
  document.querySelectorAll('.moves'),
  button => button.textContent.trim()
);
let activeRoundId = null;
let roundReady = false;

async function resetGame() {
  round = false;
  roundReady = false;
  activeRoundId = null;
  $('header').textContent = 'Pick Your Move!';
  $('text').textContent = 'You can change number of rows and rules in the settings';
  $('playAgain').hidden = true;
  $('computerReveal').hidden = true;
  $('computerReveal').textContent = '';
  $('computerCommitment').textContent = 'Starting round...';
  renderMoveButtons();

  try {
    const res = await fetch('/api/round', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moves })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to start round.');

    activeRoundId = data.roundId;
    $('computerCommitment').textContent = `Computer commitment: ${data.commitment}`;
    roundReady = true;
    renderMoveButtons();
  } catch (err) {
    $('computerCommitment').textContent = err.message;
  }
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

async function playRound(playerChoice) {
  if (round || !roundReady || !activeRoundId) return;
  round = true;
  container.querySelectorAll('button').forEach(button => {
    button.disabled = true;
    button.classList.add('disabled');
  });

  try {
    const res = await fetch(`/api/round/${encodeURIComponent(activeRoundId)}/play`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerChoice })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to play round.');

    $('header').textContent = data.result;
    $('text').textContent = `You chose ${data.playerMove}, Computer chose ${data.computerMove}`;
    $('computerReveal').textContent = `key: ${data.key}`;
    $('computerReveal').hidden = false;
    $('playAgain').hidden = false;
  } catch (err) {
    $('header').textContent = 'Error';
    $('text').textContent = err.message;
    $('playAgain').hidden = false;
  }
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