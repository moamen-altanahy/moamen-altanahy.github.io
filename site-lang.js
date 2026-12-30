/* English is the default on every page. Arabic text is kept behind a real
   switch: it stays hidden until the reader asks for it, and the button says
   which language it will show. No switch, no Arabic: nothing on this site
   depends on the script having run. */
(function () {
  function start() {
    var blocks = document.querySelectorAll("[data-ar]");
    var buttons = document.querySelectorAll("[data-lang-toggle]");
    if (!blocks.length || !buttons.length) return;
    var showing = false;

    function draw() {
      for (var i = 0; i < blocks.length; i++) blocks[i].hidden = !showing;
      for (var j = 0; j < buttons.length; j++) {
        buttons[j].textContent = showing ? "English" : "العربية";
        buttons[j].setAttribute("aria-pressed", showing ? "true" : "false");
      }
    }

    for (var k = 0; k < buttons.length; k++) {
      buttons[k].addEventListener("click", function () {
        showing = !showing;
        draw();
      });
    }
    draw();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
