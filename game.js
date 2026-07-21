(function () {
  "use strict";

  var COLS = 20;
  var ROWS = 12;
  var TICK_MS = 150;
  var ENEMY_COUNT = 3;
  var board = document.getElementById("game-board");
  var statusText = document.getElementById("game-status");
  var scoreText = document.getElementById("score-value");
  var bestText = document.getElementById("best-value");
  var startButton = document.getElementById("start-button");
  var pauseButton = document.getElementById("pause-button");
  var restartButton = document.getElementById("restart-button");
  var gameOverlay = document.getElementById("game-overlay");
  var overlayTitle = document.getElementById("game-overlay-title");
  var overlayMessage = document.getElementById("game-overlay-message");
  var overlayRestartButton = document.getElementById("overlay-restart-button");
  var controls = document.querySelectorAll("[data-direction]");
  var snake;
  var food;
  var enemies;
  var direction;
  var nextDirection;
  var score = 0;
  var best = readBest();
  var timerId = null;
  var tickCount = 0;
  var isRunning = false;
  var isPaused = false;
  var isGameOver = false;
  var touchStart = null;

  function readBest() {
    try {
      return Number(window.localStorage.getItem("worm-best-score")) || 0;
    } catch (error) {
      return 0;
    }
  }

  function saveBest() {
    try {
      window.localStorage.setItem("worm-best-score", String(best));
    } catch (error) {
      return;
    }
  }

  function sameCell(first, second) {
    return first.x === second.x && first.y === second.y;
  }

  function inSnake(cell, body) {
    return body.some(function (segment) {
      return sameCell(segment, cell);
    });
  }

  function randomCell() {
    var cell;
    do {
      cell = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
    } while (inSnake(cell, snake) || enemies.some(function (enemy) { return sameCell(enemy, cell); }));
    return cell;
  }

  function createEnemies() {
    return [1, 2, 3].map(function (size) {
      var cell = randomCell();
      return {
        x: cell.x,
        y: cell.y,
        size: size,
        direction: size % 2 === 0 ? { x: 0, y: 1 } : { x: 1, y: 0 }
      };
    });
  }

  function resetState() {
    snake = [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    tickCount = 0;
    isPaused = false;
    isGameOver = false;
    enemies = [];
    food = { x: 14, y: 6 };
    enemies = createEnemies();
    gameOverlay.hidden = true;
    render();
    updateStatus("준비");
  }

  function createBoard() {
    board.innerHTML = "";
    for (var index = 0; index < COLS * ROWS; index += 1) {
      var cell = document.createElement("span");
      cell.className = "game-cell";
      cell.dataset.index = String(index);
      board.appendChild(cell);
    }
  }

  function cellAt(position) {
    return board.children[position.y * COLS + position.x];
  }

  function render() {
    var cells = board.children;
    Array.prototype.forEach.call(cells, function (cell) {
      cell.className = "game-cell";
    });
    snake.forEach(function (segment, index) {
      var snakeCell = cellAt(segment);
      if (snakeCell) {
        snakeCell.classList.add("snake");
        if (index === 0) {
          snakeCell.classList.add("snake-head");
        }
      }
    });
    var foodCell = cellAt(food);
    if (foodCell) {
      foodCell.classList.add("food");
    }
    enemies.forEach(function (enemy) {
      var enemyCell = cellAt(enemy);
      if (enemyCell) {
        enemyCell.classList.add("enemy");
        if (enemy.size === 3) {
          enemyCell.classList.add("enemy-large");
        }
      }
    });
    scoreText.textContent = String(score);
    bestText.textContent = String(best);
  }

  function updateStatus(message) {
    statusText.textContent = message;
    pauseButton.disabled = !isRunning || isGameOver;
    pauseButton.textContent = isPaused ? "계속하기" : "일시정지";
    startButton.disabled = isRunning && !isGameOver;
  }

  function setDirection(newDirection) {
    if (newDirection.x + direction.x === 0 && newDirection.y + direction.y === 0) {
      return;
    }
    nextDirection = newDirection;
    if (!isRunning) {
      startGame();
    }
  }

  function enemyAt(position) {
    return enemies.some(function (enemy) {
      return sameCell(enemy, position);
    });
  }

  function foodValue() {
    var closest = enemies.reduce(function (value, enemy) {
      var distance = Math.abs(enemy.x - food.x) + Math.abs(enemy.y - food.y);
      return distance < value.distance ? { distance: distance, size: enemy.size } : value;
    }, { distance: Infinity, size: 0 });
    return 10 + closest.size * 5;
  }

  function moveEnemy(enemy) {
    var options = [enemy.direction, { x: -enemy.direction.y, y: enemy.direction.x }, { x: enemy.direction.y, y: -enemy.direction.x }];
    var choice = options[Math.floor(Math.random() * options.length)];
    var next = { x: enemy.x + choice.x, y: enemy.y + choice.y };
    if (next.x < 0 || next.x >= COLS || next.y < 0 || next.y >= ROWS) {
      choice = { x: -choice.x, y: -choice.y };
      next = { x: enemy.x + choice.x, y: enemy.y + choice.y };
    }
    enemy.direction = choice;
    enemy.x = Math.max(0, Math.min(COLS - 1, next.x));
    enemy.y = Math.max(0, Math.min(ROWS - 1, next.y));
  }

  function tick() {
    direction = nextDirection;
    var head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    var ateFood = sameCell(head, food);
    var bodyToCheck = ateFood ? snake : snake.slice(0, -1);
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || inSnake(head, bodyToCheck) || enemyAt(head)) {
      endGame("게임 오버");
      return;
    }
    snake.unshift(head);
    if (ateFood) {
      score += foodValue();
      if (score > best) {
        best = score;
        saveBest();
      }
      food = randomCell();
      if (score >= 100) {
        render();
        endGame("목표 달성");
        return;
      }
      updateStatus("음식 획득");
    } else {
      snake.pop();
    }
    tickCount += 1;
    if (tickCount % 2 === 0) {
      enemies.forEach(moveEnemy);
    }
    if (enemies.some(function (enemy) { return sameCell(enemy, snake[0]); })) {
      endGame("게임 오버");
      return;
    }
    render();
  }

  function startGame() {
    if (isGameOver) {
      resetState();
    }
    if (isRunning && !isPaused) {
      return;
    }
    isRunning = true;
    isPaused = false;
    if (timerId === null) {
      timerId = window.setInterval(tick, TICK_MS);
    }
    updateStatus("실행 중");
    board.focus();
  }

  function pauseGame() {
    if (!isRunning || isGameOver) {
      return;
    }
    if (isPaused) {
      isPaused = false;
      if (timerId === null) {
        timerId = window.setInterval(tick, TICK_MS);
      }
      updateStatus("실행 중");
    } else {
      isPaused = true;
      window.clearInterval(timerId);
      timerId = null;
      updateStatus("일시정지");
    }
  }

  function endGame(message) {
    isGameOver = true;
    isRunning = false;
    isPaused = false;
    window.clearInterval(timerId);
    timerId = null;
    overlayTitle.textContent = message === "목표 달성" ? "승리" : "게임 오버";
    overlayMessage.textContent = message === "목표 달성" ? "100점을 달성했습니다." : "플레이가 종료되었습니다.";
    gameOverlay.hidden = false;
    updateStatus(message + " · 재시작하여 다시 시도하세요");
    render();
  }

  function directionFromName(name) {
    return {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 }
    }[name];
  }

  function handleKey(event) {
    var keys = {
      ArrowUp: "up", w: "up", W: "up",
      ArrowDown: "down", s: "down", S: "down",
      ArrowLeft: "left", a: "left", A: "left",
      ArrowRight: "right", d: "right", D: "right"
    };
    if (keys[event.key]) {
      event.preventDefault();
      setDirection(directionFromName(keys[event.key]));
    }
    if (event.key === " ") {
      event.preventDefault();
      pauseGame();
    }
  }

  function handleSwipe(endPoint) {
    if (!touchStart) {
      return;
    }
    var dx = endPoint.clientX - touchStart.clientX;
    var dy = endPoint.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) {
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(directionFromName(dx > 0 ? "right" : "left"));
    } else {
      setDirection(directionFromName(dy > 0 ? "down" : "up"));
    }
  }

  createBoard();
  resetState();
  controls.forEach(function (control) {
    control.addEventListener("click", function () {
      setDirection(directionFromName(control.dataset.direction));
    });
  });
  startButton.addEventListener("click", startGame);
  pauseButton.addEventListener("click", pauseGame);
  restartButton.addEventListener("click", function () {
    window.clearInterval(timerId);
    timerId = null;
    isRunning = false;
    resetState();
    startGame();
  });
  overlayRestartButton.addEventListener("click", function () {
    restartButton.click();
  });
  document.addEventListener("keydown", handleKey);
  board.addEventListener("touchstart", function (event) {
    touchStart = event.changedTouches[0];
  }, { passive: true });
  board.addEventListener("touchend", function (event) {
    handleSwipe(event.changedTouches[0]);
  }, { passive: true });
}());
