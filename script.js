const grid = document.querySelector('.grid');
const statusText = document.querySelector('.status');
const restartBtn = document.querySelector('.restart-btn');
const resetBestBtn = document.querySelector('.reset-best-btn');
const scoreText = document.querySelector('.score');
const timerText = document.querySelector('.timer');
const bestText = document.querySelector('.best');

const symbols = ['🍒','🍋','🍉','⭐','👾','🎮','💎','🔥'];
let cards = [];
let flipped = [];
let matchedPairs = 0;
let moves = 0;
let timer = 0;
let timerInterval;
let gameOver = false;

// Load best score/time from localStorage
let bestScore = localStorage.getItem('memoryBestScore');
let bestTime = localStorage.getItem('memoryBestTime');

function updateBestText() {
  if (bestScore && bestTime) {
    bestText.textContent = `Best: ${bestScore} moves in ${bestTime}s`;
  } else {
    bestText.textContent = 'Best: -- moves in --s';
  }
}

function createBoard() {
  grid.innerHTML = '';
  matchedPairs = 0;
  flipped = [];
  moves = 0;
  timer = 0;
  gameOver = false;
  clearInterval(timerInterval);

  // reset UI
  statusText.textContent = 'Find all the pairs!';
  scoreText.textContent = 'Moves: 0';
  timerText.textContent = 'Time: 0s';

  // duplicate + shuffle symbols
  cards = [...symbols, ...symbols].sort(() => 0.5 - Math.random());

  cards.forEach(symbol => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.symbol = symbol;

    const cardInner = document.createElement('div');
    cardInner.classList.add('card-inner');

    const cardFront = document.createElement('div');
    cardFront.classList.add('card-front');
    cardFront.textContent = '?'; // front shows a placeholder

    const cardBack = document.createElement('div');
    cardBack.classList.add('card-back');
    cardBack.textContent = symbol;

    cardInner.appendChild(cardFront);
    cardInner.appendChild(cardBack);
    card.appendChild(cardInner);

    card.addEventListener('click', flipCard);
    grid.appendChild(card);
  });

  updateBestText();
}

function startTimer() {
  timerInterval = setInterval(() => {
    if (!gameOver) {
      timer++;
      timerText.textContent = `Time: ${timer}s`;
    }
  }, 1000);
}

function flipCard() {
  if (gameOver) return;
  if (this.classList.contains('flipped') || this.classList.contains('matched')) return;
  if (flipped.length === 2) return;

  if (moves === 0 && timer === 0) {
    startTimer(); // start timer on first flip
  }

  this.classList.add('flipped');
  flipped.push(this);

  if (flipped.length === 2) {
    moves++;
    scoreText.textContent = `Moves: ${moves}`;
    setTimeout(checkMatch, 800);
  }
}

function checkMatch() {
  const [card1, card2] = flipped;
  if (card1.dataset.symbol === card2.dataset.symbol) {
    card1.classList.add('matched');
    card2.classList.add('matched');
    matchedPairs++;
    if (matchedPairs === symbols.length) {
      gameOver = true;
      clearInterval(timerInterval);
      statusText.textContent = `🎉 You matched them all in ${moves} moves and ${timer}s!`;

      // Check for new best score
      if (!bestScore || moves < bestScore || (moves == bestScore && timer < bestTime)) {
        bestScore = moves;
        bestTime = timer;
        localStorage.setItem('memoryBestScore', bestScore);
        localStorage.setItem('memoryBestTime', bestTime);
        updateBestText();
        statusText.textContent += ' 🏆 New Best!';
      }
    }
  } else {
    card1.classList.remove('flipped');
    card2.classList.remove('flipped');
  }
  flipped = [];
}

function resetBest() {
  localStorage.removeItem('memoryBestScore');
  localStorage.removeItem('memoryBestTime');
  bestScore = null;
  bestTime = null;
  updateBestText();
}

restartBtn.addEventListener('click', createBoard);
resetBestBtn.addEventListener('click', resetBest);

// Start game on load
createBoard();
