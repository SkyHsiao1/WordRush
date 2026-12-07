
const board = document.getElementById("board");
const message = document.getElementById("message");
const newGameButton = document.getElementById("new-game");

let gameId = null;
let currentRow = 0;
let currentGuess = "";
let gameOver = true;

// Create 30 tiles
function createBoard() {
    board.innerHTML = "";

    for (let i = 0; i < 30; i++) {
        const tile = document.createElement("div");
        tile.classList.add("tile");
        board.appendChild(tile);
    }
}

// Start a new game
async function newGame() {
    try {
        const response = await fetch("/api/game/new", {
            method: "POST"
        });

        if (!response.ok) throw new Error("Failed to start game");

        const data = await response.json();

        gameId = data.gameId;
        currentRow = 0;
        currentGuess = "";
        gameOver = false;

        createBoard();
        message.textContent = "Guess the 5-letter word!";
    } catch (error) {
        message.textContent = error.message;
    }
}

// Display typed letters
function updateBoard() {
    const tiles = board.children;

    for (let i = 0; i < 5; i++) {
        tiles[currentRow * 5 + i].textContent = currentGuess[i] || "";
    }
}

// Submit a guess
async function submitGuess() {
    if (currentGuess.length !== 5) {
        message.textContent = "Enter 5 letters!";
        return;
    }

    const guess = currentGuess;

    try {
        const response = await fetch("/api/game/guess", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ gameId, guess })
        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.error || "Guess failed";
            return;
        }

        for (let i = 0; i < 5; i++) {
            const tile = board.children[currentRow * 5 + i];
            tile.classList.add(data.result[i]);
        }

        if (data.gameOver) {
            gameOver = true;
            message.textContent = data.won
                ? "Congratulations! You won!"
                : `Game Over! The word was ${data.answer}`;
        } else {
            message.textContent = `${data.attemptsLeft} attempts left`;
        }

        currentRow++;
        currentGuess = "";
    } catch (error) {
        message.textContent = "Could not connect to server";
    }
}

// Keyboard controls
document.addEventListener("keydown", async (event) => {
    if (gameOver) return;

    if (event.key === "Enter") {
        await submitGuess();
    } else if (event.key === "Backspace") {
        currentGuess = currentGuess.slice(0, -1);
        updateBoard();
    } else if (
        /^[a-zA-Z]$/.test(event.key) &&
        currentGuess.length < 5
    ) {
        currentGuess += event.key.toUpperCase();
        updateBoard();
    }
});

newGameButton.addEventListener("click", newGame);

createBoard();
