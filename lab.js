const el = id => document.getElementById(id);
const stage = el("scene");
const ctx = stage.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const size = 400;
const centerX = size / 2;
const margin = 22;
const cycle = 2 * Math.PI;
const background = "#879dae";
let spanish = new URLSearchParams(location.search).get("lang") === "es";
let flying = !reduced.matches;
let angle = 0;
let previousFrame;
let frameId;
let settings;

const labels = {
  title:["CSD Sprite Movement Lab","Laboratorio CSD de movimiento de sprites"],
  intro:["Change the flight path and watch the JavaScript and equations update.","Cambia la trayectoria y observa cómo se actualizan el código y las ecuaciones."],
  help:["How does this tool work?","¿Cómo funciona esta herramienta?"],
  preview:["Flight preview","Vista previa del vuelo"],
  controls:["Flight controls","Controles de vuelo"],
  pause:["Pause","Pausar"], play:["Play","Reproducir"], reset:["Reset","Restablecer"],
  speed:["Speed","Velocidad"], width:["Path width","Ancho de la trayectoria"],
  height:["Path height","Alto de la trayectoria"], center:["Vertical position","Posición vertical"],
  path:["Show path","Mostrar trayectoria"], heading:["Point in flight direction","Apuntar en la dirección de vuelo"],
  copy:["Copy code","Copiar código"], copied:["Code copied.","Código copiado."],
  manual:["Code selected. Press Ctrl+C or Command+C to copy.","Código seleccionado. Pulsa Ctrl+C o Command+C para copiar."],
  install:["Add a right-facing animation named paper_airplane in Game Lab, then paste this code into your project.","Agrega una animación llamada paper_airplane que apunte a la derecha en Game Lab y luego pega este código en tu proyecto."],
  reading:["Read the code","Lee el código"], equations:["Flight equations","Ecuaciones de vuelo"],
  glossary:["JavaScript glossary","Glosario de JavaScript"],
  mathNote:["The sliders show the full dimensions. Sine moves the plane half that distance on either side of center. The 2t makes y cycle twice for each cycle of x.","Los controles muestran las dimensiones totales. El seno mueve el avión la mitad de esa distancia a cada lado del centro. El 2t hace que y complete dos ciclos por cada ciclo de x."],
  headingNote:["Cosine gives the horizontal and vertical direction components. Together they determine where the plane points.","El coseno da los componentes horizontal y vertical de la dirección. Juntos determinan hacia dónde apunta el avión."],
  scene:["Paper airplane flight preview","Vista previa del vuelo del avión de papel"],
  setup:["Create the sprite once. Its artwork should face right at zero degrees.","Crea el sprite una vez. Su imagen debe apuntar a la derecha a cero grados."],
  counter:["Counter pattern: advance the flight angle each frame.","Patrón de contador: aumenta el ángulo de vuelo en cada fotograma."],
  position:["The vertical motion cycles twice for each horizontal cycle.","El movimiento vertical completa dos ciclos por cada ciclo horizontal."],
  direction:["Find the direction of travel and convert radians to degrees.","Calcula la dirección de vuelo y convierte radianes a grados."]
};
const definitions = {
  "var":["Creates a named variable that stores a value or a sprite.","Crea una variable con nombre que guarda un valor o un sprite."],
  "createSprite()":["Creates the airplane sprite at its starting x and y coordinates.","Crea el sprite del avión en sus coordenadas iniciales x e y."],
  "setAnimation()":["Assigns the named airplane artwork to the sprite.","Asigna al sprite la imagen del avión por su nombre."],
  "draw()":["Runs repeatedly while Game Lab is playing.","Se ejecuta repetidamente mientras Game Lab está en marcha."],
  "background()":["Clears the previous frame with the background color.","Borra el fotograma anterior con el color de fondo."],
  "angle = angle + speed":["Uses the counter pattern to advance the flight angle each frame.","Usa el patrón de contador para aumentar el ángulo de vuelo en cada fotograma."],
  "%":["Keeps the angle within one full turn after the update.","Mantiene el ángulo dentro de una vuelta completa después de actualizarlo."],
  "plane.x / plane.y":["Set horizontal and vertical position. On the stage, y increases downward.","Fijan la posición horizontal y vertical. En el escenario, y aumenta hacia abajo."],
  "Math.sin()":["Produces a smooth repeating value between −1 and 1.","Produce un valor cíclico suave entre −1 y 1."],
  "Math.cos()":["Describes how the sine motions are changing at the current angle.","Describe cómo cambian los movimientos de seno en el ángulo actual."],
  "Math.atan2(dy, dx)":["Combines both direction components to get an angle in radians.","Combina los dos componentes de dirección para obtener un ángulo en radianes."],
  "plane.rotation":["Sets the sprite’s angle in degrees. Zero points right for the required artwork.","Fija el ángulo del sprite en grados. Cero apunta a la derecha con la imagen indicada."],
  "drawSprites()":["Draws the sprite at its updated position and angle.","Dibuja el sprite en su posición y ángulo actualizados."]
};
const translate = pair => pair[spanish ? 1 : 0];
const word = key => translate(labels[key]);

