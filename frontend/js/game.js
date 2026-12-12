export class SnakeGame {

    constructor(canvas, callbacks = {}) {

        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.gridSize = 20;
        this.tileCount = canvas.width / this.gridSize;

        this.callbacks = callbacks;

        this.timer = null;
        this.state = "ready";

        this.reset();
    }

    reset() {

        this.snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];

        this.direction = "RIGHT";
        this.nextDirection = "RIGHT";

        this.score = 0;
        this.speed = 1;

        this.food = this.createFood();

        this.draw();

        this.updateUI();
    }

    createFood() {

        let food;

        do {

            food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };

        } while (
            this.snake.some(
                part => part.x === food.x && part.y === food.y
            )
        );

        return food;
    }

    start() {

        if (this.state === "running") return;

        if (this.state === "over") {
            this.reset();
        }

        this.state = "running";

        this.callbacks.onStateChange?.("running");

        this.runLoop();
    }

    runLoop() {

        clearInterval(this.timer);

        const interval = Math.max(
            55,
            150 - (this.speed - 1) * 10
        );

        this.timer = setInterval(() => {
            this.update();
        }, interval);
    }

    pause() {

        if (this.state !== "running") return;

        clearInterval(this.timer);

        this.state = "paused";

        this.callbacks.onStateChange?.("paused");
    }

    resume() {

        if (this.state !== "paused") return;

        this.state = "running";

        this.callbacks.onStateChange?.("running");

        this.runLoop();
    }

    changeDirection(direction) {

        const opposite = {
            UP: "DOWN",
            DOWN: "UP",
            LEFT: "RIGHT",
            RIGHT: "LEFT"
        };

        if (direction === opposite[this.direction]) {
            return;
        }

        this.nextDirection = direction;
    }

    update() {

        this.direction = this.nextDirection;

        const head = { ...this.snake[0] };

        switch (this.direction) {

            case "UP":
                head.y--;
                break;

            case "DOWN":
                head.y++;
                break;

            case "LEFT":
                head.x--;
                break;

            case "RIGHT":
                head.x++;
                break;
        }

        // Столкновение со стенами
        if (
            head.x < 0 ||
            head.y < 0 ||
            head.x >= this.tileCount ||
            head.y >= this.tileCount
        ) {
            this.gameOver();
            return;
        }

        const eating =
            head.x === this.food.x &&
            head.y === this.food.y;

        // Если еда не съедена, хвост перемещается.
        // Поэтому можно безопасно войти в старую клетку хвоста.
        const body = eating
            ? this.snake
            : this.snake.slice(0, -1);

        // Столкновение с телом
        if (
            body.some(
                part => part.x === head.x && part.y === head.y
            )
        ) {
            this.gameOver();
            return;
        }

        this.snake.unshift(head);

        if (eating) {

            this.score += 10;

            this.speed = Math.floor(this.score / 50) + 1;

            if (this.snake.length === this.tileCount ** 2) {
                this.gameOver();
                return;
            }

            this.food = this.createFood();

            this.callbacks.onScoreChange?.(
                this.score,
                this.speed
            );

            // Увеличиваем скорость
            this.runLoop();

        } else {

            this.snake.pop();
        }

        this.updateUI();
        this.draw();
    }

    updateUI() {

        this.callbacks.onScoreChange?.(
            this.score,
            this.speed
        );
    }

    gameOver() {

        clearInterval(this.timer);

        this.state = "over";

        this.callbacks.onStateChange?.("over");

        this.callbacks.onGameOver?.(this.score);

        this.draw();
    }

    draw() {

        const ctx = this.ctx;
        const size = this.gridSize;

        // Фон
        ctx.fillStyle = "#101a2a";
        ctx.fillRect(
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );

        // Сетка
        ctx.strokeStyle = "#19263a";
        ctx.lineWidth = 1;

        for (let i = 0; i <= this.tileCount; i++) {

            ctx.beginPath();

            ctx.moveTo(i * size, 0);
            ctx.lineTo(i * size, this.canvas.height);

            ctx.stroke();

            ctx.beginPath();

            ctx.moveTo(0, i * size);
            ctx.lineTo(this.canvas.width, i * size);

            ctx.stroke();
        }

        // Еда
        ctx.fillStyle = "#ff5577";

        ctx.beginPath();

        ctx.arc(
            this.food.x * size + size / 2,
            this.food.y * size + size / 2,
            size / 2.8,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Змейка
        this.snake.forEach((part, index) => {

            ctx.fillStyle = index === 0
                ? "#35e89a"
                : "#1dbb79";

            ctx.beginPath();

            ctx.roundRect(
                part.x * size + 2,
                part.y * size + 2,
                size - 4,
                size - 4,
                5
            );

            ctx.fill();

        });

    }

}