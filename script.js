const SVG_NS = "http://www.w3.org/2000/svg";

const shapes = [
  {
    id: "square",
    name: "مربع",
    matchAngles: [90, 180, 270],
    draw: () => polygon("80,80 220,80 220,220 80,220"),
    preview: () => previewPolygon("6,6 28,6 28,28 6,28"),
  },
  {
    id: "rectangle",
    name: "مستطيل",
    matchAngles: [180],
    draw: () => polygon("65,100 235,100 235,200 65,200"),
    preview: () => previewPolygon("4,9 30,9 30,25 4,25"),
  },
  {
    id: "triangle",
    name: "مثلث متساوي الأضلاع",
    matchAngles: [120, 240],
    draw: () => polygon("150,55 70,205 230,205"),
    preview: () => previewPolygon("17,5 5,28 29,28"),
  },
  {
    id: "hexagon",
    name: "سداسي منتظم",
    matchAngles: [60, 120, 180, 240, 300],
    draw: () => polygon(regularPolygonPoints(6, 92, 150, 150, -30)),
    preview: () => previewPolygon(regularPolygonPoints(6, 13, 17, 17, -30)),
  },
  {
    id: "xshape",
    name: "علامة ×",
    matchAngles: [90, 180, 270],
    draw: () => xShape(95, 95, 205, 205, 30),
    preview: () => xShape(7, 7, 27, 27, 8),
  },
  {
    id: "kite",
    name: "شكل غير متماثل",
    matchAngles: [],
    draw: () => polygon("110,65 205,105 185,220 100,175 70,110"),
    preview: () => previewPolygon("14,5 29,12 25,30 12,23 6,12"),
  },
];

const shapeButtons = document.getElementById("shapeButtons");
const stepSelect = document.getElementById("stepSelect");
const rotateRightBtn = document.getElementById("rotateRightBtn");
const rotateLeftBtn = document.getElementById("rotateLeftBtn");
const resetBtn = document.getElementById("resetBtn");
const rotatingGroup = document.getElementById("rotatingGroup");
const ghostLayer = document.getElementById("ghostLayer");
const indicatorArrow = document.getElementById("indicatorArrow");
const indicatorAngleValue = document.getElementById("indicatorAngleValue");
const messageBox = document.getElementById("messageBox");

let currentAngle = 0;
let currentShape = shapes[0];

function init() {
  renderShapeButtons();

  rotateRightBtn.addEventListener("click", () => rotateBy(getStep()));
  rotateLeftBtn.addEventListener("click", () => rotateBy(-getStep()));
  resetBtn.addEventListener("click", () => resetShape(true));

  renderShape();
  setActiveShapeButton();
  resetShape(true);
}

function renderShapeButtons() {
  shapeButtons.innerHTML = "";

  shapes.forEach((shape) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shape-btn";
    button.dataset.shapeId = shape.id;
    button.innerHTML = `
      <span class="shape-preview">${miniShapeMarkup(shape)}</span>
      <span>${shape.name}</span>
    `;
    button.addEventListener("click", () => {
      currentShape = shape;
      setActiveShapeButton();
      resetShape(true);
    });
    shapeButtons.appendChild(button);
  });
}

function miniShapeMarkup(shape) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 34 34");
  const node = shape.preview();
  applyMiniClass(node);
  svg.appendChild(node);
  return svg.outerHTML;
}

function applyMiniClass(node) {
  if (node.tagName === "g") {
    [...node.children].forEach((child) => applyMiniClass(child));
    return;
  }
  node.setAttribute("class", "mini");
}

function setActiveShapeButton() {
  [...shapeButtons.querySelectorAll(".shape-btn")].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.shapeId === currentShape.id);
  });
}

function getStep() {
  return Number(stepSelect.value) || 30;
}

function polygon(points) {
  const poly = document.createElementNS(SVG_NS, "polygon");
  poly.setAttribute("points", points);
  return poly;
}

function previewPolygon(points) {
  return polygon(points);
}

