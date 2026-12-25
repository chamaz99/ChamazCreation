const WHATSAPP = "94728636502"; // oyage number eka: 9477xxxxxxx

const PRICES = {
  "Glass frame": {"4×6":1100,"6×8":1600,"8×10":1800,"8×12":2100,"10×15":2600,"12×15":2750,"12×18":3150,"16×24":7750},
  "Plymount / glass look": {"8×12":2400,"10×15":2900,"12×15":3050,"12×18":3450,"16×24":8050}
};
const $ = s => document.querySelector(s);
const all = s => document.querySelectorAll(s);
const lkr = n => "LKR " + n.toLocaleString("en-US");
const cart = new Map(); // "type|size" -> quantity
let type = "Glass frame";

function button(html, pressed, action) {
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = html;
  b.setAttribute("aria-pressed", pressed);
  b.onclick = action;
  return b;
}
function sum() {
  let s = 0;
  cart.forEach((q, key) => { const [t, size] = key.split("|"); s += PRICES[t][size] * q; });
  return s;
}
function total() { $("#total").textContent = "Total " + lkr(sum()); }

function draw() {
  $("#types").replaceChildren(...Object.keys(PRICES).map(t =>
    button(t, t === type, () => { type = t; draw(); })));
  $("#sizes").replaceChildren(...Object.entries(PRICES[type]).map(([size, price]) => {
    const key = type + "|" + size;
    return button(`${size}<span>${lkr(price)}</span>`, cart.has(key), () => {
      cart.has(key) ? cart.delete(key) : cart.set(key, 1);
      draw();
    });
  }));
  $("#preview").replaceChildren(...[...cart].map(([key, q]) => {
    const [t, size] = key.split("|");
    const [w, h] = size.split("×").map(Number);
    const item = document.createElement("div");
    item.className = "item";
    item.innerHTML = `<div class="box" style="width:${w * 9}px;height:${h * 9}px"></div>${size} in<br><small>${t}</small><input type="number" min="1" value="${q}" aria-label="Quantity">`;
    item.querySelector("input").oninput = e => {
      cart.set(key, Math.max(1, parseInt(e.target.value) || 1));
      total();
    };
    return item;
  }));
  total();
}

$("#form").onsubmit = e => {
  e.preventDefault();
  if (!cart.size) { $("#msg").textContent = "Please select at least one size."; return; }
  if (!WHATSAPP) { $("#msg").textContent = "Online ordering isn’t set up yet."; return; }
  const items = [...cart].map(([key, q]) => key.replace("|", " ") + " × " + q).join("\n");
  const text = `New frame order\nName: ${$("#name").value}\nAddress: ${$("#address").value}\n\n${items}\n\nTotal: ${lkr(sum())}`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
};

all("[data-f]").forEach(b => b.onclick = () => {
  all("[data-f]").forEach(x => x.setAttribute("aria-pressed", x === b));
  all("[data-c]").forEach(f => f.hidden = b.dataset.f !== "all" && f.dataset.c !== b.dataset.f);
});
all(".grid button").forEach(b => b.onclick = () => {
  const i = b.firstElementChild, big = $("dialog img");
  big.src = i.src; big.alt = i.alt; $("dialog").showModal();
});

// Gallery slider: right to left (All tab ekata witharai)
const grid = $(".grid");
let x = 0;
function slide() {
  const active = $("[data-f][aria-pressed=true]");
  const isAll = !active || active.dataset.f === "all";
  const items = [...grid.querySelectorAll("figure:not([hidden])")];
  const step = items.length ? items[0].offsetWidth + 22 : 0;
  const moving = isAll && step * items.length - 22 > grid.clientWidth;

  grid.classList.toggle("moving", moving);
  grid.classList.toggle("grid-4", !isAll);

  grid.querySelectorAll("figure").forEach(f => {
    if (f !== items[0] || !moving) f.style.marginLeft = "";
  });

  if (!moving) {
    x = 0;
  } else if (!grid.matches(":hover")) {
    x += 1; // speed
    if (x >= step) {
      items[0].style.marginLeft = "";
      grid.append(items[0]);
      x = 0;
    } else {
      items[0].style.marginLeft = -x + "px";
    }
  }
  requestAnimationFrame(slide);
}

draw();
slide();

// Clean floating ice-blue particles effect
const canvas = document.getElementById("bg-fx");
if (canvas) {
  const ctx = canvas.getContext("2d");
  let w, h, dots;

  function initParticles() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
    dots = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      a: Math.random() * 0.5 + 0.2
    }));
  }

  function animateParticles() {
    ctx.clearRect(0, 0, w, h);
    dots.forEach(d => {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0) d.x = w;
      if (d.x > w) d.x = 0;
      if (d.y < 0) d.y = h;
      if (d.y > h) d.y = 0;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(165, 243, 252, ${d.a})`;
      ctx.fill();
    });
    requestAnimationFrame(animateParticles);
  }

  window.addEventListener("resize", initParticles);
  initParticles();
  animateParticles();
}

// Letter by letter animation
const title = document.querySelector(".hero h1");
if (title) {
  let n = 0;
  title.setAttribute("aria-label", title.textContent);
  title.innerHTML = title.textContent.trim().split(" ").map(word =>
    `<span class="word" aria-hidden="true">${[...word].map(c =>
      `<span class="letter" style="--i:${n++}">${c}</span>`).join("")}</span>`
  ).join(" ");
}