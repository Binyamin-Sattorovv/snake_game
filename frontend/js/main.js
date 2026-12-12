import { SnakeGame } from "./game.js";
import { Controls } from "./controls.js";

import {
    saveScore,
    getLeaderboard
} from "./api.js";

// HTML элементы
const canvas = document.getElementById("gameCanvas");

const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("bestScore");
const speedElement = document.getElementById("speed");

const overlay = document.getElementById("overlay");

const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");

const startBtn = document.getElementById("startBtn");

const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const leaderboardElement = document.getElementById("leaderboard");

let bestScore = Number(
    localStorage.getItem("snakeBestScore") || 0
);

bestScoreElement.textContent = bestScore;

// Игровой движок
const game = new SnakeGame(canvas, {

    onScoreChange(score, speed) {

        scoreElement.textContent = score;
        speedElement.textContent = speed;

    },

    onStateChange(state) {

        if (state === "running") {

            overlay.style.display = "none";
            pauseBtn.textContent = "ПАУЗА";

        }

        if (state === "paused") {

            overlay.style.display = "flex";

            overlayTitle.textContent = "ПАУЗА";
            overlayText.textContent = "Игра приостановлена";

            startBtn.textContent = "ПРОДОЛЖИТЬ";

            pauseBtn.textContent = "ПРОДОЛЖИТЬ";

        }

        if (state === "over") {

            overlay.style.display = "flex";

            overlayTitle.textContent = "GAME OVER";

            overlayText.textContent =
                `Твой результат: ${game.score}`;

            startBtn.textContent = "ИГРАТЬ СНОВА";

            pauseBtn.textContent = "ПАУЗА";

        }

    },

    async onGameOver(score) {

        if (score > bestScore) {

            bestScore = score;

            localStorage.setItem(
                "snakeBestScore",
                bestScore
            );

            bestScoreElement.textContent = bestScore;

        }

        if (score > 0) {

            const playerName =
                localStorage.getItem("snakePlayerName") ||
                prompt("Введите ваше имя:") ||
                "Player";

            localStorage.setItem(
                "snakePlayerName",
                playerName.slice(0, 20)
            );

            await saveScore(
                playerName.slice(0, 20),
                score
            );

            loadLeaderboard();

        }

    }

});

// Подключаем управление
new Controls(game);

// Начать игру
startBtn.addEventListener("click", () => {

    if (game.state === "paused") {

        game.resume();

    } else {

        game.start();

    }

});

// Пауза
pauseBtn.addEventListener("click", () => {

    if (game.state === "running") {

        game.pause();

    } else if (game.state === "paused") {

        game.resume();

    }

});

// Перезапуск
restartBtn.addEventListener("click", () => {

    clearInterval(game.timer);

    game.reset();
    game.start();

});

// Таблица рекордов
async function loadLeaderboard() {

    const scores = await getLeaderboard();

    leaderboardElement.innerHTML = "";

    if (scores.length === 0) {

        leaderboardElement.innerHTML =
            "<p>Пока нет рекордов</p>";

        return;
    }

    scores.forEach((player, index) => {

        const item = document.createElement("div");

        item.className = "leaderboard-item";

        const position = document.createElement("span");
        position.textContent = `${index + 1}. ${player.player_name}`;

        const score = document.createElement("span");
        score.textContent = player.score;

        item.append(position, score);

        leaderboardElement.appendChild(item);

    });

}

// Загружаем рекорды при запуске
loadLeaderboard();