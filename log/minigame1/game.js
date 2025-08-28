// 获取DOM元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const score1Element = document.getElementById('score1');
const score2Element = document.getElementById('score2');

// 游戏常量
const GRID_SIZE = 20;
const GRID_WIDTH = Math.floor(canvas.width / GRID_SIZE);
const GRID_HEIGHT = Math.floor(canvas.height / GRID_SIZE);
const INITIAL_SPEED = 200; // 初始速度(毫秒)
const MIN_SPEED = 80; // 最小速度限制
const FOOD_VALUE = 10; // 每个食物的分数

// 游戏状态
let gameState = {
    running: false,
    paused: false,
    score1: 0,
    score2: 0,
    speed: INITIAL_SPEED,
    gameLoopId: null
};

// 蛇1 - 方向键控制
let snake1 = {
    body: [
        { x: 10, y: 15 },
        { x: 9, y: 15 },
        { x: 8, y: 15 }
    ],
    direction: { x: 1, y: 0 }, // 初始向右
    nextDirection: { x: 1, y: 0 },
    color: '#4CAF50',
    headColor: '#8BC34A'
};

// 蛇2 - WASD控制
let snake2 = {
    body: [
        { x: 30, y: 15 },
        { x: 31, y: 15 },
        { x: 32, y: 15 }
    ],
    direction: { x: -1, y: 0 }, // 初始向左
    nextDirection: { x: -1, y: 0 },
    color: '#2196F3',
    headColor: '#64B5F6'
};

// 食物和特殊食物
let food = {
    x: 0,
    y: 0,
    color: '#FF5252',
    active: false
};

let specialFood = {
    x: 0,
    y: 0,
    color: '#FFD700',
    active: false,
    timer: 0,
    duration: 5000, // 5秒后消失
    value: 30 // 特殊食物分数更高
};

// 生成普通食物
function generateFood() {
    let newX, newY;
    let validPosition;
    
    do {
        validPosition = true;
        newX = Math.floor(Math.random() * GRID_WIDTH);
        newY = Math.floor(Math.random() * GRID_HEIGHT);
        
        // 检查是否在蛇1身上
        for (let segment of snake1.body) {
            if (segment.x === newX && segment.y === newY) {
                validPosition = false;
                break;
            }
        }
        
        // 检查是否在蛇2身上
        if (validPosition) {
            for (let segment of snake2.body) {
                if (segment.x === newX && segment.y === newY) {
                    validPosition = false;
                    break;
                }
            }
        }
        
        // 检查是否在特殊食物位置
        if (validPosition && specialFood.active) {
            if (newX === specialFood.x && newY === specialFood.y) {
                validPosition = false;
            }
        }
    } while (!validPosition);
    
    food.x = newX;
    food.y = newY;
    food.active = true;
}

// 随机生成特殊食物
function generateSpecialFood() {
    // 10%的概率生成特殊食物
    if (Math.random() < 0.1 && !specialFood.active) {
        let newX, newY;
        let validPosition;
        
        do {
            validPosition = true;
            newX = Math.floor(Math.random() * GRID_WIDTH);
            newY = Math.floor(Math.random() * GRID_HEIGHT);
            
            // 检查是否在蛇1身上
            for (let segment of snake1.body) {
                if (segment.x === newX && segment.y === newY) {
                    validPosition = false;
                    break;
                }
            }
            
            // 检查是否在蛇2身上
            if (validPosition) {
                for (let segment of snake2.body) {
                    if (segment.x === newX && segment.y === newY) {
                        validPosition = false;
                        break;
                    }
                }
            }
            
            // 检查是否在普通食物位置
            if (validPosition && food.active) {
                if (newX === food.x && newY === food.y) {
                    validPosition = false;
                }
            }
        } while (!validPosition);
        
        specialFood.x = newX;
        specialFood.y = newY;
        specialFood.active = true;
        specialFood.timer = Date.now();
    }
}

// 检查特殊食物是否过期
function checkSpecialFoodExpiry() {
    if (specialFood.active && Date.now() - specialFood.timer > specialFood.duration) {
        specialFood.active = false;
    }
}

