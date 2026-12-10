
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
const canvas = document.getElementById("finalCanvas");
const ctx = canvas.getContext("2d");
const message = document.getElementById("message");

let photos = [];
let objects = [];
let selectedObject = null;
let hasCreatedDesign = false;
let currentBackground = "#ffffff";

const presetColors = {
  plain: "#ffffff",
  pink: "#ffe4ec",
  lavender: "#eee8ff",
  cream: "#fff1d6",
  sky: "#e2f3ff"
};

/* EDITOR CONTROLS */

const editorBar = document.createElement("div");
editorBar.style.cssText =
  "display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;";

const selectionInfo = document.createElement("span");
selectionInfo.textContent = "Select text or sticker on your canvas to edit it.";
selectionInfo.style.cssText =
  "font-size:12px;color:#777;flex:1;";

const deleteObjectBtn = document.createElement("button");
deleteObjectBtn.textContent = "Delete Selected";
deleteObjectBtn.style.cssText =
  "padding:10px 15px;border:0;border-radius:8px;background:#ffe7e7;color:#c62828;font-weight:700;cursor:pointer;";
deleteObjectBtn.disabled = true;

editorBar.append(selectionInfo, deleteObjectBtn);
resultSection.appendChild(editorBar);

canvas.style.cursor = "default";
canvas.style.touchAction = "none";

/* TOOL TABS */

document.querySelectorAll(".tool-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tool-tab").forEach(item =>
      item.classList.remove("active")
    );

    tab.classList.add("active");

    document.querySelectorAll(".settings-group[id$='Panel']").forEach(panel => {
      panel.hidden = panel.id !== tab.dataset.panel + "Panel";
    });
  });
});

/* UPLOAD PHOTOS */

imageInput.addEventListener("change", event => {
  Array.from(event.target.files).forEach(file => {
    if (!file.type.startsWith("image/")) return;

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      photos.push({ image: img, url, name: file.name });
      renderPhotoList();
      refreshDesign();
      updateMessage("Photo added!");
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      updateMessage("Could not load this photo.");
    };

    img.src = url;
  });

  imageInput.value = "";
});

/* PHOTO LIST */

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
    name.style.cssText =
      "font-size:11px;margin-top:6px;overflow-wrap:anywhere;";

    const up = document.createElement("button");
    up.textContent = "↑";
    up.disabled = index === 0;
    up.onclick = () => movePhoto(index, -1);

    const down = document.createElement("button");
    down.textContent = "↓";
    down.disabled = index === photos.length - 1;
    down.onclick = () => movePhoto(index, 1);

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.onclick = () => {
      URL.revokeObjectURL(photo.url);
      photos.splice(index, 1);
      renderPhotoList();
      refreshDesign();
    };

    item.append(img, name, up, down, remove);
    photoList.appendChild(item);
  });
}

function movePhoto(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= photos.length) return;

  [photos[index], photos[target]] = [photos[target], photos[index]];
  renderPhotoList();
  refreshDesign();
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

/* ADD TEXT */

document.getElementById("addTextBtn").addEventListener("click", () => {
  const input = document.getElementById("customText");
  const value = input.value.trim();

  if (!value) {
    updateMessage("Write your text first.");
    return;
  }

  objects.push({
    type: "text",
    value,
    color: document.getElementById("textColor").value,
    font: document.getElementById("fontStyle").value,
    x: 0.5,
    y: 0.5,
    scale: 1
  });

  input.value = "";
  selectObject(objects[objects.length - 1]);
  refreshDesign();
  updateMessage("Text added! Drag it on the canvas.");
});

/* ADD STICKER */

document.getElementById("addStickerBtn").addEventListener("click", () => {
  const sticker = document.getElementById("sticker").value;

  const symbols = {
    heart: "❤️",
    star: "⭐",
    flower: "🌸",
    sparkle: "✨"
  };

  if (!symbols[sticker]) {
    updateMessage("Choose a sticker first.");
    return;
  }

  objects.push({
    type: "sticker",
    value: symbols[sticker],
    x: 0.5,
    y: 0.5,
    scale: 1
  });

  selectObject(objects[objects.length - 1]);
  refreshDesign();
  updateMessage("Sticker added! Drag it on the canvas.");
});

/* EDIT SELECTED TEXT */

document.getElementById("textColor").addEventListener("input", event => {
  if (!selectedObject || selectedObject.type !== "text") return;

  selectedObject.color = event.target.value;
  refreshDesign();
});

document.getElementById("fontStyle").addEventListener("change", event => {
  if (!selectedObject || selectedObject.type !== "text") return;

  selectedObject.font = event.target.value;
  refreshDesign();
});

