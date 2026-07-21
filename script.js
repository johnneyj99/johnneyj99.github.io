(function () {
  "use strict";

  var menuButton = document.querySelector(".menu-toggle");
  var navigation = document.querySelector(".site-nav");
  var navigationLinks = document.querySelectorAll(".nav-link");
  var year = document.getElementById("current-year");
  var binarySignal = document.getElementById("binary-signal");
  var canvas = document.querySelector(".matrix-canvas");
  var context = canvas.getContext("2d");
  var fontSize = 14;
  var columns;
  var drops;

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  function renderBinarySignal() {
    if (!binarySignal) {
      return;
    }
    binarySignal.textContent = Array.from({ length: 32 }, function () {
      return Math.random() > 0.5 ? "1" : "0";
    }).join("");
  }

  renderBinarySignal();
  window.setInterval(renderBinarySignal, 1200);

  if (menuButton && navigation) {
    menuButton.addEventListener("click", function () {
      var isOpen = navigation.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    navigationLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        navigation.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  function resizeCanvas() {
    var ratio = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    columns = Math.ceil(window.innerWidth / fontSize);
    drops = Array.from({ length: columns }, function () {
      return Math.floor(Math.random() * -30);
    });
  }

  function drawMatrix() {
    context.fillStyle = "rgba(2, 6, 5, 0.1)";
    context.fillRect(0, 0, window.innerWidth, window.innerHeight);
    context.fillStyle = "#63ff9f";
    context.font = fontSize + "px Consolas, monospace";

    drops.forEach(function (drop, index) {
      var character = String.fromCharCode(0x30a0 + Math.random() * 96);
      context.fillText(character, index * fontSize, drop * fontSize);
      drops[index] = drop * fontSize > window.innerHeight && Math.random() > 0.98 ? 0 : drop + 1;
    });
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  window.setInterval(drawMatrix, 75);
}());