// 初始化游戏
function initGame() {
    // 重置蛇1
    snake1.body = [
        { x: 10, y: 15 },
        { x: 9, y: 15 },
        { x: 8, y: 15 }
    ];
    snake1.direction = { x: 1, y: 0 };
    snake1.nextDirection = { x: 1, y: 0 };
    
    // 重置蛇2
    snake2.body = [
        { x: 30, y: 15 },
        { x: 31, y: 15 },
        { x: 32, y: 15 }
    ];
    snake2.direction = { x: -1, y: 0 };
    snake2.nextDirection = { x: -1, y: 0 };
    
    // 重置游戏状态
    gameState.score1 = 0;
    gameState.score2 = 0;
    gameState.speed = INITIAL_SPEED;
    gameState.paused = false;
    specialFood.active = false;
    
    // 更新分数显示
    updateScores();
    
    // 生成食物
    generateFood();
    
    // 绘制初始状态
    draw();
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.fillStyle = '#16213e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格线
    drawGrid();
    
    // 绘制食物
    if (food.active) {
        drawFood();
    }
    
    // 绘制特殊食物
    if (specialFood.active) {
        drawSpecialFood();
    }
    
    // 绘制蛇1
    drawSnake(snake1);
    
    // 绘制蛇2
    drawSnake(snake2);
    
    // 如果游戏暂停，显示暂停信息
    if (gameState.paused) {
        drawPauseMessage();
    }
}

// 绘制网格
function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    // 绘制水平线
    for (let y = 0; y < GRID_HEIGHT; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * GRID_SIZE);
        ctx.lineTo(canvas.width, y * GRID_SIZE);
        ctx.stroke();
    }
    
    // 绘制垂直线
    for (let x = 0; x < GRID_WIDTH; x++) {
        ctx.beginPath();
        ctx.moveTo(x * GRID_SIZE, 0);
        ctx.lineTo(x * GRID_SIZE, canvas.height);
        ctx.stroke();
    }
}

// 绘制蛇
function drawSnake(snake) {
    // 绘制身体
    for (let i = 1; i < snake.body.length; i++) {
        const segment = snake.body[i];
        ctx.fillStyle = snake.color;
        ctx.fillRect(
            segment.x * GRID_SIZE, 
            segment.y * GRID_SIZE, 
            GRID_SIZE - 1, 
            GRID_SIZE - 1
        );
    }
    
    // 绘制头部（特殊颜色）
    const head = snake.body[0];
    ctx.fillStyle = snake.headColor;
    ctx.fillRect(
        head.x * GRID_SIZE, 
        head.y * GRID_SIZE, 
        GRID_SIZE - 1, 
        GRID_SIZE - 1
    );
}

// 绘制普通食物
function drawFood() {
    ctx.fillStyle = food.color;
    // 绘制圆形食物
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2,
        food.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2 - 1,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// 绘制特殊食物
function drawSpecialFood() {
    // 添加闪烁效果
    const blinkRate = 300; // 闪烁频率(毫秒)
    const isVisible = Math.floor(Date.now() / blinkRate) % 2 === 0;
    
    if (isVisible) {
        ctx.fillStyle = specialFood.color;
        ctx.beginPath();
        ctx.arc(
            specialFood.x * GRID_SIZE + GRID_SIZE / 2,
            specialFood.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2 - 1,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        // 绘制特殊标记
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
            specialFood.x * GRID_SIZE + GRID_SIZE / 2,
            specialFood.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2 + 3,
            0,
            Math.PI * 2
        );
        ctx.stroke();
    }
}

// 绘制暂停信息
function drawPauseMessage() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(canvas.width / 2 - 100, canvas.height / 2 - 30, 200, 60);
    
    ctx.fillStyle = '#e2b13c';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2 + 5);
}

// 更新分数显示
function updateScores() {
    score1Element.textContent = gameState.score1;
    score2Element.textContent = gameState.score2;
}

