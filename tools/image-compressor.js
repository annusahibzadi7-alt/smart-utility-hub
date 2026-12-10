
const imageInput = document.getElementById("imageInput");
const photoList = document.getElementById("photoList");
const layoutSelect = document.getElementById("layout");
const frameSelect = document.getElementById("frame");
const backgroundInput = document.getElementById("background");
const spacingInput = document.getElementById("spacing");
const borderColorInput = document.getElementById("borderColor");
const borderSizeInput = document.getElementById("borderSize");
const formatSelect = document.getElementById("format");
const mergeBtn = document.getElementById("mergeBtn");
const resultSection = document.getElementById("resultSection");
const resultCanvas = document.getElementById("resultCanvas");
const downloadBtn = document.getElementById("downloadBtn");
const message = document.getElementById("message");

let photos = [];

imageInput.addEventListener("change", function () {
  const files = Array.from(this.files);

  files.forEach(file => {
    if (!file.type.startsWith("image/")) return;

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = function () {
      photos.push({
        file,
        url,
        img
      });

      renderPhotoList();
      message.textContent = "";
      resultSection.hidden = true;
    };

    img.onerror = function () {
      URL.revokeObjectURL(url);
      message.textContent = "One image could not be loaded.";
    };

    img.src = url;
  });

  this.value = "";
});

function renderPhotoList() {
  photoList.innerHTML = "";

  photos.forEach((photo, index) => {
    const item = document.createElement("div");
    item.className = "photo-item";

    const img = document.createElement("img");
    img.src = photo.url;
    img.alt = "Uploaded photo " + (index + 1);

    const title = document.createElement("p");
    title.textContent = "Photo " + (index + 1);

    const upBtn = document.createElement("button");
    upBtn.textContent = "↑";
    upBtn.title = "Move photo up";
    upBtn.disabled = index === 0;

    upBtn.addEventListener("click", () => movePhoto(index, -1));

    const downBtn = document.createElement("button");
    downBtn.textContent = "↓";
    downBtn.title = "Move photo down";
    downBtn.disabled = index === photos.length - 1;

    downBtn.addEventListener("click", () => movePhoto(index, 1));

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removePhoto(index));

    item.append(img, title, upBtn, downBtn, removeBtn);
    photoList.appendChild(item);
  });
}

function movePhoto(index, direction) {
  const newIndex = index + direction;

  if (newIndex < 0 || newIndex >= photos.length) return;

  [photos[index], photos[newIndex]] =
    [photos[newIndex], photos[index]];

  renderPhotoList();
  resultSection.hidden = true;
}

function removePhoto(index) {
  URL.revokeObjectURL(photos[index].url);
  photos.splice(index, 1);

  renderPhotoList();
  resultSection.hidden = true;
  message.textContent = "";
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(
    x + width, y + height, x + width - r, y + height
  );
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCover(ctx, img, x, y, width, height) {
  const scale = Math.max(
    width / img.naturalWidth,
    height / img.naturalHeight
  );

  const sourceWidth = width / scale;
  const sourceHeight = height / scale;

  const sourceX = (img.naturalWidth - sourceWidth) / 2;
  const sourceY = (img.naturalHeight - sourceHeight) / 2;

  ctx.drawImage(
    img,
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

function drawPhoto(ctx, photo, x, y, width, height) {
  const frame = frameSelect.value;
  const border = Number(borderSizeInput.value);
  const color = borderColorInput.value;

  const padding = frame === "none" ? 0 : 12;

  const photoX = x + padding;
  const photoY = y + padding;
  const photoWidth = width - padding * 2;
  const photoHeight = height - padding * 2;

  if (frame === "shadow") {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.3)";
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, width, height);
    ctx.restore();
  }

  if (frame !== "none") {
    ctx.fillStyle = frame === "simple" ? color : "#ffffff";
    ctx.fillRect(x, y, width, height);
  }

  ctx.save();

  if (frame === "rounded") {
    roundedRect(
      ctx,
      photoX,
      photoY,
      photoWidth,
      photoHeight,
      22
    );
    ctx.clip();
  }

  drawCover(
    ctx,
    photo.img,
    photoX,
    photoY,
    photoWidth,
    photoHeight
  );

  ctx.restore();

  if (border > 0) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = border;

    if (frame === "rounded") {
      roundedRect(
        ctx,
        photoX + border / 2,
        photoY + border / 2,
        photoWidth - border,
        photoHeight - border,
        22
      );
    } else {
      ctx.strokeRect(
        photoX + border / 2,
        photoY + border / 2,
        photoWidth - border,
        photoHeight - border
      );
    }

    ctx.stroke();
    ctx.restore();
  }
}

mergeBtn.addEventListener("click", function () {
  if (photos.length < 2) {
    message.textContent = "Please upload at least 2 photos.";
    return;
  }

  const layout = layoutSelect.value;
  const gap = Number(spacingInput.value);
  const frame = frameSelect.value;
  const padding = frame === "none" ? 0 : 12;

  const tileWidth = 500;
  const tileHeight = 400;
  let columns = 1;
  let rows = 1;

  if (layout === "horizontal") {
    columns = photos.length;
    rows = 1;
  } else if (layout === "vertical") {
    columns = 1;
    rows = photos.length;
  } else {
    columns = Math.ceil(Math.sqrt(photos.length));
    rows = Math.ceil(photos.length / columns);
  }

  const canvasWidth =
    columns * tileWidth + (columns + 1) * gap;

  const canvasHeight =
    rows * tileHeight + (rows + 1) * gap;

  if (canvasWidth > 8000 || canvasHeight > 8000) {
    message.textContent = "Too many photos for one collage.";
    return;
  }

  resultCanvas.width = canvasWidth;
  resultCanvas.height = canvasHeight;

  const ctx = resultCanvas.getContext("2d");

  ctx.fillStyle = backgroundInput.value;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  photos.forEach((photo, index) => {
    const row = Math.floor(index / columns);
    const column = index % columns;

    const x = gap + column * (tileWidth + gap);
    const y = gap + row * (tileHeight + gap);

    drawPhoto(ctx, photo, x, y, tileWidth, tileHeight);
  });

  resultSection.hidden = false;
  message.textContent = "Your photo collage is ready!";
  resultSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

downloadBtn.addEventListener("click", function () {
  if (!resultCanvas.width || !resultCanvas.height) return;

  const format = formatSelect.value;
  const extension = format === "image/jpeg" ? "jpg" : "png";

  const link = document.createElement("a");
  link.download = "toolhub-photo-collage." + extension;
  link.href = resultCanvas.toDataURL(format, 0.92);
  link.click();
});

// Changing settings means the next collage will use the new settings.
[
  layoutSelect,
  frameSelect,
  backgroundInput,
  spacingInput,
  borderColorInput,
  borderSizeInput,
  formatSelect
].forEach(control => {
  control.addEventListener("change", () => {
    resultSection.hidden = true;
  });
});
