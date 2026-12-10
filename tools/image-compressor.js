
const imageInput = document.getElementById("imageInput");
const photoList = document.getElementById("photoList");
const emptyState = document.getElementById("emptyState");
const layoutSelect = document.getElementById("layout");
const frameSelect = document.getElementById("frame");
const backgroundInput = document.getElementById("background");
const backgroundPreset = document.getElementById("backgroundPreset");
const spacingInput = document.getElementById("spacing");
const borderColorInput = document.getElementById("borderColor");
const borderSizeInput = document.getElementById("borderSize");
const formatSelect = document.getElementById("format");
const mergeBtn = document.getElementById("mergeBtn");
const downloadBtn = document.getElementById("downloadBtn");
const resultSection = document.getElementById("resultSection");
const finalCanvas = document.getElementById("finalCanvas");
const message = document.getElementById("message");

const tabs = document.querySelectorAll(".tool-tab");

let photos = [];
let addedStickers = [];
let addedTexts = [];
let currentBackground = "#ffffff";
let hasCreatedDesign = false;

const presetColors = {
  plain: "#ffffff",
  pink: "#ffe4ec",
  lavender: "#eee8ff",
  cream: "#fff1d6",
  sky: "#e2f3ff"
};

/* TOOL TABS */

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(item => item.classList.remove("active"));
    tab.classList.add("active");

    const selectedPanel = tab.dataset.panel;

    document.querySelectorAll(".settings-group[id$='Panel']").forEach(panel => {
      panel.hidden = panel.id !== selectedPanel + "Panel";
    });
  });
});

/* UPLOAD PHOTOS */

imageInput.addEventListener("change", event => {
  const files = Array.from(event.target.files);

  files.forEach(file => {
    if (!file.type.startsWith("image/")) return;

    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      photos.push({
        image,
        url,
        name: file.name
      });

      renderPhotoList();
      updateMessage("Photo added successfully!");
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      updateMessage("One photo could not be loaded.");
    };

    image.src = url;
  });

  imageInput.value = "";
});

function renderPhotoList() {
  photoList.innerHTML = "";

  emptyState.hidden = photos.length > 0;

  photos.forEach((photo, index) => {
    const item = document.createElement("div");
    item.className = "photo-item";

    const img = document.createElement("img");
    img.src = photo.url;
    img.alt = photo.name;

    const name = document.createElement("p");
    name.textContent = photo.name;
    name.style.fontSize = "11px";
    name.style.marginTop = "6px";
    name.style.overflowWrap = "anywhere";

    const upButton = document.createElement("button");
    upButton.textContent = "↑";
    upButton.title = "Move photo up";
    upButton.disabled = index === 0;

    upButton.addEventListener("click", () => {
      if (index === 0) return;

      [photos[index - 1], photos[index]] =
        [photos[index], photos[index - 1]];

      renderPhotoList();
      refreshDesign();
    });

    const downButton = document.createElement("button");
    downButton.textContent = "↓";
    downButton.title = "Move photo down";
    downButton.disabled = index === photos.length - 1;

    downButton.addEventListener("click", () => {
      if (index === photos.length - 1) return;

      [photos[index + 1], photos[index]] =
        [photos[index], photos[index + 1]];

      renderPhotoList();
      refreshDesign();
    });

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.title = "Remove photo";

    removeButton.addEventListener("click", () => {
      URL.revokeObjectURL(photo.url);
      photos.splice(index, 1);
      renderPhotoList();
      refreshDesign();
    });

    item.append(img, name, upButton, downButton, removeButton);
    photoList.appendChild(item);
  });
}

/* BACKGROUND */

backgroundInput.addEventListener("input", () => {
  currentBackground = backgroundInput.value;
  backgroundPreset.value = "plain";
  refreshDesign();
});

backgroundPreset.addEventListener("change", () => {
  currentBackground = presetColors[backgroundPreset.value];
  backgroundInput.value = currentBackground;
  refreshDesign();
});

/* ADD STICKER */

document.getElementById("addStickerBtn").addEventListener("click", () => {
  const sticker = document.getElementById("sticker").value;

  if (sticker === "none") {
    updateMessage("Please choose a sticker first.");
    return;
  }

  const stickerSymbols = {
    heart: "❤️",
    star: "⭐",
    flower: "🌸",
    sparkle: "✨"
  };

  addedStickers.push(stickerSymbols[sticker]);
  updateMessage("Sticker added to your design!");
  refreshDesign();
});

/* ADD TEXT */

document.getElementById("addTextBtn").addEventListener("click", () => {
  const textInput = document.getElementById("customText");
  const text = textInput.value.trim();

  if (!text) {
    updateMessage("Please write some text first.");
    return;
  }

  addedTexts.push({
    text,
    color: document.getElementById("textColor").value,
    font: document.getElementById("fontStyle").value
  });

  textInput.value = "";
  updateMessage("Text added to your design!");
  refreshDesign();
});

/* CREATE COLLAGE */

mergeBtn.addEventListener("click", () => {
  if (photos.length === 0) {
    updateMessage("Please upload at least one photo first.");
    return;
  }

  createCollage();
});

