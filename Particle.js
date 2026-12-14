class Particle {
    constructor(position, role = "runner") {
        this.position = position.copy();
        this.velocity = createVector(random(-1, 1), random(-1, 1));
        this.acceleration = createVector(0, 0);
        this.role = role;
        this.maxSpeed = role === "chaser" ? 3.2 : 2.4;
        this.size = 16;
    }

    addForce(force) {
        this.acceleration.add(force);
    }

    run() {
        this.update();
        this.display();
    }

    update() {
        // 힘의 방향으로 속도를 부드럽게 돌려서 제자리 궤도 회전을 막는다
        if (this.acceleration.magSq() > 0.000001) {
            const desired = this.acceleration.copy().setMag(this.maxSpeed);
            this.velocity.lerp(desired, 0.12);
        }

        // 벽 근처에서는 안쪽으로 꺾어서 구석에 갇히지 않게 한다
        this.avoidWalls();

        // 힘이 상쇄되어도 멈추지 않고 계속 움직이게 한다
        if (this.velocity.mag() < 0.6) {
            this.velocity.setMag(0.6);
        }

        this.limitSpeed();
        this.position.add(this.velocity);
        this.acceleration.mult(0);
        this.stayInside();
    }

    limitSpeed() {
        this.velocity.limit(this.maxSpeed);
    }

    avoidWalls() {
        const margin = 100;
        const steer = createVector(0, 0);

        if (this.position.x < margin) {
            steer.x += 1 - this.position.x / margin;
        } else if (this.position.x > width - margin) {
            steer.x -= 1 - (width - this.position.x) / margin;
        }

        if (this.position.y < margin) {
            steer.y += 1 - this.position.y / margin;
        } else if (this.position.y > height - margin) {
            steer.y -= 1 - (height - this.position.y) / margin;
        }

        if (steer.magSq() > 0) {
            steer.mult(this.maxSpeed * 0.9);
            this.velocity.add(steer);
        }
    }

    // 점의 절반 크기까지 고려해 캔버스 밖으로 나가지 않게 한다
    stayInside() {
        const half = this.size / 2;

        if (this.position.x < half) {
            this.position.x = half;
            this.velocity.x = abs(this.velocity.x);
        } else if (this.position.x > width - half) {
            this.position.x = width - half;
            this.velocity.x = -abs(this.velocity.x);
        }

        if (this.position.y < half) {
            this.position.y = half;
            this.velocity.y = abs(this.velocity.y);
        } else if (this.position.y > height - half) {
            this.position.y = height - half;
            this.velocity.y = -abs(this.velocity.y);
        }
    }

    display() {
        noStroke();
        fill(255);
        ellipse(this.position.x, this.position.y, this.size, this.size);
    }
}
