// 获取DOM元素
const tabBtns = document.querySelectorAll('.tab-btn');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginUsername = document.getElementById('loginUsername');
const loginPassword = document.getElementById('loginPassword');
const regUsername = document.getElementById('regUsername');
const regPassword = document.getElementById('regPassword');
const regConfirmPassword = document.getElementById('regConfirmPassword');
const rememberMe = document.getElementById('rememberMe');

// 切换表单显示
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // 移除所有活动状态
        tabBtns.forEach(b => b.classList.remove('active'));
        loginForm.classList.remove('active');
        registerForm.classList.remove('active');
        
        // 添加当前活动状态
        btn.classList.add('active');
        const formId = btn.getAttribute('data-form') + 'Form';
        document.getElementById(formId).classList.add('active');
    });
});

// 检查本地存储中的用户信息
function checkStoredUser() {
    const storedUser = localStorage.getItem('rememberedUser');
    if (storedUser) {
        const user = JSON.parse(storedUser);
        loginUsername.value = user.username;
        loginPassword.value = user.password;
        rememberMe.checked = true;
    }
}

// 保存用户信息到本地存储
function saveUserToStorage(username, password) {
    if (rememberMe.checked) {
        localStorage.setItem('rememberedUser', JSON.stringify({
            username,
            password
        }));
    } else {
        localStorage.removeItem('rememberedUser');
    }
}

// 注册表单提交处理
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = regUsername.value.trim();
    const password = regPassword.value;
    const confirmPassword = regConfirmPassword.value;
    
    // 简单验证
    if (username === '') {
        alert('请输入账号');
        return;
    }
    
    if (password.length < 6) {
        alert('密码长度不能少于6位');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('两次输入的密码不一致');
        return;
    }
    
    // 检查是否已存在该用户
    const existingUsers = JSON.parse(localStorage.getItem('gameUsers') || '[]');
    const userExists = existingUsers.some(user => user.username === username);
    
    if (userExists) {
        alert('该账号已存在，请使用其他账号');
        return;
    }
    
    // 保存新用户
    existingUsers.push({ username, password });
    localStorage.setItem('gameUsers', JSON.stringify(existingUsers));
    
    // 自动填充到登录表单
    loginUsername.value = username;
    loginPassword.value = password;
    
    // 切换到登录表单
    tabBtns[0].click();
    
    // 显示注册成功消息
    alert('注册成功，请登录进入游戏');
});

// 登录表单提交处理
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = loginUsername.value.trim();
    const password = loginPassword.value;
    
    // 简单验证
    if (username === '' || password === '') {
        alert('请输入账号和密码');
        return;
    }
    
    // 检查用户是否存在
    const existingUsers = JSON.parse(localStorage.getItem('gameUsers') || '[]');
    const user = existingUsers.find(u => u.username === username && u.password === password);
    
    if (user) {
        // 保存记住的用户
        saveUserToStorage(username, password);
        alert(`欢迎回来，${username}！即将进入游戏...`);
        // 这里可以添加跳转到游戏主页的逻辑
        window.location.href = "main/index.html";
    } else {
        alert('账号或密码错误，请重试');
    }
});

// 页面加载时检查存储的用户
document.addEventListener('DOMContentLoaded', checkStoredUser);