function createCollage() {
  const canvas = finalCanvas;
  const ctx = canvas.getContext("2d");

  const layout = layoutSelect.value;
  const gap = Number(spacingInput.value);
  const frame = frameSelect.value;
  const borderSize = Number(borderSizeInput.value);
  const borderColor = borderColorInput.value;

  const maxWidth = 1600;
  const maxHeight = 1600;

  let columns = 1;
  let rows = photos.length;

  if (layout === "horizontal") {
    columns = photos.length;
    rows = 1;
  } else if (layout === "grid") {
    columns = Math.ceil(Math.sqrt(photos.length));
    rows = Math.ceil(photos.length / columns);
  }

  const cellWidth = 500;
  const cellHeight = 400;

  const outerPadding = 35;

  canvas.width =
    columns * cellWidth +
    (columns + 1) * gap +
    outerPadding * 2;

  canvas.height =
    rows * cellHeight +
    (rows + 1) * gap +
    outerPadding * 2;

  const scale = Math.min(
    1,
    maxWidth / canvas.width,
    maxHeight / canvas.height
  );

  if (scale < 1) {
    canvas.width = Math.round(canvas.width * scale);
    canvas.height = Math.round(canvas.height * scale);
  }

  ctx.fillStyle = currentBackground;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const actualCellWidth = cellWidth * scale;
  const actualCellHeight = cellHeight * scale;
  const actualGap = gap * scale;
  const actualPadding = outerPadding * scale;

  photos.forEach((photo, index) => {
    const col = layout === "vertical"
      ? 0
      : layout === "horizontal"
        ? index
        : index % columns;

    const row = layout === "vertical"
      ? index
      : layout === "horizontal"
        ? 0
        : Math.floor(index / columns);

    const x = actualPadding + col * (actualCellWidth + actualGap);
    const y = actualPadding + row * (actualCellHeight + actualGap);

    drawPhoto(
      ctx,
      photo.image,
      x,
      y,
      actualCellWidth,
      actualCellHeight,
      frame,
      borderSize * scale,
      borderColor
    );
  });

  drawDecorations(ctx, canvas.width, canvas.height);

  resultSection.hidden = false;
  hasCreatedDesign = true;
  updateMessage("Your photo collage is ready!");
}

/* DRAW INDIVIDUAL PHOTOS */

function drawPhoto(ctx, image, x, y, width, height, frame, borderSize, borderColor) {
  ctx.save();

  if (frame === "shadow") {
    ctx.shadowColor = "rgba(0,0,0,0.25)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 7;
  }

  if (frame === "polaroid") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 8, y - 8, width + 16, height + 35);

    ctx.shadowColor = "transparent";
    drawImageCover(ctx, image, x, y, width, height);
  } else {
    ctx.fillStyle = borderColor;
    ctx.fillRect(
      x - borderSize,
      y - borderSize,
      width + borderSize * 2,
      height + borderSize * 2
    );

    if (frame === "rounded") {
      roundedImage(ctx, image, x, y, width, height, 18);
    } else {
      drawImageCover(ctx, image, x, y, width, height);
    }
  }

  ctx.restore();
}

/* IMAGE COVER */

function drawImageCover(ctx, image, x, y, width, height) {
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

  ctx.drawImage(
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

/* ROUNDED PHOTO */

function roundedImage(ctx, image, x, y, width, height, radius) {
  ctx.save();

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.clip();

  drawImageCover(ctx, image, x, y, width, height);

  ctx.restore();
}

/* DRAW TEXT AND STICKERS */

function drawDecorations(ctx, width, height) {
  const centerX = width / 2;

  addedStickers.forEach((sticker, index) => {
    ctx.font = "45px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
      sticker,
      centerX,
      65 + index * 55
    );
  });

  addedTexts.forEach((item, index) => {
    ctx.save();

    ctx.fillStyle = item.color;
    ctx.font = `bold 38px "${item.font}"`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowColor = "rgba(255,255,255,0.7)";
    ctx.shadowBlur = 4;

    ctx.fillText(
      item.text,
      centerX,
      height - 55 - index * 48,
      width - 50
    );

    ctx.restore();
  });
}

/* DOWNLOAD */

downloadBtn.addEventListener("click", () => {
  if (!hasCreatedDesign) return;

  const format = formatSelect.value;
  const extension = format === "image/jpeg" ? "jpg" : "png";

  const link = document.createElement("a");
  link.download = `toolhub-photo-collage.${extension}`;
  link.href = finalCanvas.toDataURL(format, 0.95);
  link.click();

  updateMessage("Your design has been downloaded!");
});

/* REFRESH AFTER SETTINGS CHANGE */

function refreshDesign() {
  if (hasCreatedDesign && photos.length > 0) {
    createCollage();
  }

  if (photos.length === 0) {
    resultSection.hidden = true;
    hasCreatedDesign = false;
  }
}

[
  layoutSelect,
  frameSelect,
  spacingInput,
  borderColorInput,
  borderSizeInput
].forEach(control => {
  control.addEventListener("input", refreshDesign);
  control.addEventListener("change", refreshDesign);
});

/* MESSAGE */

function updateMessage(text) {
  message.textContent = text;
}
