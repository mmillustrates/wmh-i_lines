let lines = [];
let cols = 10;
let rows = 11;
let textImg;
let imgWidth, imgHeight;

let lineLength = 20;
let strokeW = 10;

let imgX1, imgX2, imgY1, imgY2; // image bounding box edges (global)

function preload() {
  textImg = loadImage("assets/text_small.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  imageMode(CENTER);
  resizeImageAndSetupLines();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  resizeImageAndSetupLines();
}

function resizeImageAndSetupLines() {
  // Set desired image display size to 20% of canvas width, keep aspect ratio
  imgWidth = width * 0.5;
  let aspectRatio = textImg.height / textImg.width;
  imgHeight = imgWidth * aspectRatio;

  let padding = 20; // increase this to enlarge bounding box

  imgX1 = width / 2 - imgWidth / 2 - padding;
  imgX2 = width / 2 + imgWidth / 2 + padding;
  imgY1 = height / 2 - imgHeight / 2 - padding;
  imgY2 = height / 2 + imgHeight / 2 + padding;

  setupLines();
}

function setupLines() {
  lines = [];

  // 5% margin border on each side
  let marginX = width * 0.05;
  let marginY = height * 0.05;

  // Drawable area inside margins
  let drawableWidth = width - 2 * marginX;
  let drawableHeight = height - 2 * marginY;

  // Spacing between lines to fill drawable area exactly
  let spacingX = drawableWidth / (cols - 1);
  let spacingY = drawableHeight / (rows - 1);

  // Adjust line length and stroke weight proportionally
  lineLength = spacingX * 0.8;
  strokeW = spacingY * 0.4;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let px = marginX + x * spacingX;
      let py = marginY + y * spacingY;

      // Skip lines inside the image bounding box
      if (px > imgX1 && px < imgX2 && py > imgY1 && py < imgY2) {
        continue;
      }

      lines.push(new Line(px, py));
    }
  }
}

function draw() {
  background(0);
  // Draw image at desired size (scaled by p5)
  image(textImg, width / 2, height / 2, imgWidth, imgHeight);

  for (let l of lines) {
    l.update();
    l.display();
  }
}

// Helper function to lerp angles properly with wrapping
function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > PI) diff -= TWO_PI;
  while (diff < -PI) diff += TWO_PI;
  return a + diff * t;
}

class Line {
  constructor(x, y) {
    this.home = createVector(x, y);
    this.pos = this.home.copy();
    this.angle = 0;
  }
  update() {
    let mouse = createVector(mouseX, mouseY);
    let dir = p5.Vector.sub(this.pos, mouse);
    let dist = dir.mag();

    if (dist < 100) {
      dir.setMag((100 - dist) * 0.05);
      this.pos.add(dir);

      // Clamp position outside the image bounding box
      if (this.pos.x > imgX1 && this.pos.x < imgX2 && this.pos.y > imgY1 && this.pos.y < imgY2) {
        // Find nearest edge to push line outside image box
        let leftDist = abs(this.pos.x - imgX1);
        let rightDist = abs(imgX2 - this.pos.x);
        let topDist = abs(this.pos.y - imgY1);
        let bottomDist = abs(imgY2 - this.pos.y);

        let minDist = min(leftDist, rightDist, topDist, bottomDist);

        if (minDist === leftDist) {
          this.pos.x = imgX1;
        } else if (minDist === rightDist) {
          this.pos.x = imgX2;
        } else if (minDist === topDist) {
          this.pos.y = imgY1;
        } else {
          this.pos.y = imgY2;
        }
      }

      this.angle = p5.Vector.sub(this.pos, this.home).heading();
    } else {
      this.pos.lerp(this.home, 0.05);
      this.angle = lerpAngle(this.angle, 0, 0.05);
    }
  }
  display() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.angle);
    stroke(255);
    strokeWeight(strokeW);
    strokeCap(SQUARE);
    line(-lineLength / 2, 0, lineLength / 2, 0);
    pop();
  }
}
