const g = (id) => document.getElementById(id);

const settingsModal = g('modal-page');
const movesList = g('movesList');
const settingsError = g('settingsError');
const rulesVisualization = g('rulesVisualization');
let settingsDraft = [];
let draggedRow = null;

function setError(message = '') {
  if (settingsError) settingsError.textContent = message;
}

function makeRandomNames(count = 2) {
  const consonants = 'bcdfghjklmnpqrstvwxyz';
  const vowels = 'aeiou';
  const names = [];

  for (let n = 0; n < count; n++) {
    let name = '';
    const syllables = 2;

    for (let i = 0; i < syllables; i++) {
      const consonant =
        consonants[Math.floor(Math.random() * consonants.length)];
      const vowel =
        vowels[Math.floor(Math.random() * vowels.length)];
      name += consonant + vowel;
    }

    names.push(name.charAt(0).toUpperCase() + name.slice(1));
  }

  return names;
}


function openSettings() {
  settingsDraft = window.RPSGame.getMoves();
  setError();
  renderSettings();
  settingsModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeSettings() {
  settingsModal.hidden = true;
  document.body.style.overflow = '';
  setError();
}

function renderRulesVisualization() {
  rulesVisualization.replaceChildren();

  const names = settingsDraft.map((name, index) => name.trim() || `Move ${index + 1}`);
  const winsAhead = (names.length - 1) / 2;
  const table = document.createElement('table');
  table.className = 'rules-table';

  const header = table.createTHead().insertRow();
  const corner = document.createElement('th');
  corner.textContent = 'You \\ Computer';
  header.append(corner);

  names.forEach(name => {
    const th = document.createElement('th');
    th.textContent = name;
    header.append(th);
  });

  const body = table.createTBody();
  names.forEach((playerName, playerIndex) => {
    const row = body.insertRow();
    const playerHeader = document.createElement('th');
    playerHeader.textContent = playerName;
    row.append(playerHeader);

    names.forEach((computerName, computerIndex) => {
      const cell = row.insertCell();

      if (playerIndex === computerIndex) {
        cell.textContent = 'Draw';
        cell.className = 'rules-result rules-draw';
        return;
      }

      const distance =
        (playerIndex - computerIndex + names.length) % names.length;
      if (distance <= winsAhead) {
        cell.textContent = 'Win';
        cell.className = 'rules-result rules-win';
      } else {
        cell.textContent = 'Lose';
        cell.className = 'rules-result rules-loss';
      }
    });
  });

  rulesVisualization.append(table);
}

function renderSettings() {
  movesList.replaceChildren();

  settingsDraft.forEach((name, index) => {
    const row = document.createElement('li');
    row.className = 'move-row';
    row.draggable = true;
    row.dataset.index = String(index);

    const handle = document.createElement('span');
    handle.className = 'drag-handle';
    handle.textContent = '⠿';
    handle.setAttribute('aria-hidden', 'true');

    const number = document.createElement('span');
    number.className = 'move-number';
    number.textContent = `${index + 1}.`;

    const input = document.createElement('input');
    input.className = 'move-name-input';
    input.type = 'text';
    input.maxLength = 24;
    input.value = name;
    input.addEventListener('input', () => {
      settingsDraft[index] = input.value;
      renderRulesVisualization();
    });

    row.append(handle, number, input);
    row.addEventListener('dragstart', event => {
      draggedRow = row;
      row.classList.add('dragging');
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('dragging');
      draggedRow = null;
      movesList.querySelectorAll('.move-row').forEach(item => {
        item.classList.remove('drag-over');
      });
    });
    row.addEventListener('dragover', event => {
      event.preventDefault();
      if (draggedRow && draggedRow !== row) row.classList.add('drag-over');
    });
    row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
    row.addEventListener('drop', event => {
      event.preventDefault();
      row.classList.remove('drag-over');
      if (!draggedRow || draggedRow === row) return;

      const from = Number(draggedRow.dataset.index);
      const to = Number(row.dataset.index);
      const [moved] = settingsDraft.splice(from, 1);
      settingsDraft.splice(to, 0, moved);
      renderSettings();
    });
    movesList.append(row);
  });

  g('deleteMoves').disabled = settingsDraft.length <= 3;
  renderRulesVisualization();
}

function addMoves() {
  const newNames = makeRandomNames();
  if (newNames.length < 2) {
    setError('Not enough unused move names are available.');
    return;
  }

  settingsDraft.push(...newNames);
  setError();
  renderSettings();
}

function removeMoves() {
  if (settingsDraft.length > 3) {
    settingsDraft.splice(-2, 2);
    renderSettings();
  }
}

function applySettings() {
  const cleaned = settingsDraft.map(name => name.trim());
  if (cleaned.length < 3 || cleaned.length % 2 === 0) {
    setError('The number of moves must be odd and at least 3.');
    return;
  }
  if (cleaned.some(name => !name)) {
    setError('Move names cannot be empty.');
    return;
  }
  const normalized = cleaned.map(name => name.toLocaleLowerCase());
  if (new Set(normalized).size !== normalized.length) {
    setError('Every move must have a unique name.');
    return;
  }

  window.RPSGame.setMoves(cleaned);
  closeSettings();
}

g('settingsButton').addEventListener('click', openSettings);
g('closeButton').addEventListener('click', closeSettings);
g('saveButton').addEventListener('click', applySettings);
g('addMoves').addEventListener('click', addMoves);
g('deleteMoves').addEventListener('click', removeMoves);

const resetButton = g('resetButton');
if (resetButton) {
  resetButton.addEventListener('click', () => {
    settingsDraft = window.RPSGame.getMoves();
    setError();
    renderSettings();
  });
}

settingsModal.addEventListener('click', event => {
  if (event.target === settingsModal) closeSettings();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !settingsModal.hidden) closeSettings();
});
