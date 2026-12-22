const $ = (id) => document.getElementById(id);
let round = null;

const moves = document.querySelectorAll('.moves');
console.log(moves);
function computerIndex() {
    const computerChoice = Math.floor(Math.random() * moves.length);
    return computerChoice;
}
function resetGame() {
    round = null;
    const computerChoice = computerIndex();
    $('header').textContent = 'Pick Your Move!';
    $('text').textContent = 'You can change number of rows and rules in the settings';
    $('playAgain').hidden = true;
    return c = { computerChoice };
}
resetGame();

function winner(playerChoice, computerChoice) {
    if (playerChoice === computerChoice) { return 'It\'s a draw'; }
    const distance = (playerChoice - computerChoice + moves.length) % moves.length;
    return distance <= (moves.length - 1) / 2 ? 'You win!' : 'Computer wins!';
}
moves.forEach((move, index) => {
    move.addEventListener('click', () => playRound(index));
})
$('playAgain').addEventListener('click', resetGame);
function playRound(playerChoice) {
    if (round === true) return;
    round = true;
    console.log(playerChoice, c.computerChoice);
    const result = winner(playerChoice, c.computerChoice);
    $('header').textContent = result;
    $('text').textContent = `You chose ${moves[playerChoice].id}, Computer chose ${moves[c.computerChoice].id}`;
    $('playAgain').hidden = false;
}