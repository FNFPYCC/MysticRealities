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

// Переменные диалога
let currentDialogue = [];   
let currentIndex = 0;       
let typeInterval = null;    
let isTyping = false;       
let dialogueTimeout = null; 
let currentData = null; // ★ Храним текущий объект (чтобы знать, есть ли у него next)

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
    bg.classList.add("tv-on");

    if (codesData["start"]) {
        startDialogue(codesData["start"]); // ★ Используем новую функцию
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
// ★ НОВАЯ ФУНКЦИЯ ЗАПУСКА ДИАЛОГА (ПОНИМАЕТ bg И next) ★
// ==========================================
function startDialogue(data) {
    if (!data || !data.dialogue) return;
    
    currentData = data; // Запоминаем объект
    currentDialogue = data.dialogue;
    currentIndex = 0;
    
    // Меняем фон, если он есть
    if (data.bg) {
        bg.style.backgroundImage = `url('${data.bg}')`;
        bg.classList.remove("tv-on"); // Убираем фон телевизора
    }

    clearInterval(typeInterval);
    clearTimeout(dialogueTimeout);
    voicePlayer.pause();
    
    skipBtn.classList.remove("hidden");
    playNextMessage();
}

// ==========================================
// ПРОИГРЫВАНИЕ РЕПЛИК
// ==========================================
function playNextMessage() {
    if (currentIndex >= currentDialogue.length) {
        // Диалог закончился
        isTyping = false;
        storyText.classList.remove("typing");
        skipBtn.classList.add("hidden"); 
        
        // ★ ПРОВЕРКА НА ПЕРЕХОД (next) ★
        if (currentData && currentData.next && codesData[currentData.next]) {
            let nextData = codesData[currentData.next];
            // Запускаем следующий блок
            setTimeout(() => {
                startDialogue(nextData);
            }, 500); // Небольшая пауза перед новым блоком
        }
        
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
    
    // Завершаем текущий диалог
    currentIndex = currentDialogue.length;
    skipBtn.classList.add("hidden");
    
    // Возвращаем фон на дефолтный, если ничего не задано
    bg.style.backgroundImage = `url('${DEFAULT_BG}')`;
    
    playNextMessage();
});

// ==========================================
// ОБНОВЛЕНИЕ ГОЛОСА
// ==========================================
function updateVoice(soundUrl) {
    currentSoundSrc = soundUrl || "";
    
    if (!soundUrl || soundUrl === "") return; // Если звука нет — выходим
    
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
        
        // Если это массив (старый формат) — оборачиваем в объект
        if (Array.isArray(data)) {
            data = { dialogue: data };
        }
        
        // Запускаем через новую функцию, она сама разберется с bg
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