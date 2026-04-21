const fileInput = document.querySelector("#image-input");
const canvas = document.querySelector("#image-canvas");
const ctx = canvas.getContext("2d");
const placeholder = document.querySelector("#placeholder");
const filtersContainer = document.querySelector("#filters-container");
const presetsContainer = document.querySelector("#presets-container");
const resetBtn = document.querySelector("#reset-btn");
const downloadBtn = document.querySelector("#download-btn");

let img = new Image();

const defaultFilters = {
    brightness: { value: 100, max: 200, min: 0, unit: "%" },
    contrast: { value: 100, max: 200, min: 0, unit: "%" },
    saturate: { value: 100, max: 200, min: 0, unit: "%" },
    grayscale: { value: 0, max: 100, min: 0, unit: "%" },
    sepia: { value: 0, max: 100, min: 0, unit: "%" },
    "hue-rotate": { value: 0, max: 360, min: 0, unit: "deg" },
    blur: { value: 0, max: 20, min: 0, unit: "px" },
    opacity: { value: 100, max: 100, min: 0, unit: "%" },
    invert: { value: 0, max: 100, min: 0, unit: "%" }
};

let filters = JSON.parse(JSON.stringify(defaultFilters));


const presets = {
    vintage: { brightness: 120, sepia: 50, contrast: 85, saturate: 120 },
    noir: { grayscale: 100, contrast: 120, brightness: 90 },
    warmsunset: { sepia: 30, contrast: 105, brightness: 110, saturate: 130 },
    cool: { "hue-rotate": 180, contrast: 100 },
    drama: { contrast: 130, brightness: 90, saturate: 110, blur: 0.5 },
    faded: { contrast: 85, brightness: 105, saturate: 80, blur: 0.3 },
    softGlow: { contrast: 95, brightness: 110, saturate: 105, blur: 1.2 },
    retroPop: { contrast: 120, brightness: 105, saturate: 130, blur: 0.6 },
    oldSchool: { contrast: 90, brightness: 100, saturate: 75, blur: 0.8 }
};


function createFilterElement(key, filter) {
    const div = document.createElement("div");
    div.classList.add("filter-wrapper");

    const infoDiv = document.createElement("div");
    infoDiv.classList.add("filter-info");

    const label = document.createElement("label");
    label.innerText = key;

    const span = document.createElement("span");
    span.id = `val-${key}`;
    span.innerText = `${filter.value}${filter.unit}`;

    infoDiv.append(label, span);

    const input = document.createElement("input");
    input.type = "range";
    input.min = filter.min;
    input.max = filter.max;
    input.value = filter.value;
    input.id = `inp-${key}`;

    input.addEventListener("input", (e) => {
        filters[key].value = e.target.value;
        span.innerText = `${e.target.value}${filter.unit}`;
        applyFilters();
    });

    div.append(infoDiv, input);
    filtersContainer.appendChild(div);
}


Object.keys(filters).forEach(key => {
    createFilterElement(key, filters[key]);
});


Object.keys(presets).forEach(key => {
    const btn = document.createElement("button");
    btn.innerText = key;
    btn.classList.add("preset-btn");

    btn.addEventListener("click", () => {
        filters = JSON.parse(JSON.stringify(defaultFilters));

        Object.entries(presets[key]).forEach(([filterKey, value]) => {
            if (filters[filterKey]) {
                filters[filterKey].value = value;
            }
        });

        updateUI();
        applyFilters();
    });

    presetsContainer.appendChild(btn);
});


function updateUI() {
    Object.keys(filters).forEach(key => {
        document.getElementById(`inp-${key}`).value = filters[key].value;
        document.getElementById(`val-${key}`).innerText =
            `${filters[key].value}${filters[key].unit}`;
    });
}


fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (file) img.src = URL.createObjectURL(file);
});

img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.style.display = "block";
    placeholder.style.display = "none";
    applyFilters();
};

function applyFilters() {
    const filterString = Object.keys(filters)
        .filter(key => key !== "opacity")
        .map(key => `${key}(${filters[key].value}${filters[key].unit})`)
        .join(" ");

    ctx.clearRect(0, 0, canvas.width, canvas.height); // 
    ctx.filter = filterString;
    ctx.globalAlpha = filters.opacity.value / 100;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}


downloadBtn.addEventListener("click", () => {
    if (!img.src) return;
    const link = document.createElement("a");
    link.download = "image.png";
    link.href = canvas.toDataURL();
    link.click();
});


resetBtn.addEventListener("click", () => {
    filters = JSON.parse(JSON.stringify(defaultFilters));
    updateUI();
    applyFilters();
});