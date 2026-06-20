// =========================
// CONTRACT
// =========================

const CONTRACT_ADDRESS = "0xE3f68609a6C0Cf02Fcbf55fead568390123357c2";

const ABI =[
	{
		"inputs": [],
		"name": "buyShieldWithCoins",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "buyShieldWithGems",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "claimRewards",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "getPlayer",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "players",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "coins",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "gems",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "shields",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "score",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "claimed",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "score",
				"type": "uint256"
			}
		],
		"name": "saveScore",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	}
];

// =========================
// WEB3
// =========================

let provider;
let signer;
let contract;
let account;

async function connectWallet() {
  try {
    if (!window.ethereum) {
      alert("Please install MetaMask");
      return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);

    await provider.send("eth_requestAccounts", []);

    signer = await provider.getSigner();

    account = await signer.getAddress();

    contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      ABI,
      signer
    );

    document.getElementById("wallet").innerText = account;

    await loadPlayer();

    document.getElementById("startBtn").disabled = false;

    document.getElementById("status").innerText = "Ready to Play";

  } catch (err) {
    console.error(err);
    alert(err.message);
  }
}

async function loadPlayer() {
  try {
    const data = await contract.getPlayer(account);

    coins = parseInt(data[0].toString());
    gems = parseInt(data[1].toString());
    shields = parseInt(data[2].toString());

    document.getElementById("coins").innerText = coins;
    document.getElementById("gems").innerText = gems;
    document.getElementById("shields").innerText = shields;

  } catch (err) {
    console.log(err);
  }
}

async function claimRewards() {
  try {
    if (!contract) {
      alert("Connect Wallet First");
      return;
    }

    document.getElementById("status").innerText = "Waiting for transaction...";

    const tx = await contract.claimRewards();

    await tx.wait();

    await loadPlayer();

    document.getElementById("status").innerText = "Rewards Claimed";

    alert("Rewards Claimed Successfully");

  } catch (err) {
    console.error(err);

    document.getElementById("status").innerText = "Transaction Failed";

    alert(err.reason || err.message);
  }
}

// =========================
// GAME
// =========================

const canvas = document.getElementById("game");

const ctx = canvas.getContext("2d");

// Sprites will be drawn using canvas - no external image loading needed
let dinoLoaded = true;
let cactusLoaded = true;

let gameRunning = false;
let animationId = null;
let score = 0;
let coins = 0;
let gems = 0;
let shields = 0;
let collisionHandled = false;

const dino = {
  x: 80,
  y: 180,
  w: 40,
  h: 40,
  vy: 0,
  jumping: false
};

const obstacle = {
  x: 800,
  y: 180,
  w: 25,
  h: 40
};

const keys = {
  left: false,
  right: false
};

document.addEventListener("keydown", function(event) {
  if (!gameRunning) return;

  if ((event.code === "Space" || event.code === "ArrowUp") && !dino.jumping) {
    dino.vy = -18;
    dino.jumping = true;
  }

  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    keys.left = true;
  }

  if (event.code === "ArrowRight" || event.code === "KeyD") {
    keys.right = true;
  }
});

document.addEventListener("keyup", function(event) {
  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    keys.left = false;
  }

  if (event.code === "ArrowRight" || event.code === "KeyD") {
    keys.right = false;
  }
});

function buyShield(useCoins) {
  if (useCoins) {
    if (coins >= 50) {
      buyShieldTransaction(true);
    } else {
      alert("Not enough coins! Need 50 coins.");
    }
  } else {
    if (gems >= 5) {
      buyShieldTransaction(false);
    } else {
      alert("Not enough gems! Need 5 gems.");
    }
  }
}

