export class Physics {
    static circleRectCollide(circle, rect) {
        // Find the closest point to the circle within the rectangle
        const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));

        // Calculate the distance between the circle's center and this closest point
        const distanceX = circle.x - closestX;
        const distanceY = circle.y - closestY;

        // If the distance is less than the circle's radius, an intersection occurs
        const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);
        const isColliding = distanceSquared < (circle.radius * circle.radius);

        if (!isColliding) return null;

        // Determine collision side
        // Calculate the center of the rectangle
        const rectCenterX = rect.x + rect.width / 2;
        const rectCenterY = rect.y + rect.height / 2;

        // Vector from rect center to circle center
        const dx = circle.x - rectCenterX;
        const dy = circle.y - rectCenterY;

        // Calculate half extents
        const halfWidth = rect.width / 2;
        const halfHeight = rect.height / 2;

        // Calculate overlap on x and y axes
        const crossWidth = halfWidth * dy;
        const crossHeight = halfHeight * dx;

        let side = '';
        if (Math.abs(dx) <= halfWidth && Math.abs(dy) <= halfHeight + circle.radius) {
             if (crossWidth > crossHeight) {
                side = crossWidth > -crossHeight ? 'bottom' : 'left';
            } else {
                side = crossWidth > -crossHeight ? 'right' : 'top';
            }
        }
        else {
            // For corner collisions or cases where the simple check fails, we fallback to a simpler approach
             if (Math.abs(dx) > Math.abs(dy)) {
                 side = dx > 0 ? 'right' : 'left';
             } else {
                 side = dy > 0 ? 'bottom' : 'top';
             }
        }

        return {
            colliding: true,
            side: side
        };
    }

    static rectRectCollide(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }
}
