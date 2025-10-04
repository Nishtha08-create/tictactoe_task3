// --- Global Game State Variables ---
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let isGameActive = false;
let gameMode = null; // 'player' or 'computer'

const WINNING_CONDITIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// --- DOM Elements ---
const authView = document.getElementById('auth-view');
const setupView = document.getElementById('setup-view');
const gameView = document.getElementById('game-view');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const showSignupLink = document.getElementById('show-signup');
const showLoginLink = document.getElementById('show-login');
const loginMessage = document.getElementById('login-message');
const signupMessage = document.getElementById('signup-message');

const startVsPlayerBtn = document.getElementById('start-vs-player');
const startVsComputerBtn = document.getElementById('start-vs-computer');
const logoutBtnSetup = document.getElementById('logout-btn-setup');

const gameStatusDisplay = document.getElementById('game-status');
const currentPlayerDisplay = document.getElementById('current-player-display');
const gameModeDisplay = document.getElementById('game-mode-display');
const cells = document.querySelectorAll('.cell');
const resetBtn = document.getElementById('reset-btn');
const quitBtn = document.getElementById('quit-btn');

// --- View/Page Switching Functions ---

function showView(viewToShow) {
    const allViews = [authView, setupView, gameView];
    allViews.forEach(view => view.classList.add('hidden'));
    viewToShow.classList.remove('hidden');
}

function switchToGameSetup(username) {
    gameStatusDisplay.textContent = `Welcome, ${username}!`;
    showView(setupView);
}

function switchToAuth() {
    // Clear forms and messages
    loginForm.reset();
    signupForm.reset();
    loginMessage.textContent = '';
    signupMessage.textContent = '';
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    showView(authView);
}

// --- Authentication Simulation (Client-Side Only) ---

// In a real app, this would be an API call to a server
const userDatabase = {
    'testuser': 'password123',
    // More users...
};

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    if (userDatabase[username] === password) {
        loginMessage.textContent = 'Login successful!';
        loginMessage.className = 'message success';
        // Simulate a delay before proceeding
        setTimeout(() => switchToGameSetup(username), 500);
    } else {
        loginMessage.textContent = 'Invalid username or password.';
        loginMessage.className = 'message error';
    }
});

signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('signup-username').value;
    const password = document.getElementById('signup-password').value;

    if (userDatabase[username]) {
        signupMessage.textContent = 'Username already exists.';
        signupMessage.className = 'message error';
    } else {
        // In a real app, this would be an API call to register the user
        userDatabase[username] = password;
        signupMessage.textContent = 'Sign up successful! Please log in.';
        signupMessage.className = 'message success';
        setTimeout(() => {
            signupForm.classList.add('hidden');
            loginForm.classList.remove('hidden');
        }, 1000);
    }
});

showSignupLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    loginMessage.textContent = '';
});

showLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    signupMessage.textContent = '';
});

logoutBtnSetup.addEventListener('click', () => {
    switchToAuth();
});

// --- Game Initialization and Setup ---

function startGame(mode) {
    gameMode = mode;
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    isGameActive = true;

    // Reset board appearance
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'winner');
        cell.addEventListener('click', handleCellClick, { once: true });
    });

    gameModeDisplay.textContent = gameMode === 'player' ? 'Mode: Player vs Player' : 'Mode: Player vs Computer';
    updateGameStatus(`Player ${currentPlayer}'s turn`);
    showView(gameView);
}

function updateGameStatus(message) {
    gameStatusDisplay.textContent = message;
    currentPlayerDisplay.textContent = currentPlayer;
    currentPlayerDisplay.className = currentPlayer.toLowerCase();
}

startVsPlayerBtn.addEventListener('click', () => startGame('player'));
startVsComputerBtn.addEventListener('click', () => startGame('computer'));
resetBtn.addEventListener('click', () => startGame(gameMode));
quitBtn.addEventListener('click', () => showView(setupView));


// --- Core Game Logic ---

function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== '' || !isGameActive) {
        // Prevents marking an already marked cell or clicking when game is over
        return;
    }

    // 1. Handle Human Move
    handleMove(clickedCell, clickedCellIndex);

    // 2. Check for game result after human move
    if (checkForWinOrDraw()) return;

    // 3. If VS Computer mode, trigger Computer move
    if (gameMode === 'computer' && isGameActive) {
        // Disable clicks temporarily for computer's turn
        isGameActive = false;
        setTimeout(computerMove, 500); // Small delay for better UX
    }
}

function handleMove(cellElement, index) {
    board[index] = currentPlayer;
    cellElement.textContent = currentPlayer;
    cellElement.classList.add(currentPlayer.toLowerCase());
}

function changePlayer() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateGameStatus(`Player ${currentPlayer}'s turn`);
}

function checkForWinOrDraw() {
    let roundWon = false;
    let winningLine = [];

    for (let i = 0; i < WINNING_CONDITIONS.length; i++) {
        const winCondition = WINNING_CONDITIONS[i];
        let a = board[winCondition[0]];
        let b = board[winCondition[1]];
        let c = board[winCondition[2]];

        if (a === '' || b === '' || c === '') continue;

        if (a === b && b === c) {
            roundWon = true;
            winningLine = winCondition;
            break;
        }
    }

    if (roundWon) {
        isGameActive = false;
        updateGameStatus(`Player ${currentPlayer} Wins! 🎉`);
        
        // Highlight winning cells
        winningLine.forEach(index => {
            cells[index].classList.add('winner');
            cells[index].removeEventListener('click', handleCellClick);
        });
        return true;
    }

    if (!board.includes('')) {
        isGameActive = false;
        updateGameStatus(`It's a Draw! 🤝`);
        return true;
    }

    changePlayer();
    return false;
}

// --- Computer AI Logic (Simple Random Move) ---
function computerMove() {
    const availableCells = [];
    for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
            availableCells.push(i);
        }
    }

    if (availableCells.length > 0) {
        // Simple AI: Pick a random available cell
        const moveIndex = availableCells[Math.floor(Math.random() * availableCells.length)];
        const cellElement = cells[moveIndex];

        handleMove(cellElement, moveIndex);
        
        // Remove the 'once' listener manually for the computer's move
        // This is necessary because the computer move doesn't fire a click event
        cellElement.removeEventListener('click', handleCellClick);
    }
    
    // Re-enable clicks and check for game result
    isGameActive = true;
    checkForWinOrDraw();
}

// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
    switchToAuth(); // Start on the authentication screen
});