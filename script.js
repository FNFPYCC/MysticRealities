
const playButton = document.getElementById("playButton");
const Button1 = document.getElementById("Button1");

if (playButton) {
    playButton.addEventListener("click", () => {
        window.location.href = "games/mysticguessr/index.html";
    });
}

if (Button1) {
    Button1.addEventListener("click", () => {
        window.location.href = "voidman/secret/index.html";
    });
}
