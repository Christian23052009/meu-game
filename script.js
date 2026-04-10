const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 400;

// 🎮 ESTADOS
let gameState = "menu"; // menu | playing | gameover

// UI
const menu = document.getElementById("menu");
const gameScreen = document.getElementById("gameScreen");
const gameOverScreen = document.getElementById("gameOver");
const winnerText = document.getElementById("winnerText");

document.getElementById("startBtn").onclick = startGame;
document.getElementById("restartBtn").onclick = restartGame;

// PLAYER
function createPlayer(x, color, isP1) {
  return {
    x,
    y: 300,
    width: 50,
    height: 80,
    color,
    dx: 0,
    dy: 0,
    speed: 5,
    jump: -12,
    gravity: 0.6,
    attacking: false,
    health: 100,
    isP1
  };
}

let p1, p2;

// INPUT
const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// 🎮 START
function startGame() {
  menu.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  p1 = createPlayer(100, "#ff4757", true);
  p2 = createPlayer(600, "#1e90ff", false);

  gameState = "playing";
  gameLoop();
}

// 🔄 RESTART
function restartGame() {
  location.reload();
}

// 🎮 CONTROLES
function handleInput() {
  // P1
  p1.dx = 0;
  if (keys["a"]) p1.dx = -p1.speed;
  if (keys["d"]) p1.dx = p1.speed;
  if (keys["w"] && p1.y === 300) p1.dy = p1.jump;
  if (keys["f"]) attack(p1, p2);

  // P2
  p2.dx = 0;
  if (keys["ArrowLeft"]) p2.dx = -p2.speed;
  if (keys["ArrowRight"]) p2.dx = p2.speed;
  if (keys["ArrowUp"] && p2.y === 300) p2.dy = p2.jump;
  if (keys["l"]) attack(p2, p1);
}

// 🥊 ATAQUE COM DIREÇÃO
function attack(a, d) {
  if (a.attacking) return;

  a.attacking = true;

  const range = 50;
  const dir = a.isP1 ? 1 : -1;

  const hit =
    a.x + (dir === 1 ? a.width : -range) < d.x + d.width &&
    a.x + (dir === 1 ? a.width + range : 0) > d.x &&
    a.y < d.y + d.height &&
    a.y + a.height > d.y;

  if (hit) d.health -= 5;

  setTimeout(() => a.attacking = false, 200);
}

// 🔄 UPDATE
function update(p) {
  p.x += p.dx;
  p.y += p.dy;
  p.dy += p.gravity;

  if (p.y > 300) {
    p.y = 300;
    p.dy = 0;
  }
}

// 🎨 DESENHO MELHORADO
function drawPlayer(p) {
  const dir = p.isP1 ? 1 : -1;

  // pernas
  ctx.fillStyle = p.color;
  ctx.fillRect(p.x + 10, p.y + 60, 10, 20);
  ctx.fillRect(p.x + 30, p.y + 60, 10, 20);

  // corpo
  ctx.fillRect(p.x + 10, p.y + 20, 30, 40);

  // cabeça
  ctx.beginPath();
  ctx.arc(p.x + 25, p.y, 15, 0, Math.PI * 2);
  ctx.fill();

  // olhos
  ctx.fillStyle = "white";
  ctx.fillRect(p.x + 20 + dir * 2, p.y - 5, 5, 5);

  // braço traseiro
  ctx.fillStyle = p.color;
  ctx.fillRect(p.x + (dir === 1 ? 0 : 40), p.y + 25, 10, 30);

  // braço de ataque
  if (p.attacking) {
    ctx.fillStyle = "yellow";
    ctx.fillRect(
      dir === 1 ? p.x + 40 : p.x - 30,
      p.y + 25,
      30,
      10
    );
  } else {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x + (dir === 1 ? 40 : 0), p.y + 25, 10, 30);
  }
}

// ❤️ VIDA
function drawHealth() {
  ctx.fillStyle = "#ff4757";
  ctx.fillRect(50, 20, p1.health * 2, 20);

  ctx.fillStyle = "#1e90ff";
  ctx.fillRect(550, 20, p2.health * 2, 20);
}

// 🏁 FIM
function checkWinner() {
  if (p1.health <= 0 || p2.health <= 0) {
    gameState = "gameover";

    gameScreen.classList.add("hidden");
    gameOverScreen.classList.remove("hidden");

    winnerText.innerText =
      p1.health <= 0 ? "Player 2 venceu!" : "Player 1 venceu!";
  }
}

// 🔁 LOOP
function gameLoop() {
  if (gameState !== "playing") return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  handleInput();
  update(p1);
  update(p2);

  drawPlayer(p1);
  drawPlayer(p2);
  drawHealth();

  checkWinner();

  requestAnimationFrame(gameLoop);
}