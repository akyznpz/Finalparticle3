let system;
let web;

function setup() {
  createCanvas(720, 720);
  system = new ParticleSystem(createVector(width / 2, 50));
  web = new SpiderWeb(createVector(width * 0.54, height * 0.47), 7);
}

function draw() {
  background(51);
  web.display();
  system.run();
}
