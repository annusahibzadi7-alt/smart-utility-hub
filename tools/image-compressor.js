
const imageInput = document.getElementById("imageInput");
const previewSection = document.getElementById("previewSection");
const previewImage = document.getElementById("previewImage");
const originalSize = document.getElementById("originalSize");
const quality = document.getElementById("quality");
const qualityValue = document.getElementById("qualityValue");
const compressBtn = document.getElementById("compressBtn");
const resultSection = document.getElementById("resultSection");
const resultImage = document.getElementById("resultImage");
const compressedSize = document.getElementById("compressedSize");
const savedSize = document.getElementById("savedSize");
const downloadBtn = document.getElementById("downloadBtn");
const message = document.getElementById("message");

let selectedImage = null;
let originalImageURL = null;
let compressedImageURL = null;

function formatSize(bytes) {
  if (bytes < 1024) return bytes + " Bytes";
  if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(2) + " KB";
  }
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function clearResult() {
  if (compressedImageURL) {
    URL.revokeObjectURL(compressedImageURL);
    compressedImageURL = null;
  }
  resultSection.hidden = true;
}

imageInput.addEventListener("change", function () {
  const file = this.files[0];

  clearResult();
  message.textContent = "";

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    message.textContent = "Please select a JPG, PNG or WebP image.";
    this.value = "";
    return;
  }

  if (file.size > 20 * 1024 * 1024) {
    message.textContent = "Image size must be less than 20 MB.";
    this.value = "";
    return;
  }

  selectedImage = file;

  if (originalImageURL) {
    URL.revokeObjectURL(originalImageURL);
  }

  originalImageURL = URL.createObjectURL(file);
  previewImage.src = originalImageURL;

  originalSize.textContent =
    "Original Size: " + formatSize(file.size);

  previewSection.hidden = false;
});

quality.addEventListener("input", function () {
  qualityValue.textContent = this.value + "%";
});

compressBtn.addEventListener("click", function () {
  if (!selectedImage) {
    message.textContent = "Please select an image first.";
    return;
  }

  message.textContent = "Compressing image...";
  compressBtn.disabled = true;

  const img = new Image();

  img.onload = function () {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas is not supported.");
      }

      context.drawImage(img, 0, 0);

      // Canvas exports JPG and WebP.
      // PNG input is converted to JPG for smaller files.
      const outputType =
        selectedImage.type === "image/webp"
          ? "image/webp"
          : "image/jpeg";

      const imageQuality = Number(quality.value) / 100;

      canvas.toBlob(function (blob) {
        compressBtn.disabled = false;

        if (!blob) {
          message.textContent = "Compression failed. Try another image.";
          return;
        }

        clearResult();

        compressedImageURL = URL.createObjectURL(blob);
        resultImage.src = compressedImageURL;

        compressedSize.textContent =
          "Compressed Size: " + formatSize(blob.size);

        const difference = selectedImage.size - blob.size;

        if (difference > 0) {
          const percentage =
            (difference / selectedImage.size) * 100;

          savedSize.textContent =
            "Saved: " + formatSize(difference) +
            " (" + percentage.toFixed(1) + "% smaller)";
        } else {
          savedSize.textContent =
            "This image did not become smaller. Try a lower quality.";
        }

        const extension =
          outputType === "image/webp" ? "webp" : "jpg";

        downloadBtn.href = compressedImageURL;
        downloadBtn.download =
          selectedImage.name.replace(/\.[^/.]+$/, "") +
          "-compressed." + extension;

        resultSection.hidden = false;
        message.textContent = "Image compression completed!";
      }, outputType, imageQuality);

    } catch (error) {
      compressBtn.disabled = false;
      message.textContent = "Something went wrong. Please try again.";
    }
  };

  img.onerror = function () {
    compressBtn.disabled = false;
    message.textContent = "Unable to read this image.";
  };

  img.src = originalImageURL;
});
