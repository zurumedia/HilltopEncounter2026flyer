const canvas = document.getElementById("flyerCanvas");
const ctx = canvas.getContext("2d");
const template = new Image();
template.src = "assets/master-template.png";

const nameInput = document.getElementById("name");
const photoInput = document.getElementById("photo");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const resetBtn = document.getElementById("resetBtn");
const statusEl = document.getElementById("status");

let uploadedImage = null;
let generated = false;

const MASTER_W = 1536;
const MASTER_H = 2048;

// These coordinates are tied to the supplied master template.
// The left participant area is intentionally isolated from the fixed event information.
const PHOTO = { x: 84, y: 562, w: 620, h: 620, r: 310 };
const NAME_BOX = { x: 88, y: 1400, w: 635, h: 116 };

function fitCanvas() {
  canvas.width = MASTER_W;
  canvas.height = MASTER_H;
  render();
}

function drawImageCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale, sh = h / scale;
  const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function render() {
  if (!template.complete) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(template, 0, 0, MASTER_W, MASTER_H);

  // Cover the original "UPLOAD PHOTO" placeholder cleanly.
  ctx.save();
  ctx.beginPath();
  ctx.arc(PHOTO.x + PHOTO.w/2, PHOTO.y + PHOTO.h/2, PHOTO.r - 7, 0, Math.PI*2);
  ctx.clip();
  ctx.fillStyle = "#f2f4f7";
  ctx.fillRect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h);
  if (uploadedImage) {
    drawImageCover(ctx, uploadedImage, PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h);
  }
  ctx.restore();

  // Recreate the inner border over the photo so the master remains visually consistent.
  ctx.save();
  ctx.beginPath();
  ctx.arc(PHOTO.x + PHOTO.w/2, PHOTO.y + PHOTO.h/2, PHOTO.r - 7, 0, Math.PI*2);
  ctx.strokeStyle = "rgba(255,255,255,.95)";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.restore();

  // Replace the placeholder name area with a clean white/navy panel.
  ctx.save();
  roundRect(ctx, NAME_BOX.x, NAME_BOX.y, NAME_BOX.w, NAME_BOX.h, 22);
  ctx.fillStyle = "rgba(255,255,255,.98)";
  ctx.fill();
  ctx.strokeStyle = "#0a1760";
  ctx.lineWidth = 7;
  ctx.stroke();

  // Participant badge
  roundRect(ctx, NAME_BOX.x + 175, NAME_BOX.y + 10, 285, 48, 20);
  ctx.fillStyle = "#e52222";
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "900 27px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PARTICIPANT", NAME_BOX.x + NAME_BOX.w/2, NAME_BOX.y + 34);

  const name = (nameInput.value || "YOUR NAME").trim().toUpperCase();
  ctx.fillStyle = "#0a1760";
  let size = name.length > 22 ? 45 : name.length > 17 ? 51 : 57;
  ctx.font = `900 ${size}px Arial`;
  ctx.fillText(name, NAME_BOX.x + NAME_BOX.w/2, NAME_BOX.y + 88);
  ctx.restore();

  statusEl.textContent = generated ? "Generated" : (uploadedImage ? "Photo ready" : "Ready");
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

template.onload = fitCanvas;
if (template.complete) fitCanvas();

nameInput.addEventListener("input", () => { generated = false; render(); });

photoInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    uploadedImage = new Image();
    uploadedImage.onload = () => { generated = false; render(); };
    uploadedImage.src = reader.result;
  };
  reader.readAsDataURL(file);
});

generateBtn.addEventListener("click", () => {
  const name = nameInput.value.trim();
  if (!name) {
    alert("Please enter your full name.");
    nameInput.focus();
    return;
  }
  if (!uploadedImage) {
    alert("Please upload your participant picture.");
    return;
  }
  generated = true;
  downloadBtn.disabled = false;
  render();
  document.querySelector(".preview-panel").scrollIntoView({behavior:"smooth",block:"start"});
});

downloadBtn.addEventListener("click", () => {
  if (!generated) return;
  const safeName = (nameInput.value.trim() || "participant").replace(/[^a-z0-9]+/gi,"-").toLowerCase();
  const link = document.createElement("a");
  link.download = `hilltop-encounters-26-${safeName}.png`;
  link.href = canvas.toDataURL("image/png", 1);
  link.click();
});

resetBtn.addEventListener("click", () => {
  nameInput.value = "";
  photoInput.value = "";
  uploadedImage = null;
  generated = false;
  downloadBtn.disabled = true;
  render();
});

// Demo local sign-in
const authBtn = document.getElementById("authBtn");
const authModal = document.getElementById("authModal");
const closeModal = document.getElementById("closeModal");
const saveAccount = document.getElementById("saveAccount");
const accountName = document.getElementById("accountName");
const accountEmail = document.getElementById("accountEmail");

function refreshAuthButton(){
  const account = JSON.parse(localStorage.getItem("hilltopAccount") || "null");
  authBtn.textContent = account ? `Hi, ${account.name.split(" ")[0]}` : "Sign in";
}
refreshAuthButton();

authBtn.addEventListener("click", () => authModal.classList.remove("hidden"));
closeModal.addEventListener("click", () => authModal.classList.add("hidden"));
authModal.addEventListener("click", e => { if(e.target === authModal) authModal.classList.add("hidden"); });

saveAccount.addEventListener("click", () => {
  const n = accountName.value.trim();
  const em = accountEmail.value.trim();
  if(!n || !em){ alert("Enter your name and email."); return; }
  localStorage.setItem("hilltopAccount", JSON.stringify({name:n,email:em}));
  refreshAuthButton();
  authModal.classList.add("hidden");
});
