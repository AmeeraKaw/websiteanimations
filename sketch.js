// =============================================================
// FINAL FULL SKETCH — BLACK BORDER + LONG GREEN SNAKE (SLOWER)
// =============================================================

// -------------------- GLOBAL ANIMATION TOGGLE ----------------
let anim = false;   // start frozen


// -------------------- RUSHNYK CONFIG -------------------------
let s = 4;

// -------------------- TREE CONFIG ----------------------------
const cellSize = 6;

// TATREEZ COLOURS
const DARK = '#568f63';    
const RED  = '#c4513c';
const FLOW = '#8fa293';

let steps = [];
let progress = 0;

const TREE_W = 17 * cellSize;
const TREE_H = 21 * cellSize;

// -------------------- DIAGONAL GROWTH ------------------------
let diagSteps = [];
let diagProgress = 0;

// -------------------- LOOP CONTROL ---------------------------
let loopTimer = 0;
const LOOP_LENGTH = 600;
const HOLD_TIME  = 80;
const FADE_TIME  = 40;

// -------------------- PIGEON CONFIG --------------------------
const pCell = 5;
const P_COL = '#8ecae6';   
let pFrame = 0;

// (pigeon sprite)
const bird = [
  "0011100000000",
  "0110100000000",
  "1111100010000",
  "0011100111000",
  "0011101110000",
  "0011100101000",
  "0111111010100",
  "0111110101000",
  "0111111010000",
  "0011111100000",
  "0001110110000",
  "0001010111000",
  "0001010011100",
  "0001010001110",
  "0000000001111"
];

const sRad = 128;
let pDist = 0;
let pSpeed = 2.2;

// -------------------- SNAKE CONFIG ---------------------------
// * slower snake here *
let snakePos = 0;
const snakeSpeed = 0.18;      // << slowed snake
const snakeLen   = 14;
const SNAKE_COL  = '#568f63';


// =============================================================
// SETUP
// =============================================================
function setup() {
  createCanvas(780, 780);
  pixelDensity(1);
  noStroke();
  buildSteps();
  buildDiagonalSteps();
}


// =============================================================
// DRAW
// =============================================================
function draw() {
  resetMatrix();
  background(0);

  // ---------------- PAUSED MODE ----------------
  if (!anim) {

    // full progress while paused
    diagProgress = diagSteps.length;  
    progress     = steps.length;      

    drawRushnyk();
    drawMotifSquareFrame();   // BORDER + SNAKE
    drawDiagonals(diagProgress);
    drawFourTrees(progress);

    // pigeon frozen on east
    let cx = width/2;
    let cy = height/2;
    drawPigeonOriented(cx + sRad, cy, -HALF_PI, pFrame);
    return;
  }

  // ---------------- ANIMATED MODE ----------------
  loopTimer++;
  let phase = loopTimer % LOOP_LENGTH;

  if (phase < LOOP_LENGTH - HOLD_TIME - FADE_TIME) {
    let amt = phase * 1.2;
    diagProgress = amt;
    progress     = amt;

  } else if (phase < LOOP_LENGTH - FADE_TIME) {
    diagProgress = diagSteps.length;
    progress     = steps.length;

  } else {
    let k = (phase - (LOOP_LENGTH - FADE_TIME)) / FADE_TIME;
    diagProgress = diagSteps.length * (1 - k);
    progress     = steps.length * (1 - k);
  }

  drawRushnyk();
  drawMotifSquareFrame();
  drawDiagonals(diagProgress);
  drawFourTrees(progress);
  updatePigeon();
}


// =============================================================
// CLICK HANDLER
// =============================================================
function mousePressed() {
  anim = !anim;
}


// =============================================================
// RUSHNYK PATTERN
// =============================================================
function drawRushnyk() {
  push();
  translate(width/2, height/2);

  for (let x = -75; x <= 75; x++) {
    for (let y = -75; y <= 75; y++) {   // FIXED SYNTAX ERROR

      let ax = abs(x);
      let ay = abs(y);
      let white = false;

      // inner patterns
      if (ax < 18 && ay < 18) {
        if (ax === ay || ax + ay === 16) white = true;

        if (
          ax > 4 && ax < 12 &&
          ay > 4 && ay < 12 &&
          (ax === 5 || ax === 11 || ay === 5 || ay === 11)
        ) white = true;

        if (dist(ax, ay, 8, 8) < 5 && (ax + ay) % 2 === 0)
          white = true;
      }

      if (white) {
        const RED_  = '#c4513c';
        const GREY_ = '#5d6660';
        const GREEN = '#568f63';
        const PALE  = '#b9e6c9';

        let col = RED_;
        if ((ax + ay) % 2 === 0) col = GREY_;
        if (ax === ay || ax + ay === 16) col = GREEN;
        if (dist(ax, ay, 8, 8) < 5) col = PALE;

        fill(col);
        square(x * s, y * s, s);
      }
    }
  }
  pop();
}


