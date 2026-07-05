export class Input {
    constructor() {
        this.keys = {};

        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    isDown(keyCode) {
        return this.keys[keyCode] === true;
    }

    isLeft() {
        return this.isDown('ArrowLeft') || this.isDown('KeyA');
    }

    isRight() {
        return this.isDown('ArrowRight') || this.isDown('KeyD');
    }

    isAction() {
        return this.isDown('Space') || this.isDown('Enter');
    }
}
