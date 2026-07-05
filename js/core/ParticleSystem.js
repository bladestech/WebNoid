import { Particle } from '../entities/Particle.js';

export class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    spawn(x, y, color, count = 15) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update();
            if (p.isDead()) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(renderer) {
        // Use additive blending for cooler effects
        renderer.ctx.save();
        renderer.ctx.globalCompositeOperation = 'lighter';
        for (const p of this.particles) {
            p.draw(renderer);
        }
        renderer.ctx.restore();
    }
}