// =============================================================
// 3×3 TILE + SNAKE BORDER
// =============================================================
const motifTile = ["101","010","101"];

function drawMotifTile(x0, y0, stitchSize, col) {
  fill(col);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      if (motifTile[r][c] === "1")
        rect(x0 + c*stitchSize, y0 + r*stitchSize, stitchSize, stitchSize);
}

function drawMotifSquareFrame() {

  const stitch = s;
  const tileW  = 3 * stitch;
  const tileH  = 3 * stitch;
  const tilesPerSide = 35;

  const totalTiles = tilesPerSide * 4;

  const frameW = tilesPerSide * tileW;
  const frameH = tilesPerSide * tileH;

  const x0 = width/2 - frameW/2;
  const y0 = height/2 - frameH/2;

  // static black border
  for (let i = 0; i < tilesPerSide; i++) {
    drawMotifTile(x0 + i*tileW, y0, stitch, "#000000");
    drawMotifTile(x0 + i*tileW, y0 + frameH - tileH, stitch, "#000000");
  }
  for (let j = 0; j < tilesPerSide; j++) {
    drawMotifTile(x0, y0 + j*tileH, stitch, "#000000");
    drawMotifTile(x0 + frameW - tileW, y0 + j*tileH, stitch, "#000000");
  }

  // snake only moves in anim mode
  if (anim) {
    snakePos = (snakePos + snakeSpeed) % totalTiles;  // << slowed snake
  }

  // long snake segment
  const longSnake = snakeLen * 8;

  for (let k = 0; k < longSnake; k++) {

    let idx = floor(snakePos - k);
    if (idx < 0) idx += totalTiles;

    let px, py;

    if (idx < tilesPerSide) {
      px = x0 + idx * tileW; py = y0;

    } else if (idx < tilesPerSide * 2) {
      let a = idx - tilesPerSide;
      px = x0 + frameW - tileW; py = y0 + a * tileH;

    } else if (idx < tilesPerSide * 3) {
      let a = idx - tilesPerSide * 2;
      px = x0 + (tilesPerSide - 1 - a) * tileW;
      py = y0 + frameH - tileH;

    } else {
      let a = idx - tilesPerSide * 3;
      px = x0; py = y0 + (tilesPerSide - 1 - a) * tileH;
    }

    drawMotifTile(px, py, stitch, SNAKE_COL);
  }
}


// =============================================================
// DIAGONAL PATTERN
// =============================================================
function buildDiagonalSteps() {
  const maxK = floor((width/2) / s) - 1;
  for (let k = 0; k <= maxK; k++) {
    diagSteps.push({x:k,  y:k });
    diagSteps.push({x:-k, y:k });
    diagSteps.push({x:k,  y:-k});
    diagSteps.push({x:-k, y:-k});
  }
}

function drawDiagonals(amount) {
  push();
  fill('#568f63');
  for (let i = 0; i < amount && i < diagSteps.length; i++) {
    let d = diagSteps[i];
    square(width/2 + d.x*s, height/2 + d.y*s, s);
  }
  pop();
}


// =============================================================
// TREE STEPS
// =============================================================
function buildSteps() {
  const mid = 8;
  const rows = 21;

  for (let r = 4; r < rows - 2; r++)
    steps.push({ c:mid, r:r, col:DARK });

  steps.push({ c:mid-1, r:3, col:DARK });
  steps.push({ c:mid+1, r:3, col:DARK });

  const levels = [rows - 5, rows - 9, rows - 13];

  levels.forEach(yLevel => {
    [-1,1].forEach(side => {

      for (let step = 0; step < 4; step++) {
        let x = mid + side * (step+1);
        let y = yLevel - step;
        steps.push({ c:x, r:y, col:DARK });
      }

      let tipX = mid + side * 4;
      let tipY = yLevel - 3;

      for (let dx = 0; dx < 2; dx++)
        for (let dy = 0; dy < 2; dy++)
          steps.push({ c:tipX+dx, r:tipY+dy, col:RED });
    });
  });

  const midLevel = rows - 9;
  [-1,1].forEach(side => {
    let fx = mid + side * 4;
    let fy = midLevel + 4;
    for (let dx = 0; dx < 2; dx++)
      for (let dy = 0; dy < 2; dy++)
        steps.push({ c:fx+dx, r:fy+dy, col:RED });
  });
}