async function buyShieldTransaction(useCoins) {
  try {
    if (!contract) {
      alert("Connect Wallet First");
      return;
    }

    document.getElementById("status").innerText = "Purchasing shield...";

    let tx;
    if (useCoins) {
      tx = await contract.buyShieldWithCoins();
    } else {
      tx = await contract.buyShieldWithGems();
    }

    await tx.wait();

    await loadPlayer();

    document.getElementById("status").innerText = "Shield purchased!";

    alert("Shield purchased successfully!");

  } catch (err) {
    console.error(err);

    document.getElementById("status").innerText = "Purchase Failed";

    alert(err.reason || err.message);
  }
}

function startGame() {
  if (gameRunning) {
    return;
  }

  score = 0;
  collisionHandled = false;

  document.getElementById("score").innerText = score;

  dino.x = 80;
  dino.y = 180;
  dino.vy = 0;
  dino.jumping = false;

  obstacle.x = 800;

  gameRunning = true;

  document.getElementById("status").innerText = "Game Running";

  gameLoop();
}

function update() {
  // Horizontal movement
  if (keys.left && dino.x > 0) {
    dino.x -= 5;
  }

  if (keys.right && dino.x < canvas.width - dino.w) {
    dino.x += 5;
  }

  dino.y += dino.vy;

  dino.vy += 0.7;

  if (dino.y >= 180) {
    dino.y = 180;
    dino.vy = 0;
    dino.jumping = false;
  }

  obstacle.x -= 3;

  if (obstacle.x < -obstacle.w) {
    obstacle.x = canvas.width;
    collisionHandled = false;

    score++;
    coins += 2;

    document.getElementById("score").innerText = score;
    document.getElementById("coins").innerText = coins;
  }

  const collision =
    dino.x < obstacle.x + obstacle.w &&
    dino.x + dino.w > obstacle.x &&
    dino.y < obstacle.y + obstacle.h &&
    dino.y + dino.h > obstacle.y;

  if (collision && !collisionHandled) {
    collisionHandled = true;
    if (shields > 0) {
      shields--;
      document.getElementById("shields").innerText = shields;
      obstacle.x = canvas.width;
      collisionHandled = false;
    } else {
      gameRunning = false;
      gameOver();
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Ground
  ctx.beginPath();
  ctx.moveTo(0, 220);
  ctx.lineTo(canvas.width, 220);
  ctx.stroke();

  // Draw dino - green dinosaur
  ctx.fillStyle = "#4CAF50";
  ctx.fillRect(dino.x, dino.y, dino.w, dino.h);
  // Head
  ctx.fillRect(dino.x + dino.w - 8, dino.y - 8, 8, 8);
  // Tail
  ctx.fillRect(dino.x - 8, dino.y + dino.h - 5, 8, 5);

  // Draw cactus - brown obstacle
  ctx.fillStyle = "#8B4513";
  ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
  // Cactus arms
  ctx.fillRect(obstacle.x - 5, obstacle.y + obstacle.h/3, 5, 6);
  ctx.fillRect(obstacle.x + obstacle.w, obstacle.y + 2*obstacle.h/3, 5, 6);

  ctx.fillStyle = "#000000";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 20, 30);
}

function gameLoop() {
  if (!gameRunning) {
    return;
  }

  update();

  draw();

  animationId = requestAnimationFrame(gameLoop);
}

function gameOver() {
  gameRunning = false;

  cancelAnimationFrame(animationId);

  document.getElementById("status").innerText = "Game Over | Score: " + score;

  alert("Game Over\n\nScore: " + score + "\nCoins Earned: " + (score * 2));

  if (account && contract) {
    saveScoreToBlockchain();
  }
}

async function saveScoreToBlockchain() {
  try {
    document.getElementById("status").innerText = "Saving score to blockchain...";

    const tx = await contract.saveScore(score);

    await tx.wait();

    await loadPlayer();

    document.getElementById("status").innerText = "Score saved! Final Coins: " + coins;

  } catch (err) {
    console.error(err);
    document.getElementById("status").innerText = "Error saving score";
  }
}

// Initial canvas drawing
draw();