// One input snapshot drives the canvas, generated source, equations, and glossary.
// Radius plus the paper plane's own size must fit on both sides of the center.
function readSettings() {
  const centerY = Number(el("center").value);
  const maxHeight = 2 * (Math.min(centerY, size - centerY) - margin);
  const heightInput = el("height");
  heightInput.max = maxHeight;
  return {
    centerY,
    halfWidth: Number(el("width").value) / 2,
    halfHeight: Number(heightInput.value) / 2,
    speed: Number(el("speed").value),
    follow: el("heading").checked,
    showPath: el("path").checked
  };
}

// x and y use the same equations as the generated Game Lab program.
function pointAt(t) {
  return {
    x: centerX + settings.halfWidth * Math.sin(t),
    y: settings.centerY + settings.halfHeight * Math.sin(2 * t)
  };
}
function drawPlane(t) {
  const point = pointAt(t);
  const dx = settings.halfWidth * Math.cos(t);
  const dy = 2 * settings.halfHeight * Math.cos(2 * t);
  ctx.save();
  ctx.translate(point.x, point.y);
  // Canvas uses radians. Game Lab sprite.rotation uses degrees.
  if (settings.follow) ctx.rotate(Math.atan2(dy, dx));
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#263a4d";
  ctx.lineWidth = 1.5;
  ctx.fillStyle = "#f5faff";
  ctx.beginPath();
  ctx.moveTo(19, 0);
  ctx.lineTo(-15, -11);
  ctx.lineTo(-9, 0);
  ctx.lineTo(-15, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(19, 0);
  ctx.stroke();
  ctx.restore();
}
function drawScene() {
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, size, size);
  if (settings.showPath) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(centerX, settings.centerY);
    for (let step = 1; step <= 240; step++) {
      const point = pointAt(step * cycle / 240);
      ctx.lineTo(point.x, point.y);
    }
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "#304659";
    ctx.stroke();
    ctx.restore();
  }
  drawPlane(angle);
}

