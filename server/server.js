
const express = require("express");
const path = require("path");
const { randomUUID } = require("crypto");
const words = require("./words.json");

const app = express();
const PORT = 3000;

// Allow the server to receive JSON data
app.use(express.json());

// Serve the frontend files
app.use(express.static(path.join(__dirname, "../public")));

const games = new Map();

// Start a new game
app.post("/api/game/new", (req, res) => {
    const gameId = randomUUID();
    const word = words[Math.floor(Math.random() * words.length)];

    games.set(gameId, {
        word,
        attemptsLeft: 6,
        guesses: [],
        gameOver: false
    });

    res.status(201).json({
        gameId,
        message: "New game started",
        attemptsLeft: 6
    });
});

// Submit a guess
app.post("/api/game/guess", (req, res) => {
    const { gameId, guess } = req.body;
    const game = games.get(gameId);

    if (!game) {
        return res.status(404).json({
            error: "Game not found"
        });
    }

    if (game.gameOver) {
        return res.status(409).json({
            error: "Game has already ended"
        });
    }

    if (typeof guess !== "string" || !/^[a-zA-Z]{5}$/.test(guess)) {
        return res.status(400).json({
            error: "Guess must contain exactly 5 letters"
        });
    }

    const userGuess = guess.toUpperCase();
    const result = Array(5).fill("absent");
    const remaining = {};

    // Check green letters first
    for (let i = 0; i < 5; i++) {
        if (userGuess[i] === game.word[i]) {
            result[i] = "correct";
        } else {
            const letter = game.word[i];
            remaining[letter] = (remaining[letter] || 0) + 1;
        }
    }

    // Check yellow letters
    for (let i = 0; i < 5; i++) {
        const letter = userGuess[i];

        if (result[i] === "absent" && remaining[letter] > 0) {
            result[i] = "present";
            remaining[letter]--;
        }
    }

    game.attemptsLeft--;

    const won = userGuess === game.word;
    game.gameOver = won || game.attemptsLeft === 0;

    game.guesses.push({
        word: userGuess,
        result
    });

    res.json({
        result,
        attemptsLeft: game.attemptsLeft,
        gameOver: game.gameOver,
        won,
        ...(game.gameOver ? { answer: game.word } : {})
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});