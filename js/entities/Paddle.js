import { Entity } from './Entity.js';

export class Paddle extends Entity {
    constructor(x, y, width, height, speed) {
        super(x, y, width, height, '#00ffcc');
        this.speed = speed;
        this.defaultWidth = width;
        this.powerUpTimer = 0;
    }

    update(input, canvasWidth) {
        if (input.isRight() && this.x < canvasWidth - this.width) {
            this.x += this.speed;
        } else if (input.isLeft() && this.x > 0) {
            this.x -= this.speed;
        }

        // Handle powerup expiration
        if (this.powerUpTimer > 0) {
            this.powerUpTimer--;
            if (this.powerUpTimer <= 0) {
                // Return to normal size, adjust x to keep centered if possible
                const widthDiff = this.width - this.defaultWidth;
                this.width = this.defaultWidth;
                this.x += widthDiff / 2;

                // Keep within bounds
                if (this.x < 0) this.x = 0;
                if (this.x > canvasWidth - this.width) this.x = canvasWidth - this.width;
            }
        }
    }

    draw(renderer) {
        renderer.drawRect(this.x, this.y, this.width, this.height, this.color, this.color, 15);
    }

    widen(duration) {
        if (this.width === this.defaultWidth) {
            const newWidth = this.defaultWidth * 1.5;
            const widthDiff = newWidth - this.defaultWidth;
            this.width = newWidth;
            this.x -= widthDiff / 2;
        }
        this.powerUpTimer = duration; // frames (approx duration * 60)
    }
}
