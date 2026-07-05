import { Entity } from './Entity.js';

export class Ball extends Entity {
    constructor(x, y, radius, speed) {
        super(x, y, radius * 2, radius * 2, '#ff0055');
        this.radius = radius;
        this.baseSpeed = speed;
        this.currentSpeed = speed;

        // Initial velocity direction
        const angle = -Math.PI / 4; // Start moving up and right
        this.dx = Math.cos(angle) * this.currentSpeed;
        this.dy = Math.sin(angle) * this.currentSpeed;

        this.active = false; // False when attached to paddle

        // Effects
        this.powerUpTimer = 0;
    }

    update(canvasWidth, canvasHeight) {
        if (!this.active) return;

        this.x += this.dx;
        this.y += this.dy;

        // Manage powerup timer
        if (this.powerUpTimer > 0) {
            this.powerUpTimer--;
            if (this.powerUpTimer <= 0) {
                this.resetSpeed();
            }
        }
    }

    draw(renderer) {
        renderer.drawCircle(this.x, this.y, this.radius, this.color, this.color, 20);
    }

    attachToPaddle(paddle) {
        this.active = false;
        this.x = paddle.x + paddle.width / 2;
        this.y = paddle.y - this.radius - 1;
    }

    launch() {
        this.active = true;
        // Launch upwards with a slight random angle to prevent pure vertical bouncing
        const randomAngleOffset = (Math.random() - 0.5) * 0.5;
        const angle = -Math.PI / 2 + randomAngleOffset;

        // Ensure minimum horizontal movement
        let vx = Math.cos(angle) * this.currentSpeed;
        const vy = Math.sin(angle) * this.currentSpeed;

        if (Math.abs(vx) < 1.0) {
            vx = vx < 0 ? -1.0 : 1.0;
        }

        this.dx = vx;
        this.dy = vy;
    }

    bounce(normalX, normalY) {
         // Dot product of velocity and normal
        const dotProduct = (this.dx * normalX) + (this.dy * normalY);

        // Reflection formula: v_new = v - 2 * (v . n) * n
        this.dx = this.dx - 2 * dotProduct * normalX;
        this.dy = this.dy - 2 * dotProduct * normalY;

        // Add a slight variance to prevent getting stuck in infinite loops
        const angleVariance = (Math.random() - 0.5) * 0.05;
        const speed = Math.sqrt(this.dx*this.dx + this.dy*this.dy);
        let angle = Math.atan2(this.dy, this.dx);
        angle += angleVariance;
        this.dx = Math.cos(angle) * speed;
        this.dy = Math.sin(angle) * speed;

        // Ensure minimum horizontal speed so it doesn't bounce straight up and down
        if (Math.abs(this.dx) < speed * 0.2) {
             this.dx = this.dx < 0 ? -speed * 0.2 : speed * 0.2;
             // renormalize
             const newSpeed = Math.sqrt(this.dx*this.dx + this.dy*this.dy);
             this.dx = (this.dx / newSpeed) * speed;
             this.dy = (this.dy / newSpeed) * speed;
        }
    }

    setSpeed(speedMultiplier, duration) {
        this.currentSpeed = this.baseSpeed * speedMultiplier;
        // Re-normalize velocity vector with new speed
        const currentMag = Math.sqrt(this.dx * this.dx + this.dy * this.dy);
        if (currentMag > 0) {
            this.dx = (this.dx / currentMag) * this.currentSpeed;
            this.dy = (this.dy / currentMag) * this.currentSpeed;
        }
        this.powerUpTimer = duration;
    }

    resetSpeed() {
        this.currentSpeed = this.baseSpeed;
        const currentMag = Math.sqrt(this.dx * this.dx + this.dy * this.dy);
        if (currentMag > 0) {
            this.dx = (this.dx / currentMag) * this.currentSpeed;
            this.dy = (this.dy / currentMag) * this.currentSpeed;
        }
    }
}
