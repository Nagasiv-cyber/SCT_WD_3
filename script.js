/**
 * Game state management and logic for Tic-Tac-Toe
 */

const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status-text');
const restartBtn = document.getElementById('restart-btn');
const modeRadios = document.getElementsByName('game-mode');

let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let isPvC = false; // Player vs Computer mode

const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Initialize Game
function initGame() {
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });
    restartBtn.addEventListener('click', restartGame);
    
    modeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            isPvC = e.target.value === 'pvc';
            restartGame();
        });
    });
}

function handleCellClick(e) {
    const cell = e.target;
    const cellIndex = parseInt(cell.getAttribute('data-index'));

    // Prevent clicking if cell is full or game is over, or if it's computer's turn
    if (board[cellIndex] !== '' || !gameActive || (isPvC && currentPlayer === 'O')) {
        return;
    }

    makeMove(cellIndex, currentPlayer);
    
    // If PvC mode and game is still active, trigger computer move
    if (gameActive && isPvC) {
        setTimeout(computerMove, 500); // Small delay for realism
    }
}

function makeMove(index, player) {
    board[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());

    checkResult();

    if (gameActive) {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        updateStatus();
    }
}

function updateStatus() {
    const colorClass = currentPlayer === 'X' ? 'highlight-x' : 'highlight-o';
    statusText.innerHTML = `Player <span class="${colorClass}">${currentPlayer}</span>'s Turn`;
}

function checkResult() {
    let roundWon = false;
    let winningCells = [];

    for (let i = 0; i < winConditions.length; i++) {
        const [a, b, c] = winConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            winningCells = [a, b, c];
            break;
        }
    }

    if (roundWon) {
        const colorClass = currentPlayer === 'X' ? 'highlight-x' : 'highlight-o';
        statusText.innerHTML = `Player <span class="${colorClass}">${currentPlayer}</span> Wins!`;
        gameActive = false;
        winningCells.forEach(index => cells[index].classList.add('winning-cell'));
        return;
    }

    const roundDraw = !board.includes('');
    if (roundDraw) {
        statusText.innerHTML = 'Game Ended in a <span style="color: #fff;">Draw!</span>';
        gameActive = false;
        return;
    }
}

function restartGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    updateStatus();

    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell'; // reset classes
    });
}

// ==========================================
// Computer AI Logic (Minimax Algorithm)
// ==========================================

function computerMove() {
    if (!gameActive) return;
    
    statusText.innerHTML = `Computer <span class="highlight-o">O</span> is thinking...`;
    
    // Find the best move using minimax
    let bestScore = -Infinity;
    let move;
    
    // Optimize first move to be center or random corner if board is completely empty
    const emptySpots = board.filter(s => s === '').length;
    if (emptySpots === 9) {
        move = [0, 2, 4, 6, 8][Math.floor(Math.random() * 5)];
    } else if (emptySpots === 8 && board[4] === '') {
        // If player didn't take center, take it
        move = 4;
    } else {
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = 'O'; // Try move
                let score = minimax(board, 0, false);
                board[i] = ''; // Undo move
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
    }

    makeMove(move, 'O');
}

const scores = {
    'O': 10,
    'X': -10,
    'tie': 0
};

function checkWinnerForMinimax() {
    for (let i = 0; i < winConditions.length; i++) {
        const [a, b, c] = winConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    if (!board.includes('')) return 'tie';
    return null;
}

function minimax(boardState, depth, isMaximizing) {
    let result = checkWinnerForMinimax();
    if (result !== null) {
        if (result === 'O') return scores[result] - depth;
        if (result === 'X') return scores[result] + depth;
        return 0; // tie
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === '') {
                boardState[i] = 'O';
                let score = minimax(boardState, depth + 1, false);
                boardState[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === '') {
                boardState[i] = 'X';
                let score = minimax(boardState, depth + 1, true);
                boardState[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Start the game
initGame();
