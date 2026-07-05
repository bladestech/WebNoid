import { Entity } from './Entity.js';

export class PowerUp extends Entity {
    constructor(x, y, type) {
        super(x, y, 20, 20, '#ffffff'); // Color overwritten by subclasses
        this.type = type;
        this.speed = 2;
        this.active = true;
    }

    update() {
        this.y += this.speed;
    }

    draw(renderer) {
        if (!this.active) return;

        // Draw a diamond shape for powerups
        renderer.ctx.save();
        renderer.ctx.fillStyle = this.color;
        renderer.ctx.shadowColor = this.color;
        renderer.ctx.shadowBlur = 15;

        renderer.ctx.beginPath();
        renderer.ctx.moveTo(this.x + this.width / 2, this.y);
        renderer.ctx.lineTo(this.x + this.width, this.y + this.height / 2);
        renderer.ctx.lineTo(this.x + this.width / 2, this.y + this.height);
        renderer.ctx.lineTo(this.x, this.y + this.height / 2);
        renderer.ctx.closePath();
        renderer.ctx.fill();

        // Letter indicator
        renderer.ctx.fillStyle = '#000';
        renderer.ctx.shadowBlur = 0;
        renderer.ctx.font = '12px Arial';
        renderer.ctx.textAlign = 'center';
        renderer.ctx.textBaseline = 'middle';
        let letter = '';
        if (this.type === 'WIDER_PADDLE') letter = 'W';
        else if (this.type === 'SPEED_UP') letter = 'F';
        else if (this.type === 'SLOW_DOWN') letter = 'S';
        else if (this.type === 'EXTRA_LIFE') letter = 'L';

        renderer.ctx.fillText(letter, this.x + this.width / 2, this.y + this.height / 2);

        renderer.ctx.restore();
    }

    apply(game) {
        this.active = false;
        // Implemented by subclasses
    }
}

export class WiderPaddlePowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'WIDER_PADDLE');
        this.color = '#00ffff';
    }

    apply(game) {
        super.apply(game);
        game.paddle.widen(600); // ~10 seconds at 60fps
        game.showMessage("WIDER PADDLE", 1000);
    }
}

export class SpeedUpPowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'SPEED_UP');
        this.color = '#ff0000';
    }

    apply(game) {
        super.apply(game);
        game.ball.setSpeed(1.5, 600); // 50% faster for 10 seconds
        game.showMessage("SPEED UP", 1000);
    }
}

export class SlowDownPowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'SLOW_DOWN');
        this.color = '#00ff00';
    }

    apply(game) {
        super.apply(game);
        game.ball.setSpeed(0.7, 600); // 30% slower for 10 seconds
        game.showMessage("SLOW DOWN", 1000);
    }
}

export class ExtraLifePowerUp extends PowerUp {
    constructor(x, y) {
        super(x, y, 'EXTRA_LIFE');
        this.color = '#ff00ff';
    }

    apply(game) {
        super.apply(game);
        game.lives++;
        game.updateHUD();
        game.showMessage("EXTRA LIFE", 1000);
    }
}

export class PowerUpFactory {
    static createRandom(x, y) {
        const rand = Math.random();
        if (rand < 0.25) return new WiderPaddlePowerUp(x, y);
        if (rand < 0.5) return new SlowDownPowerUp(x, y);
        if (rand < 0.75) return new ExtraLifePowerUp(x, y);
        return new SpeedUpPowerUp(x, y); // Speed up is a bit of a mixed blessing
    }
}