/* SELECT AND DELETE OBJECTS */

function selectObject(object) {
  selectedObject = object;
  deleteObjectBtn.disabled = !object;

  if (!object) {
    selectionInfo.textContent =
      "Select text or sticker on your canvas to edit it.";
  } else {
    selectionInfo.textContent =
      object.type === "text" ? "Text selected" : "Sticker selected";
  }
}

deleteObjectBtn.addEventListener("click", () => {
  if (!selectedObject) return;

  objects = objects.filter(object => object !== selectedObject);
  selectObject(null);
  refreshDesign();
  updateMessage("Selected item deleted.");
});

/* CANVAS COORDINATES */

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}

/* OBJECT BOUNDARIES */

function getObjectBounds(object) {
  const x = object.x * canvas.width;
  const y = object.y * canvas.height;

  if (object.type === "text") {
    const size = Math.max(24, canvas.width * 0.035) * object.scale;
    ctx.font = `bold ${size}px "${object.font}"`;

    const width = Math.max(ctx.measureText(object.value).width, 35);

    return {
      left: x - width / 2 - 8,
      right: x + width / 2 + 8,
      top: y - size * 0.8,
      bottom: y + size * 0.8
    };
  }

  const size = Math.max(32, canvas.width * 0.05) * object.scale;

  return {
    left: x - size * 0.8,
    right: x + size * 0.8,
    top: y - size * 0.7,
    bottom: y + size * 0.7
  };
}

function hitTest(point, object) {
  const b = getObjectBounds(object);

  return point.x >= b.left &&
    point.x <= b.right &&
    point.y >= b.top &&
    point.y <= b.bottom;
}

function isOnResizeHandle(point, object) {
  const b = getObjectBounds(object);
  const handleX = b.right;
  const handleY = b.bottom;

  return Math.hypot(point.x - handleX, point.y - handleY) < 18;
}

/* DRAG AND RESIZE */

let pointerMode = null;
let pointerStart = null;
let objectStart = null;

canvas.addEventListener("pointerdown", event => {
  if (!hasCreatedDesign) return;

  const point = getCanvasPoint(event);

  if (selectedObject && isOnResizeHandle(point, selectedObject)) {
    pointerMode = "resize";
    pointerStart = point;
    objectStart = selectedObject.scale;
    canvas.setPointerCapture(event.pointerId);
    return;
  }

  const found = [...objects].reverse().find(object =>
    hitTest(point, object)
  );

  if (found) {
    selectObject(found);
    pointerMode = "move";
    pointerStart = point;
    objectStart = {
      x: found.x,
      y: found.y
    };
    canvas.setPointerCapture(event.pointerId);
  } else {
    selectObject(null);
    pointerMode = null;
  }

  refreshDesign();
});

canvas.addEventListener("pointermove", event => {
  if (!pointerMode || !selectedObject) return;

  const point = getCanvasPoint(event);

  if (pointerMode === "move") {
    selectedObject.x = Math.max(0.02, Math.min(
      0.98,
      objectStart.x + (point.x - pointerStart.x) / canvas.width
    ));

    selectedObject.y = Math.max(0.02, Math.min(
      0.98,
      objectStart.y + (point.y - pointerStart.y) / canvas.height
    ));
  }

  if (pointerMode === "resize") {
    const startBounds = getObjectBounds(selectedObject);

    const startX = selectedObject.x * canvas.width;
    const startY = selectedObject.y * canvas.height;

    const startDistance = Math.max(
      1,
      Math.hypot(
        startBounds.right - startX,
        startBounds.bottom - startY
      )
    );

    const newDistance = Math.hypot(
      point.x - startX,
      point.y - startY
    );

    selectedObject.scale = Math.max(
      0.5,
      Math.min(3, objectStart * newDistance / startDistance)
    );
  }

  renderCanvas();
});

function stopPointerAction() {
  pointerMode = null;
  pointerStart = null;
  objectStart = null;
}

canvas.addEventListener("pointerup", stopPointerAction);
canvas.addEventListener("pointercancel", stopPointerAction);

/* KEYBOARD DELETE */

document.addEventListener("keydown", event => {
  if (!selectedObject) return;

  const tag = document.activeElement.tagName;

  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    deleteObjectBtn.click();
  }

  if (event.key === "Escape") {
    selectObject(null);
    renderCanvas();
  }
});

/* CREATE COLLAGE */

mergeBtn.addEventListener("click", () => {
  if (!photos.length) {
    updateMessage("Upload at least one photo first.");
    return;
  }

  createCollage();
});

