import { Renderer } from './Renderer.js';
import { Input } from './Input.js';
import { Physics } from './Physics.js';
import { LevelManager } from './LevelManager.js';
import { ParticleSystem } from './ParticleSystem.js';
import { Paddle } from '../entities/Paddle.js';
import { Ball } from '../entities/Ball.js';
import { PowerUpFactory } from '../entities/PowerUp.js';
import { ExplodingBrick } from '../entities/Brick.js';

export class Game {
    constructor(canvasId) {
        this.renderer = new Renderer(canvasId);
        this.input = new Input();
        this.levelManager = new LevelManager(this.renderer.width, this.renderer.height);
        this.particles = new ParticleSystem();

        this.state = 'START'; // START, PLAYING, GAMEOVER, LEVELUP
        this.score = 0;
        this.lives = 3;
        this.level = 1;

        this.bricks = [];
        this.powerUps = [];

        this.initEntities();
        this.loadLevel(this.level);

        // Bind loop to preserve 'this' context
        this.loop = this.loop.bind(this);
    }

    initEntities() {
        const paddleWidth = 100;
        const paddleHeight = 15;
        this.paddle = new Paddle(
            (this.renderer.width - paddleWidth) / 2,
            this.renderer.height - 30,
            paddleWidth,
            paddleHeight,
            7
        );

        this.ball = new Ball(0, 0, 8, this.levelManager.baseBallSpeed);
        this.ball.attachToPaddle(this.paddle);
    }

    loadLevel(levelNum) {
        this.bricks = this.levelManager.loadLevel(levelNum);
        this.ball.baseSpeed = this.levelManager.baseBallSpeed;
        this.ball.resetSpeed();
        this.ball.attachToPaddle(this.paddle);
        this.powerUps = []; // Clear existing powerups
        this.state = 'START';
        this.updateHUD();
        this.showMessage(`Level ${levelNum}`, "Press Space to Launch");
    }

    start() {
        requestAnimationFrame(this.loop);
    }

    loop(timestamp) {
        this.update();
        this.draw();
        requestAnimationFrame(this.loop);
    }

    update() {
        if (this.state === 'GAMEOVER') {
            if (this.input.isAction()) {
                // Restart game
                this.score = 0;
                this.lives = 3;
                this.level = 1;
                this.initEntities();
                this.loadLevel(this.level);
                this.hideMessage();
            }
            return;
        }

        if (this.state === 'LEVELUP') {
            if (this.input.isAction()) {
                this.level++;
                this.loadLevel(this.level);
                this.hideMessage();
            }
            return;
        }

        // Update paddle
        this.paddle.update(this.input, this.renderer.width);

        if (this.state === 'START') {
            this.ball.attachToPaddle(this.paddle);
            if (this.input.isAction()) {
                this.ball.launch();
                this.state = 'PLAYING';
                this.hideMessage();
            }
        } else if (this.state === 'PLAYING') {
            this.ball.update(this.renderer.width, this.renderer.height);
            this.handleCollisions();
        }

        // Update powerups
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            let pu = this.powerUps[i];
            pu.update();

            // Check collision with paddle
            if (Physics.rectRectCollide(pu, this.paddle)) {
                pu.apply(this);
                this.powerUps.splice(i, 1);
            } else if (pu.y > this.renderer.height) {
                // Off screen
                this.powerUps.splice(i, 1);
            }
        }

