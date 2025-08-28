// 游戏存档系统
const GameSaveSystem = {
    // 初始化存档系统
    init() {
        // 检查本地存储中是否已有存档数据
        if (!localStorage.getItem('gameSaves')) {
            localStorage.setItem('gameSaves', JSON.stringify({
                slot1: null,
                slot2: null,
                slot3: null
            }));
        }
        
        // 检查是否有最近的存档，启用继续游戏按钮
        this.checkForRecentSave();
        
        // 加载存档显示
        this.loadSaveSlots();
    },
    
    // 获取所有存档
    getSaves() {
        return JSON.parse(localStorage.getItem('gameSaves'));
    },
    
    // 保存游戏进度到指定槽位
    saveGame(slot, data) {
        const saves = this.getSaves();
        const saveData = {
            timestamp: new Date(),
            ...data
        };
        
        saves[`slot${slot}`] = saveData;
        localStorage.setItem('gameSaves', JSON.stringify(saves));
        
        // 更新存档显示
        this.loadSaveSlots();
        this.checkForRecentSave();
        
        return saveData;
    },
    
    // 从指定槽位加载游戏
    loadGame(slot) {
        const saves = this.getSaves();
        const saveData = saves[`slot${slot}`];
        
        if (saveData) {
            alert(`正在从 ${slot} 号存档加载游戏...`);
            // 这里应该有实际加载游戏的逻辑
            // 简化处理：记录最后加载的存档
            localStorage.setItem('lastLoadedSave', slot);
            this.checkForRecentSave();
        } else {
            alert('该存档槽为空');
        }
        
        return saveData;
    },
    
    // 检查是否有最近的存档
    checkForRecentSave() {
        const saves = this.getSaves();
        const continueBtn = document.getElementById('continueGame');
        
        // 检查是否有任何存档
        const hasAnySave = Object.values(saves).some(save => save !== null);
        
        // 启用或禁用继续游戏按钮
        continueBtn.disabled = !hasAnySave;
        
        // 记录最后一个存档作为继续点
        if (hasAnySave && !localStorage.getItem('lastLoadedSave')) {
            // 如果没有最后加载的存档，默认使用第一个有数据的存档
            for (let i = 1; i <= 3; i++) {
                if (saves[`slot${i}`]) {
                    localStorage.setItem('lastLoadedSave', i);
                    break;
                }
            }
        }
    },
    
    // 加载存档槽显示
    loadSaveSlots() {
        const saves = this.getSaves();
        const saveSlots = document.querySelectorAll('.save-slot');
        
        saveSlots.forEach((slot, index) => {
            const slotNum = index + 1;
            const saveData = saves[`slot${slotNum}`];
            const slotInfo = slot.querySelector('.slot-info');
            
            if (saveData) {
                // 格式化日期
                const date = new Date(saveData.timestamp);
                const formattedDate = `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
                
                // 显示存档信息
                slotInfo.textContent = `进度: ${saveData.progress || '未知'} | 保存时间: ${formattedDate}`;
                slot.classList.remove('empty');
            } else {
                // 空存档
                slotInfo.textContent = '空存档';
                slot.classList.add('empty');
            }
            
            // 更新加载按钮事件
            const loadBtn = slot.querySelector('.load-btn');
            loadBtn.onclick = () => this.loadGame(slotNum);
        });
    },
    
    // 继续最近的游戏
    continueRecentGame() {
        const lastSlot = localStorage.getItem('lastLoadedSave');
        if (lastSlot) {
            this.loadGame(lastSlot);
        }
    }
};

// DOM 元素
const startGameBtn = document.getElementById('startGame');
const continueGameBtn = document.getElementById('continueGame');
const saveFilesBtn = document.getElementById('saveFiles');
const achievementsBtn = document.getElementById('achievements');
const aboutUsBtn = document.getElementById('aboutUs');

const saveModal = document.getElementById('saveModal');
const achievementsModal = document.getElementById('achievementsModal');
const aboutModal = document.getElementById('aboutModal');
const closeBtns = document.querySelectorAll('.close-btn');

// 模态框控制函数
function openModal(modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // 防止背景滚动
}

function closeModal(modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto'; // 恢复背景滚动
}

// 事件监听器
startGameBtn.addEventListener('click', () => {
    // 模拟开始新游戏，创建一个初始存档
    const initialProgress = '第一章：初入江湖';
    alert('开始新游戏！');
    
    // 默认保存到第一个空存档槽
    const saves = GameSaveSystem.getSaves();
    let targetSlot = 1;
    
    for (let i = 1; i <= 3; i++) {
        if (!saves[`slot${i}`]) {
            targetSlot = i;
            break;
        }
    }
    
    // 保存初始进度
    GameSaveSystem.saveGame(targetSlot, {
        progress: initialProgress,
        playerName: '江湖新秀',
        level: 1
    });
    
    // 打开存档界面让玩家确认
    openModal(saveModal);
});

continueGameBtn.addEventListener('click', () => {
    GameSaveSystem.continueRecentGame();
});

saveFilesBtn.addEventListener('click', () => {
    openModal(saveModal);
});

achievementsBtn.addEventListener('click', () => {
    openModal(achievementsModal);
});

aboutUsBtn.addEventListener('click', () => {
    openModal(aboutModal);
});

// 关闭模态框
closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const modal = btn.closest('.modal');
        closeModal(modal);
    });
});

// 点击模态框外部关闭
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        closeModal(e.target);
    }
});

// 初始化游戏存档系统
document.addEventListener('DOMContentLoaded', () => {
    GameSaveSystem.init();
});
    