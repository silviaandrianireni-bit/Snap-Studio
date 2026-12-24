
const video = document.getElementById("video");
const placeholder = document.getElementById("placeholder");
const countdown = document.getElementById("countdown");
const cameraStatus = document.getElementById("cameraStatus");

const startCameraBtn = document.getElementById("startCamera");
const mirrorBtn = document.getElementById("mirrorBtn");
const captureBtn = document.getElementById("captureBtn");
const stopCameraBtn = document.getElementById("stopCamera");

const photoGallery = document.getElementById("photoGallery");
const emptyState = document.getElementById("emptyState");
const photoCount = document.getElementById("photoCount");

const downloadArea = document.getElementById("downloadArea");
const downloadStrip = document.getElementById("downloadStrip");
const retakeBtn = document.getElementById("retakeBtn");
const stripCanvas = document.getElementById("stripCanvas");
const stripSection = document.getElementById("stripSection");

let stream = null;
let photos = [];
let isMirrored = true;
let selectedFilter = "original";
let selectedFrame = "flower";

const MAX_PHOTOS = 4;

const filters = {
    original: {
        name: "Original",
        css: "none"
    },
    golden: {
        name: "Golden",
        css: "sepia(18%) saturate(125%) brightness(1.06)"
    },
    rosy: {
        name: "Rosy",
        css: "sepia(12%) saturate(125%) hue-rotate(320deg) brightness(1.05)"
    },
    vintage: {
        name: "Vintage",
        css: "sepia(30%) contrast(90%) saturate(85%)"
    },
    dreamy: {
        name: "Dreamy",
        css: "brightness(1.12) contrast(85%) saturate(90%)"
    },
    mono: {
        name: "Mono",
        css: "grayscale(100%)"
    },
    cool: {
        name: "Cool",
        css: "saturate(90%) hue-rotate(12deg) brightness(1.04)"
    }
};

const frames = {
    flower: {
        name: "Flower Garden",
        bg: "#fff0f3",
        border: "#d98ca5",
        accent: "#f2c1d0",
        pattern: "flower",
        decoration: "✿  ❀  ✿"
    },
    ribbon: {
        name: "Pink Ribbon",
        bg: "#ffe6ed",
        border: "#d68ca4",
        accent: "#f4bfd0",
        pattern: "ribbon",
        decoration: "୨୧  ♡  ୨୧"
    },
    cherry: {
        name: "Cherry Love",
        bg: "#fff0f0",
        border: "#c76e78",
        accent: "#f0b5bd",
        pattern: "cherry",
        decoration: "♡  🍒  ♡"
    },
    gingham: {
        name: "Gingham Picnic",
        bg: "#fff5e8",
        border: "#c99b78",
        accent: "#e8c9ad",
        pattern: "gingham",
        decoration: "▧  ▧  ▧"
    },
    star: {
        name: "Starry Night",
        bg: "#e9e5ff",
        border: "#8175bb",
        accent: "#c2b9f0",
        pattern: "star",
        decoration: "✦  ★  ✧"
    },
    scrapbook: {
        name: "Vintage Scrapbook",
        bg: "#f5eadb",
        border: "#a78a6c",
        accent: "#dfc8a9",
        pattern: "scrapbook",
        decoration: "✧  ❀  ♡"
    },

    mousie: {
        name: "Mousie Wonderland",
        bg: "#ffe6ed",
        border: "#9c526a",
        accent: "#e9a0b6",
        pattern: "mousie",
        decoration: "୨୧  🐭  ୨୧"
    },
    ice: {
        name: "Ice Princess",
        bg: "#e5f3ff",
        border: "#557aab",
        accent: "#a5d5f0",
        pattern: "ice",
        decoration: "❄  ✧  ❄"
    },
    mermaid: {
        name: "Mermaid Dreams",
        bg: "#e8e4fa",
        border: "#74649e",
        accent: "#b5a4dd",
        pattern: "mermaid",
        decoration: "🧜‍♀️  🐚  ✧"
    },
    honey: {
        name: "Honey Bear",
        bg: "#fff0c9",
        border: "#946a34",
        accent: "#e7bd67",
        pattern: "honey",
        decoration: "🐻  🍯  🐝"
    },
    princess: {
        name: "Princess Diary",
        bg: "#fce5f4",
        border: "#a45d91",
        accent: "#e7a8d1",
        pattern: "princess",
        decoration: "♕  ♡  ♕"
    },
    galaxy: {
        name: "Toy Galaxy",
        bg: "#e9e5ff",
        border: "#62578f",
        accent: "#aaa0e0",
        pattern: "galaxy",
        decoration: "🚀  ✦  ★"
    },
    forest: {
        name: "Forest Fairy",
        bg: "#e7f0df",
        border: "#627a53",
        accent: "#a9c58d",
        pattern: "forest",
        decoration: "🦌  ❀  🌿"
    },
    puppy: {
        name: "Puppy Party",
        bg: "#fff0e5",
        border: "#795c51",
        accent: "#c8a08d",
        pattern: "puppy",
        decoration: "🐾  ♡  🐾"
    }
};

