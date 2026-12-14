let system;
let web;

function setup() {
  createCanvas(720, 400);
  system = new ParticleSystem(createVector(width / 2, 50));
  web = new SpiderWeb(createVector(width * 0.56, height * 0.46), 7);
}

function draw() {
  background(51);
  web.display();
  system.addParticle();
  system.run();

  console.log(system.particles.length);
}
