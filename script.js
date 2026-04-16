const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- ცვლადები და პარამეტრები ---
let groundLineY = window.innerHeight - 80; 
const playerHeight = 150;
const offset = -25; 
let score = 0;
let isGameOver = false;

let me = {
    x: 80,
    y: 0, 
    width: 80,
    height: playerHeight,
    dy: 0,
    jumpForce: 19,
    gravity: 0.7,
    originalHeight: 150,
    originalWidth: 80
};

let spike = {
    x: 0,
    y: 0,
    width: 100,
    height: 80,
    speed: 4,
    angle: 0
};

// --- რესურსების ჩატვირთვა ---
const backgroundImg = new Image();
backgroundImg.src = 'background.png';
const playerImg = new Image();
playerImg.src = 'mixo.png';
const spikeImg = new Image();
spikeImg.src = 'საზამთრო.png';

const jumpSound = new Audio('ახტომა.mp4');
const crashSound = new Audio('ა დედა მოუვა.mp4');
const bgMusic = new Audio('bgMusic.mp4'); 
bgMusic.loop = true;
bgMusic.volume = 0.5;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    groundLineY = canvas.height - 80; 
    
    if (!isGameOver) {
        me.y = groundLineY - me.height - offset;
        spike.y = groundLineY - spike.height - offset;
        if (spike.x === 0) spike.x = canvas.width + 100;
    }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- მართვა ---
function jump() {
    // მუსიკის ჩართვა პირველივე მოქმედებაზე
    if (bgMusic.paused && !isGameOver) {
        bgMusic.play().catch(e => console.log("Music blocked"));
    }

    const onGround = me.y >= (groundLineY - me.height - offset - 5);
    if (onGround && !isGameOver) { 
        me.dy = -me.jumpForce;
        jumpSound.currentTime = 0;
        jumpSound.play().catch(e => console.log("Sound error")); 
        
        me.width = 70;
        me.height = 165;
    }
}

window.addEventListener('keydown', (e) => { if (e.code === 'Space') jump(); });
window.addEventListener('touchstart', (e) => { jump(); });

function endgame() {
    isGameOver = true;
    bgMusic.pause(); // წაგებისას მუსიკა გაჩერდეს
    crashSound.play(); 
    
    let savedHighScore = localStorage.getItem('highscore') || 0;
    if (score > savedHighScore) {
        localStorage.setItem('highscore', score);
        savedHighScore = score;
    }

    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title: 'წააგე!',
            text: `ქულა: ${Math.floor(score)} | რეკორდი: ${savedHighScore}`,
            icon: 'error',
            confirmButtonText: 'თავიდან ცდა'
        }).then((result) => { if (result.isConfirmed) location.reload(); });
    } else {
        alert("წააგე! რეკორდი: " + savedHighScore);
        location.reload();
    }
}

function update() {
    if (isGameOver) return;

    me.y += me.dy;
    if (me.y < groundLineY - me.height - offset) {
        me.dy += me.gravity;
    } else {
        me.y = groundLineY - me.height - offset;
        me.dy = 0;
        me.width = me.originalWidth;
        me.height = me.originalHeight;
    }

    spike.x -= spike.speed;
    spike.angle -= (spike.speed * 0.05); 
    spike.speed += 0.001; 
    
    if (spike.x < -spike.width) {
        spike.x = canvas.width + Math.random() * 500 + 200;
        score += 1;
    }

    if (
        me.x + 20 < spike.x + spike.width - 20 &&
        me.x + me.width - 20 > spike.x + 20 &&
        me.y + 20 < spike.y + spike.height &&
        me.y + me.height > spike.y + 10
    ) {
        endgame();
    }
}

function draw() {
    ctx.drawImage(backgroundImg, 0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "black";
    ctx.font = "bold 26px Arial";
    ctx.fillText("ქულა: " + Math.floor(score), 30, 50);
    ctx.font = "20px Arial";
    ctx.fillText("რეკორდი: " + (localStorage.getItem('highscore') || 0), 30, 85);

    ctx.drawImage(playerImg, me.x, me.y, me.width, me.height);

    ctx.save();
    ctx.translate(spike.x + spike.width / 2, spike.y + spike.height / 2);
    ctx.rotate(spike.angle);
    ctx.drawImage(spikeImg, -spike.width / 2, -spike.height / 2, spike.width, spike.height);
    ctx.restore();
}

function gameLoop() {
    update();
    draw();
    if (!isGameOver) {
        requestAnimationFrame(gameLoop);
    }
}

backgroundImg.onload = () => {
    gameLoop();
}