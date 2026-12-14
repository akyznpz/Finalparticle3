class ParticleSystem {
    constructor(position) {
        this.origin = position.copy();

        // 한 마리는 다른 한 마리를 쫓고, 나머지 한 마리는 도망간다.
        const chaser = new Particle(this.origin, "chaser");
        const runner = new Particle(
            createVector(width * 0.6, height * 0.55),
            "runner"
        );

        this.chasers = [chaser];
        this.runners = [runner];
        this.particles = [chaser, runner];
    }

    addParticle() {
        // 이제 파티클은 항상 두 개로 유지된다.
    }

    run() {
        // 추격: chaser가 runner 쪽으로 끌려간다 (g < 0)
        this.rule(this.chasers, this.runners, -140);
        // 도망: runner가 chaser로부터 밀려난다 (g > 0)
        this.rule(this.runners, this.chasers, 120);

        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].run();
        }
    }

    rule(aPs, bPs, g) {
        for (let i = 0; i < aPs.length; i++) {
            for (let j = 0; j < bPs.length; j++) {
                let a = aPs[i];
                let b = bPs[j];
                if (a === b) continue;

                // 화면이 이어진다고 보고 가장 짧은 방향의 거리를 구한다
                let force = p5.Vector.sub(a.position, b.position);
                if (force.x > width / 2) force.x -= width;
                else if (force.x < -width / 2) force.x += width;
                if (force.y > height / 2) force.y -= height;
                else if (force.y < -height / 2) force.y += height;

                let d = force.mag();
                if (d > 0.2) {
                    force.mult(g);
                    force.div(max(d * d, 900));
                    a.addForce(force);
                }
            }
        }
    }
}
