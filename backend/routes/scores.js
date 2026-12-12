const express = require("express");
const router = express.Router();

const db = require("../database");

// Получить топ-10 игроков
router.get("/", (req, res) => {
    try {
        const scores = db.prepare(`
            SELECT player_name, MAX(score) AS score
            FROM scores
            GROUP BY player_name
            ORDER BY score DESC
            LIMIT 10
        `).all();

        res.json(scores);

    } catch (error) {
        res.status(500).json({
            message: "Ошибка получения рекордов"
        });
    }
});

// Сохранить результат
router.post("/", (req, res) => {
    try {
        const { playerName, score } = req.body;

        if (
            typeof playerName !== "string" ||
            playerName.trim().length < 1 ||
            playerName.trim().length > 20
        ) {
            return res.status(400).json({
                message: "Имя должно содержать от 1 до 20 символов"
            });
        }

        if (
            !Number.isSafeInteger(score) ||
            score < 0 ||
            score > 100000
        ) {
            return res.status(400).json({
                message: "Некорректный результат"
            });
        }

        const result = db.prepare(`
            INSERT INTO scores (player_name, score)
            VALUES (?, ?)
        `).run(playerName.trim(), score);

        res.status(201).json({
            message: "Результат сохранён",
            id: result.lastInsertRowid
        });

    } catch (error) {
        res.status(500).json({
            message: "Ошибка сохранения результата"
        });
    }
});

module.exports = router;