// ==========================================
// ЭЛЕМЕНТЫ
// ==========================================
const bg = document.getElementById("bg");
const codeInput = document.getElementById("codeInput");
const codeSubmit = document.getElementById("codeSubmit");
const codeMsg = document.getElementById("codeMsg");
const storyText = document.getElementById("storyText");
const storyTitle = document.getElementById("storyTitle"); 
const soundToggle = document.getElementById("soundToggle");
const replayBtn = document.getElementById("replayBtn");

const startMenu = document.getElementById("startMenu");
const startBtn = document.getElementById("startBtn");

const tvOffPanel = document.getElementById("tvOffPanel");
const codeEntryPanel = document.getElementById("codeEntryPanel");
const bottomUI = document.getElementById("bottomUI");
const turnOnTvBtn = document.getElementById("turnOnTvBtn");

// Плееры
const bgMusic = new Audio("audio/bg-music.mp3"); 
bgMusic.loop = true;
bgMusic.volume = 0.3; 

const voicePlayer = new Audio(); 
let currentSoundSrc = "";
let isMuted = true;
let codesData = {};

// Переменные диалога
let currentDialogue = [];   
let currentIndex = 0;       
let typeInterval = null;    
let isTyping = false;       
let dialogueTimeout = null; 
let currentData = null; 

// Переменные для кликов
let textFullyTyped = false;   
let currentFullText = "";     
let isDialogueActive = false; 

// Стандартный фон
const DEFAULT_BG = "assets/1204.gif";

// ==========================================
// НАЖАТИЕ НА "НАЧАТЬ"
// ==========================================
startBtn.addEventListener("click", () => {
    isMuted = false;
    soundToggle.textContent = "🔊 Музыка вкл.";
    soundToggle.classList.add("active");
    bgMusic.play().catch(e => console.log("Ошибка музыки:", e));

    startMenu.classList.add("fade-out");
    setTimeout(() => {
        startMenu.style.display = "none";
    }, 800);

    setTimeout(() => {
        tvOffPanel.classList.remove("hidden");
    }, 400);
});

// ==========================================
// НАЖАТИЕ НА "ВКЛЮЧИТЬ ТЕЛЕВИЗОР"
// ==========================================
turnOnTvBtn.addEventListener("click", () => {
    tvOffPanel.classList.add("hidden");
    codeEntryPanel.classList.remove("hidden");
    bottomUI.classList.remove("hidden");

    if (codesData["start"]) {
        startDialogue(codesData["start"]); 
    }
});

// ==========================================
// ЗАГРУЗКА JSON
// ==========================================
fetch('codes.json')
    .then(res => res.json())
    .then(data => {
        codesData = data;
        console.log("Сюжет загружен:", codesData);
    })
    .catch(err => {
        console.error("Ошибка загрузки JSON:", err);
    });

// ==========================================
// УПРАВЛЕНИЕ МУЗЫКОЙ
// ==========================================
soundToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    isMuted = !isMuted;
    if (isMuted) {
        bgMusic.pause(); 
        soundToggle.textContent = "🔇 Музыка выкл.";
        soundToggle.classList.remove("active");
    } else {
        bgMusic.play().catch(e => console.log(e));
        soundToggle.textContent = "🔊 Музыка вкл.";
        soundToggle.classList.add("active");
    }
});

replayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (currentSoundSrc) {
        voicePlayer.src = currentSoundSrc;
        voicePlayer.currentTime = 0;
        voicePlayer.play().catch(e => console.log("Голос заблокирован:", e));
    }
});

// ==========================================
// ФУНКЦИЯ ЗАПУСКА ДИАЛОГА
// ==========================================
function startDialogue(data) {
    if (!data || !data.dialogue) return;
    
    currentData = data; 
    currentDialogue = data.dialogue;
    currentIndex = 0;
    isDialogueActive = true; 
    
    // Меняем фон
    if (data.bg) {
        bg.style.backgroundImage = `url('${data.bg}')`;
    } else {
        bg.style.backgroundImage = `url('${DEFAULT_BG}')`;
    }

    clearInterval(typeInterval);
    clearTimeout(dialogueTimeout);
    voicePlayer.pause();
    
    playNextMessage();
}

