const express = require("express");
const cors = require("cors");
const path = require("path");

const scoresRouter = require("./routes/scores");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "10kb" }));

// Подключаем API
app.use("/api/scores", scoresRouter);

// Раздаём frontend
app.use(express.static(
    path.join(__dirname, "../frontend")
));

// Проверка сервера
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "Snake Game Server is running"
    });
});

app.listen(PORT, () => {
    console.log(`
    ==========================
       SNAKE GAME SERVER
    ==========================
       http://localhost:${PORT}
    ==========================
    `);
});