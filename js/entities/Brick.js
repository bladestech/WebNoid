import { Entity } from './Entity.js';

export class Brick extends Entity {
    constructor(x, y, width, height, color, scoreValue) {
        super(x, y, width, height, color);
        this.scoreValue = scoreValue;
        this.status = 1; // 1 = active, 0 = destroyed
    }

    hit() {
        this.status = 0;
        return this.scoreValue;
    }

    draw(renderer) {
        if (this.status > 0) {
            renderer.drawRect(this.x, this.y, this.width, this.height, this.color, this.color, 10);

            // Draw an inner lighter rect for a 3D-ish tech look
            renderer.ctx.save();
            renderer.ctx.fillStyle = 'rgba(255,255,255,0.2)';
            renderer.ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height / 2);
            renderer.ctx.restore();
        }
    }
}

export class NormalBrick extends Brick {
    constructor(x, y, width, height) {
        super(x, y, width, height, '#0095DD', 10);
    }
}

export class MultiHitBrick extends Brick {
    constructor(x, y, width, height, hits = 3) {
        super(x, y, width, height, '#ff9900', 30);
        this.hits = hits;
        this.maxHits = hits;
        this.colors = ['#ff0000', '#ff5500', '#ff9900']; // 1 hit left, 2 hits left, 3+ hits left
    }

    hit() {
        this.hits--;
        if (this.hits <= 0) {
            this.status = 0;
            return this.scoreValue;
        } else {
            // Change color based on hits left
            this.color = this.colors[Math.min(this.hits - 1, 2)];
            return 5; // small score for hitting
        }
    }
}

export class IndestructibleBrick extends Brick {
    constructor(x, y, width, height) {
        super(x, y, width, height, '#666666', 0);
        this.status = 2; // special status for indestructible
    }

    hit() {
        // Do nothing, don't destroy
        return 0;
    }
}

export class ExplodingBrick extends Brick {
    constructor(x, y, width, height) {
        super(x, y, width, height, '#ff00ff', 50);
    }

    hit() {
        this.status = 0;
        // In a full implementation, we'd trigger an area-of-effect here.
        // The game loop will look for this type and handle the explosion logic.
        return this.scoreValue;
    }
}
