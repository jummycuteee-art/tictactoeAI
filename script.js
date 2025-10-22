const boardEl = document.getElementById("board");
const messageEl = document.getElementById("message");
const playerNameEl = document.getElementById("playerName");
const resetBtn = document.getElementById("resetBtn");
const difficultySelect = document.getElementById("difficulty");

let player = "X";
let ai = "O";
let board = Array(9).fill("");
let gameOver = false;
let playerLocked = false; // 🔒 chống spam click

// 🧍‍♂️ Hỏi tên người chơi
let name = localStorage.getItem("tic_name");
if (!name) {
  name = prompt("Xin chào! Bạn tên gì?");
  if (!name) name = "Người chơi";
  localStorage.setItem("tic_name", name);
  alert(`Chào mừng ${name}! Cùng đấu với AI nào 💪`);
}
playerNameEl.textContent = `👤 ${name} (X) vs 🤖 AI (O)`;

// 🟦 Hiển thị bàn cờ
function renderBoard() {
  boardEl.innerHTML = "";
  board.forEach((val, idx) => {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    if (val) {
      cell.classList.add("taken");
      cell.textContent = val;
      cell.style.color = val === player ? "var(--player)" : "var(--ai)";
    }
    cell.addEventListener("click", () => playerMove(idx));
    boardEl.appendChild(cell);
  });
}

// 🧩 Người chơi đi
function playerMove(idx) {
  if (gameOver || board[idx] || playerLocked) return;

  board[idx] = player;
  renderBoard();

  if (checkWinner(board, player)) {
    showWinner(checkWinner(board, player));
    messageEl.textContent = `${name} thắng 🎉`;
    gameOver = true;
    return;
  }
  if (board.every(c => c)) {
    messageEl.textContent = "Hoà 🤝";
    gameOver = true;
    return;
  }

  // 🔒 Khóa thao tác khi AI đang nghĩ
  playerLocked = true;
  messageEl.textContent = "AI đang suy nghĩ... 🤔";

  setTimeout(() => {
    aiMove();
    playerLocked = false;
  }, 800);
}

// 🤖 Nước đi của AI theo độ khó
function aiMove() {
  let move;
  const level = difficultySelect.value;

  if (level === "easy") {
    move = randomMove();
  } else if (level === "medium") {
    move = Math.random() < 0.5 ? randomMove() : findBestMove(board);
  } else {
    move = findBestMove(board);
  }

  board[move] = ai;
  renderBoard();

  if (checkWinner(board, ai)) {
    showWinner(checkWinner(board, ai));
    messageEl.textContent = "AI thắng 💀 Không thể bị đánh bại!";
    gameOver = true;
    return;
  }
  if (board.every(c => c)) {
    messageEl.textContent = "Hoà 🤝";
    gameOver = true;
    return;
  }

  messageEl.textContent = `${name}, tới lượt bạn! 😎`;
}

// 🎲 Nước đi ngẫu nhiên (Dễ)
function randomMove() {
  const available = board.map((v, i) => (!v ? i : null)).filter(i => i !== null);
  return available[Math.floor(Math.random() * available.length)];
}

// ✅ Kiểm tra thắng
function checkWinner(b, player) {
  const patterns = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (let p of patterns) {
    if (p.every(i => b[i] === player)) return p;
  }
  return null;
}

function showWinner(indices) {
  if (!indices) return;
  indices.forEach(i => {
    boardEl.children[i].classList.add("win");
  });
}

// 🧠 Minimax + Alpha-Beta (Siêu khó)
function minimax(b, depth, isMax, alpha, beta) {
  if (checkWinner(b, ai)) return 10 - depth;
  if (checkWinner(b, player)) return depth - 10;
  if (b.every(c => c)) return 0;

  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!b[i]) {
        b[i] = ai;
        let score = minimax(b, depth + 1, false, alpha, beta);
        b[i] = "";
        best = Math.max(best, score);
        alpha = Math.max(alpha, score);
        if (beta <= alpha) break;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!b[i]) {
        b[i] = player;
        let score = minimax(b, depth + 1, true, alpha, beta);
        b[i] = "";
        best = Math.min(best, score);
        beta = Math.min(beta, score);
        if (beta <= alpha) break;
      }
    }
    return best;
  }
}

function findBestMove(b) {
  let bestVal = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      b[i] = ai;
      let moveVal = minimax(b, 0, false, -Infinity, Infinity);
      b[i] = "";
      if (moveVal > bestVal) {
        move = i;
        bestVal = moveVal;
      }
    }
  }
  return move;
}

// 🔄 Chơi lại
resetBtn.addEventListener("click", () => {
  board = Array(9).fill("");
  gameOver = false;
  playerLocked = false;
  messageEl.textContent = "";
  renderBoard();
});

renderBoard();
messageEl.textContent = `${name}, hãy đi nước đầu tiên! 🎯`;