// =============================================================
// TREE DRAW
// =============================================================
function drawTreeAt(x0, y0, amount) {
  for (let i = 0; i < amount && i < steps.length; i++) {
    let t = steps[i];
    fill(t.col);
    rect(x0 + t.c*cellSize, y0 + t.r*cellSize, cellSize, cellSize);
  }
}

function drawFourTrees(amount) {
  drawTreeAt(width/2 - TREE_W/2, 20, amount);
  drawTreeAt(width/2 - TREE_W/2, height - TREE_H - 20, amount);

  push();
  translate(20 + TREE_W/2, height/2);
  rotate(-HALF_PI);
  drawTreeAt(-TREE_W/2, -TREE_H/2, amount);
  pop();

  push();
  translate(width - 20 - TREE_W/2, height/2);
  rotate(HALF_PI);
  drawTreeAt(-TREE_W/2, -TREE_H/2, amount);
  pop();
}


// =============================================================
// PIGEON
// =============================================================
function drawPigeonOriented(px, py, angle, f) {

  const W = bird[0].length * pCell;
  const H = bird.length * pCell;

  push();
  translate(px, py);
  rotate(angle);
  translate(-W/2, -H/2);

  const headBob = sin(f*0.25) * (pCell*0.25);
  const tailBob = sin(f*0.3)  * (pCell*0.25);

  const leftUp  = (f % 2 === 0);
  const rightUp = !leftUp;
  const lift = pCell;

  const leftLeg = 3;
  const rightLeg = 5;
  const leftFootCols  = [2,3,4];
  const rightFootCols = [4,5,6];

  for (let r = 0; r < bird.length; r++) {
    for (let c = 0; c < bird[r].length; c++) {
      let isLeg = (r >= 12 && r <= 13 && (c===leftLeg || c===rightLeg));
      let isFoot = (r === 14 && (leftFootCols.includes(c)||rightFootCols.includes(c)));
      if (isLeg || isFoot) continue;

      if (bird[r][c] === '1') {
        let x = c*pCell;
        let y = r*pCell;

        if (r <= 2) y += headBob;
        if (r >= 9 && c >= 8) y += tailBob;

        fill(P_COL);
        rect(x, y, pCell, pCell);
      }
    }
  }

  for (let r = 12; r <= 13; r++)
    if (bird[r][leftLeg] === '1')
      rect(leftLeg*pCell, r*pCell + (leftUp?-lift:0), pCell, pCell);

  if (!leftUp)
    leftFootCols.forEach(col => rect(col*pCell, 14*pCell, pCell, pCell));

  for (let r = 12; r <= 13; r++)
    if (bird[r][rightLeg] === '1')
      rect(rightLeg*pCell, r*pCell + (rightUp?-lift:0), pCell, pCell);

  if (!rightUp)
    rightFootCols.forEach(col => rect(col*pCell, 14*pCell, pCell, pCell));

  pop();
}


// =============================================================
// PIGEON MOVEMENT
// =============================================================
function updatePigeon() {
  pFrame++;
  pDist -= pSpeed;

  const edge = 256;
  const total = edge * 4;
  let t = ((pDist % total) + total) % total;

  let cx = width/2;
  let cy = height/2;

  if (t < edge)
    drawPigeonOriented(cx + sRad - t, cy - sRad, PI, pFrame);

  else if (t < edge*2)
    drawPigeonOriented(cx - sRad, cy - sRad + (t-edge), HALF_PI, pFrame);

  else if (t < edge*3)
    drawPigeonOriented(cx - sRad + (t-edge*2), cy + sRad, 0, pFrame);

  else
    drawPigeonOriented(cx + sRad, cy + sRad - (t-edge*3), -HALF_PI, pFrame);
}