// =====================================
// MEMBUAT PILIHAN FILTER
// =====================================

function createFilterPicker() {
    if (document.getElementById("filterPicker")) return;

    const section = document.createElement("section");
    section.id = "filterPicker";

    section.innerHTML = `
        <h3>Choose Your Filter ✨</h3>
        <p>Pilih filter favorit sebelum mengambil foto.</p>
        <div id="filterOptions"></div>
    `;

    video.parentElement.insertAdjacentElement("afterend", section);

    const options = document.getElementById("filterOptions");

    Object.entries(filters).forEach(([key, filter]) => {
        const button = document.createElement("button");

        button.textContent = filter.name;
        button.type = "button";
        button.dataset.filter = key;

        button.addEventListener("click", () => {
            selectedFilter = key;
            updateFilterButtons();
            applyLiveFilter();
        });

        options.appendChild(button);
    });

    updateFilterButtons();
}

function updateFilterButtons() {
    document.querySelectorAll("#filterOptions button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === selectedFilter
        );
    });
}

function applyLiveFilter() {
    video.style.filter = filters[selectedFilter].css;
}

// =====================================
// MEMBUAT PILIHAN FRAME
// =====================================

function createFramePicker() {
    if (document.getElementById("framePicker")) return;

    const section = document.createElement("section");
    section.id = "framePicker";

    section.innerHTML = `
        <h3>Choose Your Photostrip Frame ♡</h3>
        <p>Pilih desain photostrip yang kamu suka!</p>
        <div id="frameOptions"></div>
    `;

    stripSection.insertAdjacentElement("beforebegin", section);

    const options = document.getElementById("frameOptions");

    Object.entries(frames).forEach(([key, frame]) => {
        const button = document.createElement("button");

        button.type = "button";
        button.dataset.frame = key;

        button.innerHTML = `
            <div class="frame-preview"
                style="
                    background:${frame.bg};
                    border:3px solid ${frame.border};
                    color:${frame.border};
                ">
                <div>${frame.decoration}</div>
                <div class="mini-photos">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
            <span class="frame-name">${frame.name}</span>
        `;

        button.addEventListener("click", () => {
            selectedFrame = key;
            updateFrameButtons();

            if (photos.length === MAX_PHOTOS) {
                generatePhotostrip();
            }
        });

        options.appendChild(button);
    });

    updateFrameButtons();
}

function updateFrameButtons() {
    document.querySelectorAll("#frameOptions button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.frame === selectedFrame
        );
    });
}

// =====================================
// KAMERA
// =====================================

async function startCamera() {
    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("Browser tidak mendukung akses kamera. Gunakan HTTPS atau localhost.");
        }

        if (stream) {
            stopCamera();
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "user",
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        video.srcObject = stream;

        await video.play();

        video.style.display = "block";
        placeholder.style.display = "none";

        cameraStatus.textContent = "Camera is ready ♡";

        captureBtn.disabled = false;
        stopCameraBtn.disabled = false;

        updateMirror();
        applyLiveFilter();

    } catch (error) {
        console.error(error);

        cameraStatus.textContent = "Camera unavailable";

        alert(
            "Kamera gagal dibuka: " + error.message +
            "\n\nPastikan izin kamera sudah diberikan dan tutup aplikasi lain yang memakai kamera."
        );
    }
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }

    video.srcObject = null;
    video.style.display = "none";
    placeholder.style.display = "flex";

    cameraStatus.textContent = "Camera is off";

    captureBtn.disabled = true;
    stopCameraBtn.disabled = true;
}

