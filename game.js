// Canvas setup

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Constants

const COLOR = "lightgray";

const PADDLE_WIDTH = 30;
const PADDLE_HEIGHT = 200;
const PADDLE_SPEED = 5;

const AI_SPEED = 3;

const ARENA = {
   x: 50,
   y: 50,
   width: canvas.width - 100,
   height: canvas.height - 100,
   lineWidth: 4
};

// Classes

class Paddle {
   constructor(x, y) {
      this.x = x;
      this.y = y;
      this.width = PADDLE_WIDTH;
      this.height = PADDLE_HEIGHT;
   }

   draw(ctx) {
      ctx.fillStyle = COLOR;
      ctx.fillRect(this.x, this.y, this.width, this.height);
   }

   move(dy) {
      this.y += dy;

      // Clamp inside arena

      if (this.y < ARENA.y + ARENA.lineWidth / 2) this.y = ARENA.y + ARENA.lineWidth / 2;
      if (this.y + this.height > ARENA.y + ARENA.height - ARENA.lineWidth / 2) {
         this.y = ARENA.y + ARENA.height - this.height - ARENA.lineWidth / 2;
      }
   }
}

class Ball {
   constructor(x, y, radius, speedX, speedY) {
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.speedX = speedX;
      this.speedY = speedY;
   }

   update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Bounce top/bottom walls

      if (this.y - this.radius < ARENA.y ||
         this.y + this.radius > ARENA.y + ARENA.height) {
         this.speedY *= -1;
      }

      // Player collision

      if (isColliding(this, player)) {
         let hitPoint = (this.y - (player.y + player.height / 2)) / (player.height / 2);
         this.speedY = hitPoint * 5;

         this.x = player.x + player.width + this.radius;
         this.speedX *= -1;
      }

      // Computer collision

      if (isColliding(this, computer)) {
         let hitPoint = (this.y - (computer.y + computer.height / 2)) / (computer.height / 2);
         this.speedY = hitPoint * 5;

         this.x = computer.x - this.radius;
         this.speedX *= -1;
      }

      if (this.x - this.radius < ARENA.x) {
         computerScore++;
         resetBall();
      }

      if (this.x + this.radius > ARENA.x + ARENA.width) {
         playerScore++;
         resetBall();
      }
   }

   draw(ctx) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = COLOR;
      ctx.fill();
   }
}

// Objects

const player = new Paddle(ARENA.x + 20, canvas.height / 2 - PADDLE_HEIGHT / 2);

const computer = new Paddle(ARENA.x + ARENA.width - 20 - PADDLE_WIDTH, canvas.height / 2 - PADDLE_HEIGHT / 2);

const ball = new Ball(
   ARENA.x + ARENA.width / 2,
   ARENA.y + ARENA.height / 2,
   12,
   4,
   (Math.random() * 4) - 2
);

// Input

const keys = {};

window.addEventListener("keydown", (e) => {
   keys[e.key] = true;
});

window.addEventListener("keyup", (e) => {
   keys[e.key] = false;
});

// Helper functions

function isColliding(ball, paddle) {
   return (
      ball.x - ball.radius < paddle.x + paddle.width &&
      ball.x + ball.radius > paddle.x &&
      ball.y - ball.radius < paddle.y + paddle.height &&
      ball.y + ball.radius > paddle.y
   );
}

function resetBall() {
   ball.x = ARENA.x + ARENA.width / 2;
   ball.y = ARENA.y + ARENA.height / 2;

   ball.speedX *= -1;

   ball.speedY = (Math.random() * 4) - 2;
}

// Draw functions

function drawArena() {
   ctx.strokeStyle = COLOR;
   ctx.lineWidth = ARENA.lineWidth;
   ctx.strokeRect(ARENA.x, ARENA.y, ARENA.width, ARENA.height);
}

function drawScore() {
   ctx.fillStyle = COLOR;
   ctx.font = "40px Arial";
   ctx.textAlign = "center";

   ctx.fillText(
      playerScore,
      canvas.width / 2 - 50,
      40
   );

   ctx.fillText(
      computerScore,
      canvas.width / 2 + 50,
      40
   );
}

function drawCenterLine() {
   ctx.setLineDash([10, 10]);
   ctx.beginPath();
   ctx.moveTo(canvas.width / 2, ARENA.y);
   ctx.lineTo(canvas.width / 2, ARENA.y + ARENA.height);
   ctx.strokeStyle = COLOR;
   ctx.stroke();
   ctx.setLineDash([]);
}

// Game loop

let playerScore = 0;
let computerScore = 0;

function update() {
   if (keys["ArrowUp"]) player.move(-PADDLE_SPEED);
   if (keys["ArrowDown"]) player.move(PADDLE_SPEED);

   if (Math.random() < 0.8) {
      let computerCenter = computer.y + computer.height / 2;

      if (computerCenter < ball.y - 10) {
         computer.move(AI_SPEED);
      }
      else if (computerCenter > ball.y + 10) {
         computer.move(-AI_SPEED)
      }
   }

   ball.update();
}

function draw() {
   ctx.clearRect(0, 0, canvas.width, canvas.height);

   drawArena();
   drawScore();
   drawCenterLine();

   player.draw(ctx);
   computer.draw(ctx);
   ball.draw(ctx);
}

function gameLoop() {
   update();
   draw();
   requestAnimationFrame(gameLoop);
}

gameLoop();