        this.particles.update();
        this.checkWinCondition();
    }

    handleCollisions() {
        // Ball vs Walls
        if (this.ball.x - this.ball.radius < 0) {
            this.ball.x = this.ball.radius;
            this.ball.bounce(1, 0); // Normal points right
        } else if (this.ball.x + this.ball.radius > this.renderer.width) {
            this.ball.x = this.renderer.width - this.ball.radius;
            this.ball.bounce(-1, 0); // Normal points left
        }

        if (this.ball.y - this.ball.radius < 0) {
            this.ball.y = this.ball.radius;
            this.ball.bounce(0, 1); // Normal points down
        } else if (this.ball.y + this.ball.radius > this.renderer.height) {
            // Ball lost
            this.lives--;
            this.updateHUD();
            if (this.lives <= 0) {
                this.state = 'GAMEOVER';
                this.showMessage("GAME OVER", `Final Score: ${this.score}. Press Space to Restart`);
            } else {
                this.state = 'START';
                this.ball.attachToPaddle(this.paddle);
                this.showMessage("Ball Lost", "Press Space to Launch");
            }
            return; // Skip other collisions this frame
        }

        // Ball vs Paddle
        const paddleCol = Physics.circleRectCollide(this.ball, this.paddle);
        if (paddleCol && paddleCol.colliding) {
            // Fix position to prevent sticking
            if (paddleCol.side === 'top') {
                 this.ball.y = this.paddle.y - this.ball.radius;

                 // Add "spin" based on where it hit the paddle
                 const hitPoint = this.ball.x - (this.paddle.x + this.paddle.width / 2);
                 const normalizedHit = hitPoint / (this.paddle.width / 2); // -1 to 1

                 // Bounce with normal pointing slightly off-center based on hit
                 const maxBounceAngle = Math.PI / 3; // 60 degrees
                 const bounceAngle = normalizedHit * maxBounceAngle;

                 const speed = Math.sqrt(this.ball.dx*this.ball.dx + this.ball.dy*this.ball.dy);
                 this.ball.dx = Math.sin(bounceAngle) * speed;
                 this.ball.dy = -Math.cos(bounceAngle) * speed;

            } else if (paddleCol.side === 'left') {
                 this.ball.x = this.paddle.x - this.ball.radius;
                 this.ball.bounce(-1, 0);
            } else if (paddleCol.side === 'right') {
                 this.ball.x = this.paddle.x + this.paddle.width + this.ball.radius;
                 this.ball.bounce(1, 0);
            }
        }

        // Ball vs Bricks
        for (let i = 0; i < this.bricks.length; i++) {
            const brick = this.bricks[i];
            if (brick.status === 0) continue; // Already destroyed

            const col = Physics.circleRectCollide(this.ball, brick);
            if (col && col.colliding) {
                // Adjust position slightly to avoid getting stuck
                if (col.side === 'top') {
                    this.ball.y = brick.y - this.ball.radius;
                    this.ball.bounce(0, -1);
                } else if (col.side === 'bottom') {
                    this.ball.y = brick.y + brick.height + this.ball.radius;
                    this.ball.bounce(0, 1);
                } else if (col.side === 'left') {
                    this.ball.x = brick.x - this.ball.radius;
                    this.ball.bounce(-1, 0);
                } else if (col.side === 'right') {
                    this.ball.x = brick.x + brick.width + this.ball.radius;
                    this.ball.bounce(1, 0);
                }

                // Handle Brick Hit
                const points = brick.hit();
                if (points > 0) {
                    this.score += points;
                    this.updateHUD();
                }

                // Spawn particles
                this.particles.spawn(brick.x + brick.width/2, brick.y + brick.height/2, brick.color);

                // Handle Exploding Brick special case
                if (brick.status === 0 && brick instanceof ExplodingBrick) {
                    this.handleExplosion(brick);
                }

                // Handle PowerUp Drop
                if (brick.status === 0 && Math.random() < this.levelManager.powerUpDropRate) {
                    this.powerUps.push(PowerUpFactory.createRandom(brick.x + brick.width/2 - 10, brick.y));
                }

                break; // Only hit one brick per frame to prevent weird multi-bounce physics
            }
        }
    }

    handleExplosion(sourceBrick) {
        const explosionRadius = 100;
        this.particles.spawn(sourceBrick.x + sourceBrick.width/2, sourceBrick.y + sourceBrick.height/2, '#ff00ff', 50);

        // Damage nearby bricks
        for (let brick of this.bricks) {
            if (brick === sourceBrick || brick.status === 0) continue;

            // Simple distance check
            const dx = (brick.x + brick.width/2) - (sourceBrick.x + sourceBrick.width/2);
            const dy = (brick.y + brick.height/2) - (sourceBrick.y + sourceBrick.height/2);
            const dist = Math.sqrt(dx*dx + dy*dy);

            if (dist < explosionRadius) {
                const points = brick.hit();
                if (points > 0) {
                     this.score += points;
                     this.particles.spawn(brick.x + brick.width/2, brick.y + brick.height/2, brick.color, 5);
                }
            }
        }
        this.updateHUD();
    }

    checkWinCondition() {
        if (this.state !== 'PLAYING') return;

        // Check if any destructible bricks remain
        let won = true;
        for (let brick of this.bricks) {
            if (brick.status > 0 && brick.scoreValue > 0) { // Indestructible have score 0
                won = false;
                break;
            }
        }

        if (won) {
            this.state = 'LEVELUP';
            this.showMessage("LEVEL CLEARED!", "Press Space to continue");
        }
    }

    draw() {
        this.renderer.clear();

        // Draw entities
        for (let brick of this.bricks) {
            brick.draw(this.renderer);
        }

        for (let pu of this.powerUps) {
            pu.draw(this.renderer);
        }

        this.particles.draw(this.renderer);

        this.paddle.draw(this.renderer);
        this.ball.draw(this.renderer);
    }

    // UI Helpers
    updateHUD() {
        document.getElementById('scoreDisplay').innerText = `Score: ${this.score}`;
        document.getElementById('levelDisplay').innerText = `Level: ${this.level}`;
        document.getElementById('livesDisplay').innerText = `Lives: ${this.lives}`;
    }

    showMessage(mainText, subText = "") {
        const overlay = document.getElementById('message-overlay');
        document.getElementById('main-message').innerText = mainText;
        document.getElementById('sub-message').innerText = subText;
        overlay.classList.add('visible');

        // If it's a temporary message (like powerup name)
        if (typeof subText === 'number') {
            document.getElementById('sub-message').innerText = "";
            setTimeout(() => {
                // Only hide if we haven't entered a state that requires a message
                if (this.state === 'PLAYING') {
                    this.hideMessage();
                }
            }, subText);
        }
    }

    hideMessage() {
        document.getElementById('message-overlay').classList.remove('visible');
    }
}
