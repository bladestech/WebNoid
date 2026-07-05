export class Entity {
    constructor(x, y, width, height, color) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
    }

    update(deltaTime) {
        // Base update method to be overridden
    }

    draw(renderer) {
        // Base draw method to be overridden
    }
}