function updateMirror() {
    video.style.transform = isMirrored ? "scaleX(-1)" : "scaleX(1)";

    mirrorBtn.textContent = isMirrored
        ? "Mirror: ON"
        : "Mirror: OFF";
}

// =====================================
// COUNTDOWN
// =====================================

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function runCountdown() {
    for (let number = 3; number >= 1; number--) {
        countdown.textContent = number;
        countdown.style.display = "flex";

        await wait(1000);
    }

    countdown.textContent = "♡";
    await wait(300);

    countdown.style.display = "none";
}

// =====================================
// MENGAMBIL FOTO
// =====================================

function capturePhoto() {
    if (!video.videoWidth || !video.videoHeight) {
        throw new Error("Kamera belum siap.");
    }

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.save();

    if (isMirrored) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
    }

    context.filter = filters[selectedFilter].css;

    context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    context.restore();

    return canvas.toDataURL("image/jpeg", 0.95);
}

async function takePhotos() {
    if (!stream) {
        alert("Nyalakan kamera terlebih dahulu!");
        return;
    }

    if (photos.length > 0) {
        const confirmReset = confirm(
            "Mulai sesi foto baru? Foto sebelumnya akan diganti."
        );

        if (!confirmReset) return;
    }

    photos = [];
    photoGallery.innerHTML = "";
    updatePhotoCount();

    captureBtn.disabled = true;
    startCameraBtn.disabled = true;

    try {
        for (let i = 0; i < MAX_PHOTOS; i++) {
            await runCountdown();

            const photo = capturePhoto();

            photos.push(photo);

            displayPhoto(photo);

            updatePhotoCount();

            if (i < MAX_PHOTOS - 1) {
                await wait(700);
            }
        }

        generatePhotostrip();

    } catch (error) {
        alert("Gagal mengambil foto: " + error.message);
    } finally {
        captureBtn.disabled = !stream;
        startCameraBtn.disabled = false;
    }
}

// =====================================
// GALERI FOTO
// =====================================

function displayPhoto(photo) {
    emptyState.style.display = "none";

    const card = document.createElement("div");
    card.className = "photo-card";

    const image = document.createElement("img");
    image.src = photo;
    image.alt = "Captured photo";

    const download = document.createElement("a");
    download.href = photo;
    download.download = `snap-studio-${photos.length}.jpg`;
    download.textContent = "Download ♡";
    download.className = "btn";

    card.appendChild(image);
    card.appendChild(download);

    photoGallery.appendChild(card);
}

function updatePhotoCount() {
    photoCount.textContent = `${photos.length}/${MAX_PHOTOS}`;
}

// =====================================
// GAMBAR FOTO TANPA MENGUBAH PROPORSI
// =====================================

function drawPhotoCover(context, image, x, y, width, height) {
    const imageRatio = image.width / image.height;
    const boxRatio = width / height;

    let sourceX = 0;
    let sourceY = 0;
    let sourceWidth = image.width;
    let sourceHeight = image.height;

    if (imageRatio > boxRatio) {
        sourceWidth = image.height * boxRatio;
        sourceX = (image.width - sourceWidth) / 2;
    } else {
        sourceHeight = image.width / boxRatio;
        sourceY = (image.height - sourceHeight) / 2;
    }

    context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        x,
        y,
        width,
        height
    );
}

// =====================================
// POLA FRAME
// =====================================

