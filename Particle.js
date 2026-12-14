class Particle {
    constructor(position, role = "runner") {
        this.position = position.copy();
        this.velocity = createVector(random(-1, 1), random(-1, 1));
        this.acceleration = createVector(0, 0);
        this.role = role;
        this.maxSpeed = role === "chaser" ? 3.2 : 2.4;
        this.size = 7;
    }

    addForce(force) {
        this.acceleration.add(force);
    }

    run() {
        this.update();
        this.display();
    }

    update() {
        this.velocity.add(this.acceleration);
        this.velocity.mult(0.98);
        this.velocity.limit(this.maxSpeed);
        this.position.add(this.velocity);
        this.acceleration.mult(0);
        this.wrap();
    }

    // 화면 밖으로 나가면 반대편에서 다시 들어온다
    wrap() {
        if (this.position.x < 0) this.position.x += width;
        else if (this.position.x > width) this.position.x -= width;

        if (this.position.y < 0) this.position.y += height;
        else if (this.position.y > height) this.position.y -= height;
    }

    display() {
        noStroke();
        fill(255);
        ellipse(this.position.x, this.position.y, this.size, this.size);
    }
}
