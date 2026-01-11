var SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwV1c_9qt0lyJvmK_VFdd_Al-Xj5N1Ze_1LrGotlwRXfHE-pQQnTvdDVDC0Miy3uMFP/exec";
var ALBUM_NAME = "Fotos_fiesta_18";

var takeBtn = document.getElementById("takeBtn");
var fileInput = document.getElementById("fileInput");
var statusEl = document.getElementById("status");
var previewImg = document.getElementById("previewImg");
var placeholder = document.getElementById("previewPlaceholder");

function setStatus(text) {
  statusEl.textContent = text;
}

function setBusy(busy) {
  if (busy) takeBtn.disabled = true;
  if (!busy) takeBtn.disabled = false;
}

function showPreview(file) {
  var url = URL.createObjectURL(file);
  previewImg.src = url;
  previewImg.style.display = "block";
  placeholder.style.display = "none";
}

function readFileAsBase64(file, done) {
  var reader = new FileReader();
  reader.onload = function () {
    var result = String(reader.result || "");
    var commaIndex = result.indexOf(",");
    var base64 = result;
    if (commaIndex >= 0) base64 = result.substring(commaIndex + 1);
    done(base64);
  };
  reader.readAsDataURL(file);
}

function safeFileName(originalName) {
  var now = new Date();
  var yyyy = String(now.getFullYear());
  var mm = String(now.getMonth() + 1).padStart(2, "0");
  var dd = String(now.getDate()).padStart(2, "0");
  var hh = String(now.getHours()).padStart(2, "0");
  var mi = String(now.getMinutes()).padStart(2, "0");
  var ss = String(now.getSeconds()).padStart(2, "0");

  var ext = "jpg";
  var dotIndex = String(originalName || "").lastIndexOf(".");
  if (dotIndex >= 0) ext = String(originalName).substring(dotIndex + 1).toLowerCase();

  return "fiesta18_" + yyyy + mm + dd + "_" + hh + mi + ss + "." + ext;
}

function uploadToDrive(file) {
  if (!SCRIPT_URL || SCRIPT_URL.indexOf("http") !== 0) {
    setStatus("Falta configurar SCRIPT_URL en app.js");
    return;
  }

  setBusy(true);
  setStatus("Subiendo foto...");

  readFileAsBase64(file, function (base64) {
    var form = new FormData();
    form.append("album", ALBUM_NAME);
    form.append("filename", safeFileName(file.name));
    form.append("mimeType", file.type || "image/jpeg");
    form.append("data", base64);

    fetch(SCRIPT_URL, { method: "POST", body: form, redirect: "follow" })
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        var data = null;
        try { data = JSON.parse(txt); } catch (e) { data = null; }

        if (data && data.ok) setStatus("Listo. Foto guardada en Drive.");
        if (!data || !data.ok) setStatus("Error al guardar. Revisa Apps Script.");

        setBusy(false);
      })
      .catch(function () {
        setStatus("Error de red. Revisa URL del Apps Script y permisos.");
        setBusy(false);
      });
  });
}

takeBtn.addEventListener("click", function () {
  setStatus("");
  fileInput.value = "";
  fileInput.click();
});

fileInput.addEventListener("change", function () {
  var file = null;
  if (fileInput.files && fileInput.files.length > 0) file = fileInput.files[0];
  if (!file) return;

  showPreview(file);
  uploadToDrive(file);
});
