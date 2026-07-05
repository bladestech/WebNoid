import { NormalBrick, MultiHitBrick, IndestructibleBrick, ExplodingBrick } from '../entities/Brick.js';

export class LevelManager {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.currentLevel = 1;
        this.baseBallSpeed = 5;
        this.powerUpDropRate = 0.15; // 15% chance on brick destroy

        this.brickWidth = 75;
        this.brickHeight = 20;
        this.brickPadding = 10;
        this.brickOffsetTop = 50;

        // Calculate offset to center the grid
        this.calculateOffsets(7); // Max columns we'll probably use
    }

    calculateOffsets(cols) {
        const totalWidth = cols * this.brickWidth + (cols - 1) * this.brickPadding;
        this.brickOffsetLeft = (this.canvasWidth - totalWidth) / 2;
    }

    loadLevel(levelNumber) {
        this.currentLevel = levelNumber;

        // Scale difficulty
        this.baseBallSpeed = 5 + (levelNumber * 0.5);
        this.powerUpDropRate = Math.max(0.05, 0.15 - (levelNumber * 0.01)); // Decreases slightly

        let layout = this.generateLayout(levelNumber);
        return this.buildBricks(layout);
    }

    generateLayout(level) {
        const rows = Math.min(3 + Math.floor(level / 2), 8); // Increase rows with level, max 8
        const cols = 7; // Fixed for consistent centering, or could be dynamic
        this.calculateOffsets(cols);

        let layout = [];
        for (let r = 0; r < rows; r++) {
            let row = [];
            for (let c = 0; c < cols; c++) {
                // Determine brick type based on level
                let type = 1; // Normal

                const rand = Math.random();

                if (level > 1 && rand < 0.2) {
                    type = 2; // Multi-hit
                }

                if (level > 2 && rand > 0.9) {
                    type = 3; // Exploding
                }

                if (level > 3 && rand > 0.95 && r !== rows - 1) { // Don't put indestructible on bottom row
                    type = 4; // Indestructible
                }

                // Maybe leave some gaps
                if (rand < 0.1) {
                    type = 0; // Empty
                }

                row.push(type);
            }
            layout.push(row);
        }
        return layout;
    }

    buildBricks(layout) {
        let bricks = [];
        for (let r = 0; r < layout.length; r++) {
            for (let c = 0; c < layout[r].length; c++) {
                const type = layout[r][c];
                if (type === 0) continue;

                const brickX = c * (this.brickWidth + this.brickPadding) + this.brickOffsetLeft;
                const brickY = r * (this.brickHeight + this.brickPadding) + this.brickOffsetTop;

                let brick;
                switch (type) {
                    case 1:
                        brick = new NormalBrick(brickX, brickY, this.brickWidth, this.brickHeight);
                        break;
                    case 2:
                        const hits = Math.min(3, 1 + Math.floor(this.currentLevel / 3)); // scale hits
                        brick = new MultiHitBrick(brickX, brickY, this.brickWidth, this.brickHeight, hits);
                        break;
                    case 3:
                        brick = new ExplodingBrick(brickX, brickY, this.brickWidth, this.brickHeight);
                        break;
                    case 4:
                        brick = new IndestructibleBrick(brickX, brickY, this.brickWidth, this.brickHeight);
                        break;
                }
                if (brick) {
                    bricks.push(brick);
                }
            }
        }
        return bricks;
    }
}
