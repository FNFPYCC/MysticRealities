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
const skipBtn = document.getElementById("skipBtn");
const turnOnTvBtn = document.getElementById("turnOnTvBtn");

// Плееры
const bgMusic = new Audio("audio/bg-music.mp3"); 
bgMusic.loop = true;
bgMusic.volume = 0.3; 

const voicePlayer = new Audio(); 
let currentSoundSrc = "";
let isMuted = true;
let codesData = {};

let currentDialogue = [];   
let currentIndex = 0;       
let typeInterval = null;    
let isTyping = false;       
let dialogueTimeout = null; 

// ★ ЗАПОМИНАЕМ СТАНДАРТНЫЙ ФОН ★
const DEFAULT_BG = "url('test2.png')"; // Фон включенного телевизора

// ==========================================
// НАЖАТИЕ НА ЦЕНТРАЛЬНУЮ КНОПКУ "НАЧАТЬ"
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
    bg.classList.add("tv-on");

    if (codesData["start"]) {
        playDialogue(codesData["start"]);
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
// ДИАЛОГИ
// ==========================================
function playDialogue(dialogueArray) {
    clearInterval(typeInterval);
    clearTimeout(dialogueTimeout);
    voicePlayer.pause();
    
    currentDialogue = dialogueArray;
    currentIndex = 0;
    
    skipBtn.classList.remove("hidden");
    playNextMessage();
}

function playNextMessage() {
    if (currentIndex >= currentDialogue.length) {
        isTyping = false;
        storyText.classList.remove("typing");
        skipBtn.classList.add("hidden"); 
        return;
    }
    
    const msg = currentDialogue[currentIndex];
    
    if (storyTitle) {
        storyTitle.textContent = msg.title ? msg.title : "";
    }

    updateVoice(msg.sound);
    
    typeWriter(msg.text, msg.speed || 40, () => {
        const pause = msg.pause || 1500; 
        dialogueTimeout = setTimeout(() => {
            currentIndex++;
            playNextMessage();
        }, pause);
    });
}

// ==========================================
// ЭФФЕКТ ПЕЧАТИ
// ==========================================
function typeWriter(text, speed, onComplete) {
    clearInterval(typeInterval);
    
    storyText.textContent = "";
    storyText.style.color = "#fff";
    storyText.classList.add("typing");
    isTyping = true;
    
    let i = 0;
    
    typeInterval = setInterval(() => {
        if (i < text.length) {
            storyText.textContent += text.charAt(i);
            i++;
        } else {
            clearInterval(typeInterval);
            isTyping = false;
            storyText.classList.remove("typing");
            if (onComplete) onComplete();
        }
    }, speed);
}

// ==========================================
// КНОПКА ПРОПУСТИТЬ
// ==========================================
skipBtn.addEventListener("click", () => {
    clearInterval(typeInterval);
    clearTimeout(dialogueTimeout);
    voicePlayer.pause();
    
    storyText.textContent = "";
    storyTitle.textContent = "";
    storyText.classList.remove("typing");
    
    currentIndex = currentDialogue.length;
    skipBtn.classList.add("hidden");
    playNextMessage();
});

// ==========================================
// ОБНОВЛЕНИЕ ГОЛОСА
// ==========================================
function updateVoice(soundUrl) {
    currentSoundSrc = soundUrl || "";
    
    if (soundUrl) {
        voicePlayer.src = soundUrl;
        voicePlayer.currentTime = 0;
        voicePlayer.play().catch(e => console.log("Голос заблокирован:", e));
    }
}

// ==========================================
// ВВОД КОДОВ
// ==========================================
function submitCode() {
    const code = codeInput.value.trim().toLowerCase();
    if (!code) return;

    if (codesData[code]) {
        let dialogueData = codesData[code];
        
        if (Array.isArray(dialogueData)) {
            // Если массив — стандартный фон
            bg.style.backgroundImage = DEFAULT_BG;
            bg.classList.remove("tv-on");
            playDialogue(dialogueData);
        } else if (dialogueData.dialogue) {
            // Если объект с диалогом
            if (dialogueData.bg) {
                bg.style.backgroundImage = `url('${dialogueData.bg}')`;
            } else {
                bg.style.backgroundImage = DEFAULT_BG;
            }
            bg.classList.remove("tv-on"); // Убираем фон телевизора в любом случае
            playDialogue(dialogueData.dialogue);
        }
        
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