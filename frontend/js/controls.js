export class Controls {

    constructor(game) {

        this.game = game;

        this.initKeyboard();
        this.initMobile();
    }

    initKeyboard() {

        document.addEventListener("keydown", (event) => {

            const keys = {
                ArrowUp: "UP",
                ArrowDown: "DOWN",
                ArrowLeft: "LEFT",
                ArrowRight: "RIGHT",
                w: "UP",
                s: "DOWN",
                a: "LEFT",
                d: "RIGHT"
            };

            const direction = keys[event.key];

            if (direction) {

                event.preventDefault();

                this.game.changeDirection(direction);
            }

        });

    }

    initMobile() {

        document.querySelectorAll(
            "[data-direction]"
        ).forEach(button => {

            button.addEventListener("pointerdown", () => {

                this.game.changeDirection(
                    button.dataset.direction
                );

            });

        });

    }

}