// Keep glossary entries with the code sections they describe. Toggling
// heading inserts or removes the optional source lines and terms together.
function programSections() {
  const {speed, halfWidth, halfHeight, centerY, follow} = settings;
  const sections = [
    {lines:[
      "// " + word("setup"),
      "var plane = createSprite(200, " + centerY + ");",
      'plane.setAnimation("paper_airplane");',
      "",
      "var angle = 0;",
      "var speed = " + speed + ";",
      "var halfWidth = " + halfWidth + ";",
      "var halfHeight = " + halfHeight + ";",
      "var centerY = " + centerY + ";",
      ""
    ], terms:["var","createSprite()","setAnimation()"]},
    {lines:[
      "function draw() {",
      '  background("' + background + '");',
      "  // " + word("counter"),
      "  angle = angle + speed;",
      "  angle = angle % (2 * Math.PI);",
      "",
      "  // " + word("position"),
      "  plane.x = 200 + halfWidth * Math.sin(angle);",
      "  plane.y = centerY + halfHeight * Math.sin(2 * angle);"
    ], terms:["draw()","background()","angle = angle + speed","%","plane.x / plane.y","Math.sin()"]}
  ];
  if (follow) {
    sections.push({lines:[
      "",
      "  // " + word("direction"),
      "  var dx = halfWidth * Math.cos(angle);",
      "  var dy = 2 * halfHeight * Math.cos(2 * angle);",
      "  plane.rotation = Math.atan2(dy, dx) * 180 / Math.PI;"
    ], terms:["Math.cos()","Math.atan2(dy, dx)","plane.rotation"]});
  }
  sections.push({lines:["  drawSprites();","}"], terms:["drawSprites()"]});
  return sections;
}
function showProgram() {
  const sections = programSections();
  el("code").value = sections.flatMap(section => section.lines).join("\n");
  const entries = sections.flatMap(section => section.terms).map(term => {
    const label = document.createElement("dt");
    const code = document.createElement("code");
    code.textContent = term;
    label.append(code);
    const description = document.createElement("dd");
    description.textContent = translate(definitions[term]);
    return [label, description];
  });
  el("glossary").replaceChildren(...entries.flat());
}
function showEquations() {
  const {speed, halfWidth, halfHeight, centerY, follow} = settings;
  const number = speed.toLocaleString(spanish ? "es" : "en", {minimumFractionDigits:2});
  const lines = [
    "x = 200 + " + halfWidth + " sin(t)",
    "y = " + centerY + " + " + halfHeight + " sin(2t)",
    "t → (t + " + number + ") mod 2π"
  ];
  if (follow) {
    lines.push("", "dx = " + halfWidth + " cos(t)", "dy = " + (2 * halfHeight) + " cos(2t)",
      "θ = atan2(dy, dx) × 180/π");
  }
  el("equations").textContent = lines.join("\n");
  el("heading-note").hidden = !follow;
}
function refresh() {
  settings = readSettings();
  el("speedValue").value = settings.speed.toLocaleString(spanish ? "es" : "en", {minimumFractionDigits:2});
  el("widthValue").value = 2 * settings.halfWidth + " px";
  el("heightValue").value = 2 * settings.halfHeight + " px";
  el("centerValue").value = settings.centerY + " px";
  showProgram();
  showEquations();
  el("status").textContent = "";
  drawScene();
}

// Scale the browser animation to the 30 updates per second used in Game Lab.
function animate(now) {
  if (previousFrame !== undefined) {
    const elapsed = Math.min(now - previousFrame, 100);
    angle = (angle + settings.speed * elapsed * 0.03) % cycle;
  }
  previousFrame = now;
  drawScene();
  frameId = requestAnimationFrame(animate);
}
function setPlaying(play) {
  flying = play;
  cancelAnimationFrame(frameId);
  previousFrame = undefined;
  el("play").textContent = word(flying ? "pause" : "play");
  if (flying) frameId = requestAnimationFrame(animate);
}
function renderLanguage() {
  document.documentElement.lang = spanish ? "es" : "en";
  document.title = word("title");
  document.querySelectorAll("[data-key]").forEach(node => node.textContent = word(node.dataset.key));
  el("language").textContent = spanish ? "English" : "Español";
  el("language").lang = spanish ? "en" : "es";
  el("help").href = "how-it-works.html" + (spanish ? "?lang=es" : "");
  el("play").textContent = word(flying ? "pause" : "play");
  stage.setAttribute("aria-label", word("scene"));
  refresh();
}

const sliders = ["speed","width","height","center"].map(el);
sliders.forEach(input => input.addEventListener("input", refresh));
el("heading").addEventListener("change", refresh);
// The path trace is a preview aid and has no effect on flight code.
el("path").addEventListener("change", () => {
  settings.showPath = el("path").checked;
  drawScene();
});
el("language").addEventListener("click", () => {
  spanish = !spanish;
  renderLanguage();
});
el("reset").addEventListener("click", () => {
  // Restore the height range before putting the height default back.
  el("height").max = 2 * (centerX - margin);
  sliders.forEach(input => input.value = input.defaultValue);
  el("path").checked = true;
  el("heading").checked = false;
  angle = 0;
  previousFrame = undefined;
  refresh();
});
el("play").addEventListener("click", () => setPlaying(!flying));
reduced.addEventListener("change", event => setPlaying(!event.matches));
el("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(el("code").value);
    el("status").textContent = word("copied");
  } catch {
    el("code").focus();
    el("code").select();
    el("status").textContent = word("manual");
  }
});
renderLanguage();
setPlaying(flying);