function xShape(x1, y1, x2, y2, strokeWidth) {
  const group = document.createElementNS(SVG_NS, "g");

  const a = document.createElementNS(SVG_NS, "line");
  a.setAttribute("x1", String(x1));
  a.setAttribute("y1", String(y1));
  a.setAttribute("x2", String(x2));
  a.setAttribute("y2", String(y2));
  a.setAttribute("stroke-width", String(strokeWidth));
  a.setAttribute("stroke-linecap", "round");

  const b = document.createElementNS(SVG_NS, "line");
  b.setAttribute("x1", String(x2));
  b.setAttribute("y1", String(y1));
  b.setAttribute("x2", String(x1));
  b.setAttribute("y2", String(y2));
  b.setAttribute("stroke-width", String(strokeWidth));
  b.setAttribute("stroke-linecap", "round");

  group.appendChild(a);
  group.appendChild(b);
  return group;
}

function regularPolygonPoints(sides, radius, cx, cy, rotateDegrees = 0) {
  const points = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = ((360 / sides) * i + rotateDegrees) * (Math.PI / 180);
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return points.join(" ");
}

function renderShape() {
  ghostLayer.innerHTML = "";
  rotatingGroup.innerHTML = "";

  const ghost = currentShape.draw();
  const live = currentShape.draw();

  applyShapeClass(ghost, "ghost-shape");
  applyShapeClass(live, "live-shape");

  ghostLayer.appendChild(ghost);
  rotatingGroup.appendChild(live);
}

function applyShapeClass(node, className) {
  if (node.tagName === "g") {
    [...node.children].forEach((child) => applyShapeClass(child, className));
    return;
  }
  node.setAttribute("class", className);
}

function rotateBy(step) {
  const rawAngle = currentAngle + step;
  const nextAngle = normalize(rawAngle);
  const wrapped = rawAngle !== nextAngle;

  currentAngle = nextAngle;
  rotatingGroup.style.transform = `rotate(${currentAngle}deg)`;

  updateReadings(currentAngle);
  updateMessage(currentAngle, wrapped);
}

function normalize(angle) {
  return ((angle % 360) + 360) % 360;
}

function updateReadings(angle) {
  indicatorAngleValue.textContent = `${angle}°`;
  indicatorArrow.style.transform = `translateX(-50%) translateY(-100%) rotate(${angle}deg)`;
}

function updateMessage(angle, wrappedToZero = false) {
  if (angle === 0 && wrappedToZero) {
    if (currentShape.matchAngles.length === 0) {
      setMessage("وصلت إلى 360°. هذا الشكل لا يعود مثل نفسه إلا عند 360°.", "warning");
      return;
    }

    const smallest = Math.min(...currentShape.matchAngles);
    setMessage(`وصلت إلى 360°، لكن هذا الشكل كان يعود قبلها. أصغر زاوية له هي ${smallest}°.` , "warning");
    return;
  }

  if (currentShape.matchAngles.includes(angle)) {
    const smallest = Math.min(...currentShape.matchAngles);
    if (angle === smallest) {
      setMessage(`عاد الشكل مثل نفسه عند ${angle}°. هذه هي أصغر زاوية.`, "success");
    } else {
      setMessage(`عاد الشكل مثل نفسه عند ${angle}°.`, "success");
    }
    return;
  }

  if (angle === 0) {
    setMessage(`اخترت ${currentShape.name}. ابدأ التدوير.`, "info");
    return;
  }

  setMessage(`الآن عند ${angle}°. لم يعد الشكل مثل نفسه بعد.`, "info");
}

function setMessage(text, type) {
  messageBox.className = `message ${type}`;
  messageBox.textContent = text;
}

function resetShape(showIntroMessage = false) {
  currentAngle = 0;
  renderShape();
  rotatingGroup.style.transform = "rotate(0deg)";
  updateReadings(0);

  if (showIntroMessage) {
    setMessage(`اخترت ${currentShape.name}. ابدأ التدوير.`, "info");
  }
}

init();