// ==========================================
// ПРОИГРЫВАНИЕ РЕПЛИК
// ==========================================
function playNextMessage() {
    if (currentIndex >= currentDialogue.length) {
        // Диалог закончился
        isTyping = false;
        isDialogueActive = false; 
        textFullyTyped = false;
        storyText.classList.remove("typing");
        
        // Проверка на переход
        if (currentData && currentData.next && codesData[currentData.next]) {
            let nextData = codesData[currentData.next];
            setTimeout(() => {
                startDialogue(nextData);
            }, 500); 
        }
        return;
    }
    
    const msg = currentDialogue[currentIndex];
    
    if (storyTitle) {
        storyTitle.textContent = msg.title ? msg.title : "";
    }

    updateVoice(msg.sound);
    
    // Запускаем печать
    currentFullText = msg.text;
    typeWriter(msg.text, msg.speed || 40);
}

// ==========================================
// ЭФФЕКТ ПЕЧАТИ
// ==========================================
function typeWriter(text, speed) {
    clearInterval(typeInterval);
    
    storyText.textContent = "";
    storyText.style.color = "#fff";
    storyText.classList.add("typing");
    isTyping = true;
    textFullyTyped = false; 
    
    let i = 0;
    
    typeInterval = setInterval(() => {
        if (i < text.length) {
            storyText.textContent += text.charAt(i);
            i++;
        } else {
            clearInterval(typeInterval);
            isTyping = false;
            textFullyTyped = true; 
            storyText.classList.remove("typing");
        }
    }, speed);
}

// ==========================================
// ОБРАБОТЧИК КЛИКОВ ПО ЭКРАНУ
// ==========================================
document.body.addEventListener("click", (e) => {
    // Если кликнули по панели кода, кнопкам звука или стартовому меню — игнорируем
    if (e.target.closest('.code-panel') || 
        e.target.closest('.top-audio-controls') || 
        e.target.closest('.start-menu')) {
        return;
    }

    // Если диалог не активен (или текст уже закончился) — ничего не делаем
    if (!isDialogueActive) return;

    // Логика 1: Если текст печатается — допечатать
    if (isTyping) {
        clearInterval(typeInterval);
        storyText.textContent = currentFullText;
        storyText.classList.remove("typing");
        isTyping = false;
        textFullyTyped = true;
        return;
    }

    // Логика 2: Если текст уже напечатан — следующая реплика
    if (textFullyTyped) {
        clearTimeout(dialogueTimeout);
        voicePlayer.pause();
        currentIndex++;
        playNextMessage();
    }
});

// ==========================================
// ОБНОВЛЕНИЕ ГОЛОСА
// ==========================================
function updateVoice(soundUrl) {
    currentSoundSrc = soundUrl || "";
    if (!soundUrl || soundUrl === "") return;
    
    voicePlayer.src = soundUrl;
    voicePlayer.currentTime = 0;
    voicePlayer.play().catch(e => console.log("Голос заблокирован:", e));
}

// ==========================================
// ВВОД КОДОВ
// ==========================================
function submitCode() {
    const code = codeInput.value.trim().toLowerCase();
    if (!code) return;

    if (codesData[code]) {
        let data = codesData[code];
        
        if (Array.isArray(data)) {
            data = { dialogue: data };
        }
        
        startDialogue(data);
        
        codeMsg.textContent = "✓ Код принят";
        codeMsg.style.color = "#46e58c";
        codeInput.value = "";
    } else {
        codeMsg.textContent = "✗ Неверный код";
        codeMsg.style.color = "#ff6b81";
    }
    
    setTimeout(() => { codeMsg.textContent = ""; }, 3000);
}

// Обработчики
codeSubmit.addEventListener("click", submitCode);
codeInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitCode();
});