export class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;

        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.radius = Math.random() * 3 + 1;
        this.life = 1.0; // 1.0 to 0.0
        this.decay = Math.random() * 0.03 + 0.01;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.radius = Math.max(0, this.radius - 0.05);
    }

    draw(renderer) {
        if (this.life > 0 && this.radius > 0) {
            renderer.ctx.save();
            renderer.ctx.globalAlpha = this.life;
            renderer.drawCircle(this.x, this.y, this.radius, this.color, this.color, 10);
            renderer.ctx.restore();
        }
    }

    isDead() {
        return this.life <= 0 || this.radius <= 0;
    }
}
