(function () {
  "use strict";

  var menuButton = document.querySelector(".menu-toggle");
  var navigation = document.querySelector(".site-nav");
  var navigationLinks = document.querySelectorAll(".nav-link");
  var year = document.getElementById("current-year");
  var canvas = document.querySelector(".matrix-canvas");
  var context = canvas.getContext("2d");
  var hudTime = document.getElementById("hud-time");
  var hudViewport = document.getElementById("hud-viewport");
  var terminalOutput = document.getElementById("terminal-output");
  var terminalCommands = document.querySelectorAll("[data-terminal-command]");
  var revealItems = document.querySelectorAll(".reveal");
  var fontSize = 14;
  var columns;
  var drops;

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  function updateHud() {
    var now = new Date();
    if (hudTime) {
      hudTime.textContent = [now.getHours(), now.getMinutes(), now.getSeconds()].map(function (value) {
        return String(value).padStart(2, "0");
      }).join(":");
    }
    if (hudViewport) {
      hudViewport.textContent = window.innerWidth + "PX";
    }
  }

  updateHud();
  window.setInterval(updateHud, 1000);

  var terminalMessages = {
    about: "> affiliation: Samsung Electronics / MX Business Division",
    game: "> game: worm // target: 100 points",
    status: "> system: online // matrix: binary stream"
  };
  terminalCommands.forEach(function (command) {
    command.addEventListener("click", function () {
      terminalOutput.textContent = terminalMessages[command.dataset.terminalCommand];
    });
  });

  if (window.IntersectionObserver && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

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
      var character = Math.random() > 0.5 ? "1" : "0";
      context.fillText(character, index * fontSize, drop * fontSize);
      drops[index] = drop * fontSize > window.innerHeight && Math.random() > 0.98 ? 0 : drop + 1;
    });
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  window.setInterval(drawMatrix, 75);
}());
