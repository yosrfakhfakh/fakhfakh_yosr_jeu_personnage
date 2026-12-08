
const character = document.getElementById("character");
const obstaclesContainer = document.getElementById("obstacles");

const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("bestScore");

const startBtn = document.getElementById("startBtn");
const gameMessage = document.getElementById("gameMessage");

const jumpBtn = document.getElementById("jumpBtn");
const crouchBtn = document.getElementById("crouchBtn");

const message = document.getElementById("message");

let score = 0;
let bestScore = localStorage.getItem("bestScore") || 0;

let gameRunning = false;
let jumping = false;
let crouching = false;

let obstacles = [];
let gameSpeed = 5;
let obstacleTimer = 0;
let animationFrame;

bestScoreElement.textContent = bestScore;

// Fonction pour commencer le jeu
function startGame() {

    score = 0;
    gameSpeed = 5;
    obstacleTimer = 0;

    obstacles = [];
    obstaclesContainer.innerHTML = "";

    scoreElement.textContent = score;

    character.classList.remove("jumping");
    character.classList.remove("crouching");

    jumping = false;
    crouching = false;

    gameRunning = true;

    gameMessage.classList.add("hidden");

    message.textContent = "Le jeu a commencé !";

    cancelAnimationFrame(animationFrame);

    gameLoop();
}

// Fonction pour sauter
function jump() {

    if (!gameRunning || jumping || crouching) {
        return;
    }

    jumping = true;

    character.classList.add("jumping");

    setTimeout(function () {

        character.classList.remove("jumping");
        jumping = false;

    }, 650);
}

// Fonction pour s'accroupir
function crouch() {

    if (!gameRunning || jumping) {
        return;
    }

    crouching = true;

    character.classList.add("crouching");
}

// Fonction pour arrêter l'accroupissement
function stopCrouch() {

    crouching = false;

    character.classList.remove("crouching");
}

// Fonction pour créer un obstacle
function createObstacle() {

    const obstacle = document.createElement("div");

    obstacle.classList.add("obstacle");

    let type = Math.random();

    if (type < 0.5) {

        obstacle.textContent = "🌵";
        obstacle.dataset.type = "cactus";

    } else {

        obstacle.textContent = "🦅";
        obstacle.classList.add("bird");
        obstacle.dataset.type = "bird";

    }

    obstaclesContainer.appendChild(obstacle);

    obstacles.push({
        element: obstacle,
        x: document.getElementById("game").clientWidth
    });
}

// Fonction pour vérifier les collisions
function checkCollision(obstacle) {

    const characterRect = character.getBoundingClientRect();
    const obstacleRect = obstacle.getBoundingClientRect();

    const collision =
        characterRect.left + 15 < obstacleRect.right - 10 &&
        characterRect.right - 15 > obstacleRect.left + 10 &&
        characterRect.top + 10 < obstacleRect.bottom - 8 &&
        characterRect.bottom - 5 > obstacleRect.top + 8;

    return collision;
}

// Fonction pour terminer le jeu
function gameOver() {

    gameRunning = false;

    cancelAnimationFrame(animationFrame);

    message.textContent = "Game Over ! Ton score : " + score;

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem("bestScore", bestScore);

        bestScoreElement.textContent = bestScore;

    }

    gameMessage.innerHTML = `
        <h2>Game Over !</h2>
        <p>Ton score est : ${score}</p>
        <button id="restartBtn">REJOUER</button>
    `;

    gameMessage.classList.remove("hidden");

    document.getElementById("restartBtn").addEventListener("click", startGame);
}

// Boucle principale du jeu
function gameLoop() {

    if (!gameRunning) {
        return;
    }

    obstacleTimer++;

    // Créer un nouvel obstacle
    if (obstacleTimer > 90) {

        createObstacle();

        obstacleTimer = 0;
    }

    // Déplacer les obstacles
    for (let i = 0; i < obstacles.length; i++) {

        let obstacle = obstacles[i];

        obstacle.x -= gameSpeed;

        obstacle.element.style.left = obstacle.x + "px";

        // Vérifier les collisions
        if (checkCollision(obstacle.element)) {

            gameOver();
            return;
        }

        // Supprimer les obstacles sortis de l'écran
        if (obstacle.x < -60) {

            obstacle.element.remove();

            obstacles.splice(i, 1);

            i--;

            // Augmenter le score
            score++;

            scoreElement.textContent = score;

            // Augmenter progressivement la vitesse
            if (score % 5 === 0) {

                gameSpeed += 0.5;
            }
        }
    }

    animationFrame = requestAnimationFrame(gameLoop);
}

// Bouton commencer
startBtn.addEventListener("click", startGame);

// Bouton sauter
jumpBtn.addEventListener("click", jump);

// Bouton s'accroupir
crouchBtn.addEventListener("mousedown", crouch);
crouchBtn.addEventListener("mouseup", stopCrouch);
crouchBtn.addEventListener("mouseleave", stopCrouch);

// Support des téléphones
crouchBtn.addEventListener("touchstart", function(event) {
    event.preventDefault();
    crouch();
});

crouchBtn.addEventListener("touchend", stopCrouch);

// Commandes du clavier
document.addEventListener("keydown", function(event) {

    if (event.code === "Space" || event.code === "ArrowUp") {

        event.preventDefault();
        jump();

    }

    if (event.code === "ArrowDown") {

        event.preventDefault();
        crouch();

    }
});

document.addEventListener("keyup", function(event) {

    if (event.code === "ArrowDown") {

        stopCrouch();

    }
});