function createCollage() {
  const layout = layoutSelect.value;
  const gap = Number(spacingInput.value);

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
  const padding = 35;

  let width = columns * cellWidth + (columns + 1) * gap + padding * 2;
  let height = rows * cellHeight + (rows + 1) * gap + padding * 2;

  const scale = Math.min(1, 1600 / width, 1600 / height);

  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const actualWidth = cellWidth * scale;
  const actualHeight = cellHeight * scale;
  const actualGap = gap * scale;
  const actualPadding = padding * scale;

  ctx.fillStyle = currentBackground;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  photos.forEach((photo, index) => {
    const col = layout === "vertical" ? 0 :
      layout === "horizontal" ? index : index % columns;

    const row = layout === "vertical" ? index :
      layout === "horizontal" ? 0 : Math.floor(index / columns);

    const x = actualPadding + col * (actualWidth + actualGap);
    const y = actualPadding + row * (actualHeight + actualGap);

    drawPhoto(
      photo.image,
      x,
      y,
      actualWidth,
      actualHeight
    );
  });

  hasCreatedDesign = true;
  resultSection.hidden = false;
  renderCanvas();
}

/* DRAW PHOTO FRAMES */

function drawPhoto(image, x, y, width, height) {
  const frame = frameSelect.value;
  const borderSize = Number(borderSizeInput.value);
  const borderColor = borderColorInput.value;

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
    drawImageCover(image, x, y, width, height);
  } else {
    ctx.fillStyle = borderColor;
    ctx.fillRect(
      x - borderSize,
      y - borderSize,
      width + borderSize * 2,
      height + borderSize * 2
    );

    if (frame === "rounded") {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, 18);
      ctx.clip();
      drawImageCover(image, x, y, width, height);
      ctx.restore();
    } else {
      drawImageCover(image, x, y, width, height);
    }
  }

  ctx.restore();
}

function drawImageCover(image, x, y, width, height) {
  const imageRatio = image.width / image.height;
  const boxRatio = width / height;

  let sx = 0;
  let sy = 0;
  let sw = image.width;
  let sh = image.height;

  if (imageRatio > boxRatio) {
    sw = image.height * boxRatio;
    sx = (image.width - sw) / 2;
  } else {
    sh = image.width / boxRatio;
    sy = (image.height - sh) / 2;
  }

  ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
}

/* RENDER TEXT AND STICKERS */

function renderCanvas() {
  if (!hasCreatedDesign) return;

  objects.forEach(object => {
    const x = object.x * canvas.width;
    const y = object.y * canvas.height;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (object.type === "text") {
      const size = Math.max(24, canvas.width * 0.035) * object.scale;

      ctx.font = `bold ${size}px "${object.font}"`;
      ctx.fillStyle = object.color;
      ctx.shadowColor = "rgba(255,255,255,0.7)";
      ctx.shadowBlur = 4;
      ctx.fillText(object.value, x, y, canvas.width - 30);
    } else {
      const size = Math.max(32, canvas.width * 0.05) * object.scale;
      ctx.font = `${size}px Arial`;
      ctx.fillText(object.value, x, y);
    }

    ctx.restore();

    if (object === selectedObject) {
      drawSelection(object);
    }
  });
}

/* SELECTION BORDER AND RESIZE HANDLE */

function drawSelection(object) {
  const b = getObjectBounds(object);

  ctx.save();
  ctx.strokeStyle = "#635bff";
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(
    b.left,
    b.top,
    b.right - b.left,
    b.bottom - b.top
  );

  ctx.setLineDash([]);
  ctx.fillStyle = "#635bff";
  ctx.fillRect(b.right - 7, b.bottom - 7, 14, 14);
  ctx.restore();
}

/* LIVE SETTINGS */

function refreshDesign() {
  if (!photos.length) {
    resultSection.hidden = true;
    hasCreatedDesign = false;
    return;
  }

  if (hasCreatedDesign) {
    createCollage();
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

/* DOWNLOAD WITHOUT SELECTION BORDER */

downloadBtn.addEventListener("click", () => {
  if (!hasCreatedDesign) return;

  const savedSelection = selectedObject;
  selectedObject = null;
  renderCanvas();

  const format = formatSelect.value;
  const extension = format === "image/jpeg" ? "jpg" : "png";

  const link = document.createElement("a");
  link.download = `toolhub-photo-collage.${extension}`;
  link.href = canvas.toDataURL(format, 0.95);
  link.click();

  selectedObject = savedSelection;
  renderCanvas();

  updateMessage("Your design has been downloaded!");
});

/* MESSAGE */

function updateMessage(text) {
  message.textContent = text;
}
