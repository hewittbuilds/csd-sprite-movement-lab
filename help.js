// The URL carries the language between the lab and this walkthrough.
const translations = {
  title: ["How does this tool work?", "¿Cómo funciona esta herramienta?"],
  back: ["Back to the lab", "Volver al laboratorio"],
  "width-title": ["When you move the Width slider", "Cuando cambias el ancho"],
  "width-body": [
    "The browser fires an input event. The lab reads the full width from the slider, divides it by two, and uses that value to redraw the path and airplane, regenerate the Game Lab code, and update the equation. The next animation frame uses the same setting.",
    "El navegador activa un evento input. El laboratorio lee el ancho total, lo divide por dos y usa el valor para volver a dibujar la trayectoria y el avión, generar el código de Game Lab y actualizar la ecuación. El siguiente fotograma usa el mismo ajuste."
  ],
  "heading-title": ["When you turn on flight direction", "Cuando activas la orientación de vuelo"],
  "heading-body": [
    "The same refresh reads the checkbox. The canvas rotates the airplane to point along the path. The code generator adds the lines for sprite rotation, and the equations and glossary show the matching direction terms.",
    "La misma función lee la casilla. El lienzo gira el avión para que apunte en la dirección de vuelo. El generador añade las líneas de rotación del sprite y las ecuaciones y el glosario muestran los términos correspondientes."
  ],
  "loop-title": ["While the plane is flying", "Mientras vuela el avión"],
  "loop-body": [
    "The browser schedules a new canvas frame with requestAnimationFrame. The frame advances the flight angle and draws the plane. The code, equations, and glossary update when you change a relevant control or the language.",
    "El navegador programa un nuevo fotograma con requestAnimationFrame. El fotograma incrementa el ángulo de vuelo y dibuja el avión. El código, las ecuaciones y el glosario se actualizan al cambiar un control relevante o el idioma."
  ]
};
let spanish = new URLSearchParams(location.search).get("lang") === "es";
const button = document.getElementById("language");
function renderLanguage() {
  for (const [id, labels] of Object.entries(translations)) {
    document.getElementById(id).textContent = labels[Number(spanish)];
  }
  document.documentElement.lang = spanish ? "es" : "en";
  document.title = translations.title[Number(spanish)];
  button.textContent = spanish ? "English" : "Español";
  button.lang = spanish ? "en" : "es";
  document.getElementById("back").href = "index.html" + (spanish ? "?lang=es" : "");
}
button.addEventListener("click", () => {
  spanish = !spanish;
  renderLanguage();
});
renderLanguage();
