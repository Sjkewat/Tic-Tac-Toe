// Game State
const gameState = {
    board: ['', '', '', '', '', '', '', '', ''],
    currentPlayer: 'X',
    gameActive: false,
    difficulty: 'beginner'
};

// DOM Elements
const startScreen = document.getElementById('startScreen');
const gameScreen = document.getElementById('gameScreen');
const gameBoard = document.getElementById('gameBoard');
const turnIndicator = document.getElementById('turnIndicator');
const resultOverlay = document.getElementById('resultOverlay');
const resultTitle = document.getElementById('resultTitle');
const newGameBtn = document.getElementById('newGameBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const resetBtn = document.getElementById('resetBtn');
const diffButtons = document.querySelectorAll('.diff-btn');
const cells = document.querySelectorAll('.cell');

// Winning combinations
const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6] // Diagonals
];

// Difficulty selection
diffButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        diffButtons.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        gameState.difficulty = btn.dataset.level;
    });
});

// Start new game
newGameBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', () => {
    hideResult();
    startGame();
});
resetBtn.addEventListener('click', () => {
    hideResult();
    resetGame();
});

function startGame() {
    startScreen.classList.add('hidden');
    gameScreen.classList.add('active');
    resetBoard();
    gameState.gameActive = true;
    updateTurnIndicator();
}

function resetGame() {
    startScreen.classList.remove('hidden');
    gameScreen.classList.remove('active');
    resetBoard();
    gameState.gameActive = false;
}

function resetBoard() {
    gameState.board = ['', '', '', '', '', '', '', '', ''];
    gameState.currentPlayer = 'X';
    cells.forEach(cell => {
        cell.innerHTML = '';
        cell.classList.remove('taken', 'winner');
    });
}

function updateTurnIndicator() {
    if (gameState.currentPlayer === 'X') {
        turnIndicator.textContent = 'Your Turn';
        turnIndicator.className = 'turn-indicator player-turn';
    } else {
        turnIndicator.textContent = 'Computer Thinking';
        turnIndicator.className = 'turn-indicator computer-turn';
    }
}

// Handle cell click
cells.forEach(cell => {
    cell.addEventListener('click', () => {
        const index = parseInt(cell.dataset.index);
        if (gameState.board[index] === '' && gameState.gameActive && gameState.currentPlayer === 'X') {
            makeMove(index, 'X');
        }
    });
});

function makeMove(index, player) {
    gameState.board[index] = player;
    const cell = cells[index];
    cell.classList.add('taken');

    const symbol = document.createElement('span');
    symbol.className = `symbol ${player.toLowerCase()}`;
    symbol.textContent = player;
    cell.appendChild(symbol);

    // Trigger animation
    setTimeout(() => symbol.classList.add('visible'), 10);

    // Check for win
    const winner = checkWinner();
    if (winner) {
        endGame(winner);
        return;
    }

    // Check for tie
    if (!gameState.board.includes('')) {
        endGame('tie');
        return;
    }

    // Switch player
    if (player === 'X') {
        gameState.currentPlayer = 'O';
        updateTurnIndicator();
        setTimeout(computerMove, 800);
    } else {
        gameState.currentPlayer = 'X';
        updateTurnIndicator();
    }
}

function computerMove() {
    if (!gameState.gameActive) return;

    let index;
    switch (gameState.difficulty) {
        case 'beginner':
            index = getRandomMove();
            break;
        case 'intermediate':
            index = Math.random() < 0.5 ? getBestMove() : getRandomMove();
            break;
        case 'pro':
            index = getBestMove();
            break;
    }

    makeMove(index, 'O');
}

function getRandomMove() {
    const available = gameState.board.map((v, i) => v === '' ? i : null).filter(v => v !== null);
    return available[Math.floor(Math.random() * available.length)];
}

function getBestMove() {
    // Try to win
    for (let pattern of winPatterns) {
        const move = findWinningMove('O', pattern);
        if (move !== -1) return move;
    }

    // Block player win
    for (let pattern of winPatterns) {
        const move = findWinningMove('X', pattern);
        if (move !== -1) return move;
    }

    // Take center
    if (gameState.board[4] === '') return 4;

    // Take corners
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => gameState.board[i] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // Take sides
    const sides = [1, 3, 5, 7];
    const availableSides = sides.filter(i => gameState.board[i] === '');
    if (availableSides.length > 0) {
        return availableSides[Math.floor(Math.random() * availableSides.length)];
    }

    return getRandomMove();
}

function findWinningMove(player, pattern) {
    const cells = pattern.map(i => gameState.board[i]);
    const playerCount = cells.filter(c => c === player).length;
    const emptyCount = cells.filter(c => c === '').length;

    if (playerCount === 2 && emptyCount === 1) {
        return pattern[cells.indexOf('')];
    }
    return -1;
}

function checkWinner() {
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (gameState.board[a] &&
            gameState.board[a] === gameState.board[b] &&
            gameState.board[a] === gameState.board[c]) {

            // Highlight winning cells
            pattern.forEach(i => cells[i].classList.add('winner'));

            return gameState.board[a];
        }
    }
    return null;
}

function endGame(result) {
    gameState.gameActive = false;

    setTimeout(() => {
        resultOverlay.classList.add('show');

        if (result === 'tie') {
            resultTitle.textContent = "It's a Tie!";
            resultTitle.className = 'result-title tie';
        } else if (result === 'X') {
            resultTitle.textContent = 'You Win!';
            resultTitle.className = 'result-title win';
        } else {
            resultTitle.textContent = 'Computer Wins!';
            resultTitle.className = 'result-title lose';
        }
    }, 500);
}

function hideResult() {
    resultOverlay.classList.remove('show');
}