function drawPattern(context, frame, width, height) {
    const patterns = {
        flower: ["✿", "❀", "✾"],
        ribbon: ["୨୧", "♡", "🎀"],
        cherry: ["♡", "🍒", "♥"],
        star: ["✦", "★", "✧"],
        scrapbook: ["✧", "❀", "♡"],
        mousie: ["🐭", "♡", "୨୧"],
        ice: ["❄", "✧", "❅"],
        mermaid: ["🐚", "🫧", "✦"],
        honey: ["🐻", "🍯", "🐝"],
        princess: ["♕", "♡", "✧"],
        galaxy: ["🚀", "★", "🪐"],
        forest: ["🦌", "🌿", "❀"],
        puppy: ["🐾", "♡", "🐶"]
    };

    if (frame.pattern === "gingham") {
        const size = 30;

        for (let x = 0; x < width; x += size) {
            for (let y = 0; y < height; y += size) {
                if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) {
                    context.fillStyle = frame.accent;
                    context.fillRect(x, y, size, size);
                }
            }
        }

        return;
    }

    const symbols = patterns[frame.pattern] || ["♡", "✧", "❀"];

    context.save();
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "23px serif";

    for (let y = 28; y < height; y += 75) {
        const symbol = symbols[Math.floor(y / 75) % symbols.length];

        context.fillText(symbol, 22, y);
        context.fillText(symbol, width - 22, y);
    }

    for (let x = 60; x < width - 30; x += 90) {
        context.fillText(symbols[Math.floor(x / 90) % symbols.length], x, 22);
        context.fillText(symbols[Math.floor(x / 90) % symbols.length], x, height - 22);
    }

    context.restore();
}

// =====================================
// MEMBUAT PHOTOSTRIP
// =====================================

async function generatePhotostrip() {
    if (photos.length !== MAX_PHOTOS) return;

    const frame = frames[selectedFrame];

    const canvas = stripCanvas;
    const context = canvas.getContext("2d");

    const width = 500;
    const photoWidth = 400;
    const photoHeight = 260;
    const gap = 22;
    const topSpace = 95;
    const bottomSpace = 100;
    const sideSpace = 50;

    canvas.width = width;

    canvas.height =
        topSpace +
        (photoHeight * 4) +
        (gap * 3) +
        bottomSpace;

    context.fillStyle = frame.bg;
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Border luar
    context.strokeStyle = frame.border;
    context.lineWidth = 12;
    context.strokeRect(6, 6, width - 12, canvas.height - 12);

    // Pola dekorasi
    drawPattern(context, frame, width, canvas.height);

    // Area foto
    const imageX = sideSpace;
    const imageY = topSpace;
    const imageW = photoWidth;
    const imageH = photoHeight;

    for (let i = 0; i < photos.length; i++) {
        const image = new Image();

        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
            image.src = photos[i];
        });

        const y = imageY + i * (imageHeightWithGap());

        context.fillStyle = "#ffffff";
        context.fillRect(
            imageX - 5,
            y - 5,
            imageW + 10,
            imageH + 10
        );

        drawPhotoCover(
            context,
            image,
            imageX,
            y,
            imageW,
            imageH
        );
    }

    // Judul atas
    context.fillStyle = frame.border;
    context.textAlign = "center";
    context.font = "bold 29px Georgia";
    context.fillText(
        "Snap Studio",
        width / 2,
        52
    );

    // Dekorasi bawah
    context.font = "23px serif";
    context.fillText(
        frame.decoration,
        width / 2,
        canvas.height - 45
    );

    context.font = "13px Arial";
    context.fillStyle = frame.border;
    context.fillText(
        "A little moment to remember ♡",
        width / 2,
        canvas.height - 20
    );

    downloadArea.style.display = "block";
    stripSection.style.display = "block";

    downloadStrip.onclick = () => {
        const link = document.createElement("a");
        link.download = "snap-studio-photostrip.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    };

    stripSection.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function imageHeightWithGap() {
    return 260 + 22;
}

// =====================================
// RETAKE
// =====================================

function retakePhotos() {
    photos = [];

    photoGallery.innerHTML = "";
    emptyState.style.display = "block";

    updatePhotoCount();

    downloadArea.style.display = "none";

    stripCanvas.getContext("2d").clearRect(
        0,
        0,
        stripCanvas.width,
        stripCanvas.height
    );

    captureBtn.disabled = !stream;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// =====================================
// EVENT LISTENERS
// =====================================

startCameraBtn.addEventListener("click", startCamera);

stopCameraBtn.addEventListener("click", stopCamera);

mirrorBtn.addEventListener("click", () => {
    isMirrored = !isMirrored;
    updateMirror();
});

captureBtn.addEventListener("click", takePhotos);

retakeBtn.addEventListener("click", retakePhotos);

// =====================================
// INISIALISASI
// =====================================

createFilterPicker();
createFramePicker();

updatePhotoCount();

captureBtn.disabled = true;
stopCameraBtn.disabled = true;

video.style.display = "none";
countdown.style.display = "none";

console.log("Snap Studio is ready! ♡");


