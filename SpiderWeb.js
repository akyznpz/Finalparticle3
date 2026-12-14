class SpiderWeb {
  constructor(center, seed = 1) {
    this.center = center.copy();
    this.seed = seed;
    this.build();
  }

  build() {
    const cx = this.center.x;
    const cy = this.center.y;

    // 캔버스 어디까지 실을 뻗을지 계산
    let reach = 0;
    for (const [x, y] of [[0, 0], [width, 0], [0, height], [width, height]]) {
      reach = max(reach, dist(cx, cy, x, y));
    }
    reach *= 1.08;

    // 매번 같은 거미줄이 나오도록 시드 고정
    randomSeed(this.seed);
    noiseSeed(this.seed);

    // 방사형 거미줄(살)의 각도
    this.spokes = [];
    const spokeCount = 18;
    for (let i = 0; i < spokeCount; i++) {
      this.spokes.push({
        angle: (TWO_PI * i) / spokeCount + random(-0.09, 0.09) - HALF_PI,
        bend: random(-0.05, 0.05),
        reach: reach * random(1.0, 1.08),
      });
    }

    // 중심에서 바깥으로 갈수록 간격이 넓어지는 고리 반지름
    const radii = [];
    let r = 9;
    while (r < reach * 1.12) {
      radii.push(r);
      r *= random(1.17, 1.3);
    }
    // 마지막 고리는 반드시 캔버스 네 모서리 바깥까지 넘어가게 한다
    radii.push(r);

    // 고리와 살이 만나는 점들 (살짝씩 흔들리게)
    this.nodes = radii.map((radius, k) => {
      return this.spokes.map((spoke, i) => {
        const t = radius / reach;
        const a = spoke.angle + spoke.bend * t + noise(k * 0.35, i * 0.6) * 0.08 - 0.04;
        const rr = radius * (0.95 + noise(i * 0.5 + 10, k * 0.3) * 0.1);
        return createVector(cx + cos(a) * rr, cy + sin(a) * rr);
      });
    });

    // 살 그리기용 점들
    const steps = 8;
    this.spokeLines = this.spokes.map((spoke, i) => {
      const pts = [];
      for (let j = 0; j <= steps; j++) {
        const t = j / steps;
        const rr = lerp(3, spoke.reach, t);
        const wobble = (noise(i * 1.3, t * 2.4) - 0.5) * 0.06;
        const a = spoke.angle + spoke.bend * t + wobble;
        pts.push(createVector(cx + cos(a) * rr, cy + sin(a) * rr));
      }
      return {
        pts,
        visible: random() < 0.25 ? random(0.3, 0.9) : 1,
        weight: random(0.9, 2.1),
        alpha: random(150, 250),
        bright: random() < 0.15,
      };
    });

    // 고리(나선) 그리기용 선분들: 살 사이로 살짝 처지게, 중간중간 끊기게
    this.ringLines = [];
    for (let k = 0; k < this.nodes.length; k++) {
      const nodes = this.nodes[k];
      for (let i = 0; i < nodes.length; i++) {
        // 끊어진 실
        if (random() < 0.11 + k * 0.006) continue;

        const a = nodes[i];
        const b = nodes[(i + 1) % nodes.length];
        const mid = createVector((a.x + b.x) / 2, (a.y + b.y) / 2);
        const sag = random(0.05, 0.2);
        const ctrl = createVector(
          mid.x + (cx - mid.x) * sag,
          mid.y + (cy - mid.y) * sag
        );

        // 선분의 일부만 남겨 손으로 그린 듯한 끊김을 만든다
        let t0 = 0;
        let t1 = 1;
        const cut = random();
        if (cut < 0.1) {
          t0 = random(0.15, 0.4);
        } else if (cut < 0.2) {
          t1 = random(0.6, 0.85);
        }

        // 살짝 각진 다각선으로 그려 거친 질감을 준다
        const pts = [];
        const sub = 4;
        for (let j = 0; j <= sub; j++) {
          const t = lerp(t0, t1, j / sub);
          const u = 1 - t;
          pts.push(
            createVector(
              u * u * a.x + 2 * u * t * ctrl.x + t * t * b.x +
                (noise(k * 0.7 + i, j * 1.9) - 0.5) * 2.2,
              u * u * a.y + 2 * u * t * ctrl.y + t * t * b.y +
                (noise(k * 0.7 + i + 30, j * 1.9) - 0.5) * 2.2
            )
          );
        }

        this.ringLines.push({
          pts: pts,
          weight: random(0.9, 2.1),
          alpha: random(150, 255),
        });
      }
    }

    // 여기저기 늘어진 끊어진 실 조각들
    this.fragments = [];
    for (let n = 0; n < 12; n++) {
      const nodes = this.nodes[floor(random(this.nodes.length))];
      const start = nodes[floor(random(nodes.length))];
      const pts = [start.copy()];
      let cur = start.copy();
      for (let s = 0; s < 3; s++) {
        const ang = random(TWO_PI);
        const len = random(4, 16);
        cur = createVector(cur.x + cos(ang) * len, cur.y + sin(ang) * len);
        pts.push(cur);
      }
      this.fragments.push({
        pts: pts,
        weight: random(0.8, 1.8),
        alpha: random(150, 240),
      });
    }

    // 중심의 촘촘한 실 뭉치
    this.hub = [];
    const hubCount = 14;
    for (let i = 0; i < hubCount; i++) {
      const a = (TWO_PI * i) / hubCount + random(-0.12, 0.12);
      const r0 = random(1, 4);
      const r1 = random(8, 18);
      this.hub.push({
        a: createVector(cx + cos(a) * r0, cy + sin(a) * r0),
        b: createVector(cx + cos(a) * r1, cy + sin(a) * r1),
        weight: random(0.8, 2.2),
        alpha: random(180, 255),
      });
    }

    // 이슬/매듭처럼 밝게 맺힌 점들
    this.knots = [];
    for (const nodes of this.nodes) {
      for (const p of nodes) {
        if (random() < 0.07) {
          this.knots.push({
            p: p,
            size: random(1.4, 3.4),
            alpha: random(160, 255),
          });
        }
      }
    }
  }

  display() {
    push();
    noFill();
    strokeCap(ROUND);
    strokeJoin(ROUND);

    this.drawSpokes();
    this.drawRings();
    this.drawFragments();
    this.drawHub();
    this.drawKnots();

    pop();
  }

  drawSpokes() {
    for (const s of this.spokeLines) {
      const last = floor(lerp(1, s.pts.length - 1, s.visible));
      if (last < 1) continue;

      stroke(s.bright ? 255 : 245, s.alpha);
      strokeWeight(s.bright ? s.weight + 0.9 : s.weight);

      beginShape();
      for (let i = 0; i <= last; i++) {
        vertex(s.pts[i].x, s.pts[i].y);
      }
      endShape();
    }
  }

  drawRings() {
    for (const seg of this.ringLines) {
      stroke(245, seg.alpha);
      strokeWeight(seg.weight);

      beginShape();
      for (const p of seg.pts) {
        vertex(p.x, p.y);
      }
      endShape();
    }
  }

  drawFragments() {
    for (const frag of this.fragments) {
      stroke(240, frag.alpha);
      strokeWeight(frag.weight);

      beginShape();
      for (const p of frag.pts) {
        vertex(p.x, p.y);
      }
      endShape();
    }
  }

  drawHub() {
    for (const strand of this.hub) {
      stroke(255, strand.alpha);
      strokeWeight(strand.weight);
      line(strand.a.x, strand.a.y, strand.b.x, strand.b.y);
    }
  }

  drawKnots() {
    noStroke();
    for (const knot of this.knots) {
      fill(255, knot.alpha);
      ellipse(knot.p.x, knot.p.y, knot.size, knot.size);
    }
  }
}