// 移动蛇
function moveSnake(snake) {
    // 确保不能直接反向移动
    if (
        (snake.nextDirection.x !== 0 && snake.nextDirection.x !== -snake.direction.x) ||
        (snake.nextDirection.y !== 0 && snake.nextDirection.y !== -snake.direction.y)
    ) {
        snake.direction = snake.nextDirection;
    }
    
    // 创建新头部
    const head = {
        x: snake.body[0].x + snake.direction.x,
        y: snake.body[0].y + snake.direction.y
    };
    
    // 将新头部添加到蛇身
    snake.body.unshift(head);
}

// 检查碰撞
function checkCollisions() {
    // 检查蛇1是否碰撞
    if (isCollision(snake1)) {
        endGame("玩家1 碰撞了！");
        return;
    }
    
    // 检查蛇2是否碰撞
    if (isCollision(snake2)) {
        endGame("玩家2 碰撞了！");
        return;
    }
    
    // 检查蛇1和蛇2是否相互碰撞
    if (snakesCollide()) {
        endGame("两条蛇相撞了！");
        return;
    }
}

// 检查单条蛇的碰撞
function isCollision(snake) {
    const head = snake.body[0];
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        return true;
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < snake.body.length; i++) {
        if (head.x === snake.body[i].x && head.y === snake.body[i].y) {
            return true;
        }
    }
    
    return false;
}

// 检查两条蛇是否相撞
function snakesCollide() {
    const head1 = snake1.body[0];
    
    // 检查蛇1的头部是否撞到蛇2的身体
    for (let segment of snake2.body) {
        if (head1.x === segment.x && head1.y === segment.y) {
            return true;
        }
    }
    
    const head2 = snake2.body[0];
    
    // 检查蛇2的头部是否撞到蛇1的身体
    for (let segment of snake1.body) {
        if (head2.x === segment.x && head2.y === segment.y) {
            return true;
        }
    }
    
    return false;
}

// 检查食物碰撞
function checkFoodCollision() {
    let foodEaten = false;
    
    // 蛇1吃到普通食物
    if (food.active && snake1.body[0].x === food.x && snake1.body[0].y === food.y) {
        gameState.score1 += FOOD_VALUE;
        updateScores();
        generateFood();
        foodEaten = true;
        increaseSpeed();
    }
    // 蛇2吃到普通食物
    else if (food.active && snake2.body[0].x === food.x && snake2.body[0].y === food.y) {
        gameState.score2 += FOOD_VALUE;
        updateScores();
        generateFood();
        foodEaten = true;
        increaseSpeed();
    }
    
    // 蛇1吃到特殊食物
    if (specialFood.active && snake1.body[0].x === specialFood.x && snake1.body[0].y === specialFood.y) {
        gameState.score1 += specialFood.value;
        updateScores();
        specialFood.active = false;
        foodEaten = true;
    }
    // 蛇2吃到特殊食物
    else if (specialFood.active && snake2.body[0].x === specialFood.x && snake2.body[0].y === specialFood.y) {
        gameState.score2 += specialFood.value;
        updateScores();
        specialFood.active = false;
        foodEaten = true;
    }
    
    // 如果没吃到食物，移除尾部
    if (!foodEaten) {
        snake1.body.pop();
        snake2.body.pop();
    }
}

// 增加游戏速度
function increaseSpeed() {
    if (gameState.speed > MIN_SPEED) {
        gameState.speed = Math.max(MIN_SPEED, gameState.speed - 1);
        
        // 如果游戏正在运行，重新设置游戏循环以应用新速度
        if (gameState.running && !gameState.paused) {
            clearInterval(gameState.gameLoopId);
            gameState.gameLoopId = setInterval(gameLoop, gameState.speed);
        }
    }
}
function checkLevelCompletion() {
    const totalScore = gameState.score1 + gameState.score2;
    if (totalScore >= 100) {
        gameState.paused=true;
        alert("恭喜通关");
    }
}

// // 显示成功界面
// function showSuccessScreen() {
//     // 停止游戏
//     clearInterval(gameState.gameLoopId);
//     gameState.running = false;
    
//     // 更新成功界面信息
//     finalScore1Element.textContent = gameState.score1;
//     finalScore2Element.textContent = gameState.score2;
//     finalLevelElement.textContent = gameState.level;
    
