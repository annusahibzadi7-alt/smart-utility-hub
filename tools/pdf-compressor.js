
const fileInput = document.getElementById("fileInput");
const chooseFile = document.getElementById("chooseFile");
const dropZone = document.getElementById("dropZone");
const fileCount = document.getElementById("fileCount");
const imageList = document.getElementById("imageList");
const makePdfBtn = document.getElementById("makePdfBtn");
const downloadBtn = document.getElementById("downloadBtn");
const pageSize = document.getElementById("pageSize");
const orientation = document.getElementById("orientation");
const progress = document.getElementById("progress");
const statusText = document.getElementById("status");

let selectedImages = [];
let pdfUrl = null;

chooseFile.addEventListener("click", () => {
    fileInput.click();
});

fileInput.addEventListener("change", (event) => {
    addImages(event.target.files);
    fileInput.value = "";
});

function addImages(files) {
    const validFiles = Array.from(files).filter(file =>
        ["image/jpeg", "image/png"].includes(file.type)
    );

    if (validFiles.length !== files.length) {
        statusText.textContent = "Only JPG and PNG images are supported.";
    }

    validFiles.forEach(file => {
        selectedImages.push(file);
    });

    renderImages();
}

dropZone.addEventListener("dragover", event => {
    event.preventDefault();
    dropZone.style.background = "#e8efff";
});

dropZone.addEventListener("dragleave", () => {
    dropZone.style.background = "#f8faff";
});

dropZone.addEventListener("drop", event => {
    event.preventDefault();
    dropZone.style.background = "#f8faff";
    addImages(event.dataTransfer.files);
});

function renderImages() {
    imageList.innerHTML = "";
    fileCount.textContent = selectedImages.length;

    selectedImages.forEach((file, index) => {
        const item = document.createElement("div");
        item.className = "image-item";

        const img = document.createElement("img");
        const previewUrl = URL.createObjectURL(file);
        img.src = previewUrl;
        img.onload = () => URL.revokeObjectURL(previewUrl);
        img.alt = file.name;

        const name = document.createElement("p");
        name.textContent = file.name;

        const upButton = document.createElement("button");
        upButton.type = "button";
        upButton.textContent = "↑";
        upButton.disabled = index === 0;
        upButton.onclick = () => moveImage(index, -1);

        const downButton = document.createElement("button");
        downButton.type = "button";
        downButton.textContent = "↓";
        downButton.disabled = index === selectedImages.length - 1;
        downButton.onclick = () => moveImage(index, 1);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.onclick = () => {
            selectedImages.splice(index, 1);
            renderImages();
        };

        item.append(img, name, upButton, downButton, removeButton);
        imageList.appendChild(item);
    });
}

function moveImage(index, direction) {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= selectedImages.length) return;

    [selectedImages[index], selectedImages[newIndex]] =
        [selectedImages[newIndex], selectedImages[index]];

    renderImages();
}

function getPageDimensions() {
    const size = pageSize.value;
    const isLandscape = orientation.value === "landscape";

    if (size === "original") return null;

    let width = size === "a4" ? 595.28 : 612;
    let height = size === "a4" ? 841.89 : 792;

    return isLandscape
        ? [height, width]
        : [width, height];
}

makePdfBtn.addEventListener("click", async () => {
    if (selectedImages.length === 0) {
        statusText.textContent = "Please select at least one image.";
        return;
    }

    if (!window.PDFLib) {
        statusText.textContent = "PDF library failed to load. Refresh and try again.";
        return;
    }

    makePdfBtn.disabled = true;
    downloadBtn.style.display = "none";
    progress.style.width = "0%";
    statusText.textContent = "Creating your PDF...";

    try {
        const { PDFDocument } = PDFLib;
        const pdfDoc = await PDFDocument.create();

        for (let i = 0; i < selectedImages.length; i++) {
            const file = selectedImages[i];
            const bytes = await file.arrayBuffer();

            const image = file.type === "image/png"
                ? await pdfDoc.embedPng(bytes)
                : await pdfDoc.embedJpg(bytes);

            let dimensions = getPageDimensions();

            if (!dimensions) {
                dimensions = [image.width, image.height];
            }

            const page = pdfDoc.addPage(dimensions);
            const [pageWidth, pageHeight] = dimensions;

            const scale = Math.min(
                pageWidth / image.width,
                pageHeight / image.height
            );

            const width = image.width * scale;
            const height = image.height * scale;

            page.drawImage(image, {
                x: (pageWidth - width) / 2,
                y: (pageHeight - height) / 2,
                width,
                height
            });

            progress.style.width =
                `${Math.round(((i + 1) / selectedImages.length) * 100)}%`;
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], {
            type: "application/pdf"
        });

        if (pdfUrl) URL.revokeObjectURL(pdfUrl);

        pdfUrl = URL.createObjectURL(blob);
        downloadBtn.href = pdfUrl;
        downloadBtn.style.display = "inline-block";

        statusText.textContent = "PDF created successfully! Download it below.";

    } catch (error) {
        console.error(error);
        statusText.textContent = "Something went wrong. Please try another image.";
    } finally {
        makePdfBtn.disabled = false;
    }
});

window.addEventListener("beforeunload", () => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
});