//     // 显示成功界面
//     successScreen.style.display = 'flex';
// }
// 游戏主循环
function gameLoop() {
    if (gameState.paused) return;
    
    moveSnake(snake1);
    moveSnake(snake2);
    checkCollisions();
    checkFoodCollision();
    checkSpecialFoodExpiry();
    generateSpecialFood();
    draw();
    checkLevelCompletion()
}

// 开始游戏
function startGame() {
    if (!gameState.running) {
        gameState.running = true;
        gameState.paused = false;
        gameState.gameLoopId = setInterval(gameLoop, gameState.speed);
        
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
    } else if (gameState.paused) {
        // 如果是从暂停状态继续
        gameState.paused = false;
        gameState.gameLoopId = setInterval(gameLoop, gameState.speed);
        
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
        draw();
    }
}

// 暂停游戏
function pauseGame() {
    if (gameState.running && !gameState.paused) {
        gameState.paused = true;
        clearInterval(gameState.gameLoopId);
        
        startBtn.disabled = false;
        startBtn.innerHTML = '<i class="fas fa-play"></i> 继续';
        pauseBtn.disabled = true;
        draw();
    }
}

// 重新开始游戏
function restartGame() {
    clearInterval(gameState.gameLoopId);
    initGame();
    
    gameState.running = false;
    gameState.paused = false;
    
    startBtn.disabled = false;
    startBtn.innerHTML = '<i class="fas fa-play"></i> 开始游戏';
    pauseBtn.disabled = true;
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
}

// 结束游戏
function endGame(message) {
    clearInterval(gameState.gameLoopId);
    gameState.running = false;
    
    // 显示游戏结束信息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(canvas.width / 2 - 150, canvas.height / 2 - 50, 300, 100);
    
    ctx.fillStyle = '#e74c3c';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 10);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px Arial';
    ctx.fillText(message, canvas.width / 2, canvas.height / 2 + 20);
    
    ctx.font = '16px Arial';
    ctx.fillText('点击"重新开始"按钮再玩一次', canvas.width / 2, canvas.height / 2 + 50);
    
    startBtn.disabled = true;
    pauseBtn.disabled = true;
}

// 键盘控制 - 使用防抖处理连续按键
let keyDebounce = false;
function handleKeyDown(e) {
    if (keyDebounce) return;
    keyDebounce = true;
    setTimeout(() => keyDebounce = false, 50); // 50ms防抖
    
    // 蛇1控制 - 方向键
    switch (e.keyCode) {
        case 37: // 左箭头
            if (snake2.direction.x !== 1) { // 不能直接反向
                snake2.nextDirection = { x: -1, y: 0 };
            }
            break;
        case 38: // 上箭头
            if (snake2.direction.y !== 1) {
                snake2.nextDirection = { x: 0, y: -1 };
            }
            break;
        case 39: // 右箭头
            if (snake2.direction.x !== -1) {
                snake2.nextDirection = { x: 1, y: 0 };
            }
            break;
        case 40: // 下箭头
            if (snake2.direction.y !== -1) {
                snake2.nextDirection = { x: 0, y: 1 };
            }
            break;
            
        // 蛇2控制 - WASD
        case 65: // A键
            if (snake1.direction.x !== 1) {
                snake1.nextDirection = { x: -1, y: 0 };
            }
            break;
        case 87: // W键
            if (snake1.direction.y !== 1) {
                snake1.nextDirection = { x: 0, y: -1 };
            }
            break;
        case 68: // D键
            if (snake1.direction.x !== -1) {
                snake1.nextDirection = { x: 1, y: 0 };
            }
            break;
        case 83: // S键
            if (snake1.direction.y !== -1) {
                snake1.nextDirection = { x: 0, y: 1 };
            }
            break;
            
        // 空格键暂停/继续
        case 32:
            e.preventDefault(); // 防止页面滚动
            if (gameState.running) {
                if (gameState.paused) {
                    startGame();
                } else {
                    pauseGame();
                }
            }
            break;
    }
}

// 事件监听
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);
document.addEventListener('keydown', handleKeyDown);

// 初始化游戏
initGame();
    