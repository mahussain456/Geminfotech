"use strict";
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var header = $("site-header"), nav = $("nav-links"), menu = $("menu-button");

  var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 12); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var setMenu = function (open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menu.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
  });

  $("year").textContent = new Date().getFullYear();

  // The house: hovering or focusing previews a room, clicking keeps it lit.
  var house = $("house"), note = $("room-note"), rooms = $("rooms");
  var buttons = Array.prototype.slice.call(rooms.querySelectorAll(".room"));
  var resting = note.innerHTML, pinned = null;
  var show = function (key) {
    if (key) house.dataset.room = key; else delete house.dataset.room;
    note.innerHTML = key ? document.getElementById("note-" + key).innerHTML : resting;
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.room === key)); });
  };
  var pin = function (key) { pinned = pinned === key ? null : key; show(pinned); };
  var canHover = window.matchMedia("(hover: hover)").matches;
  buttons.concat(Array.prototype.slice.call(house.querySelectorAll(".hot"))).forEach(function (el) {
    el.addEventListener("click", function () { pin(el.dataset.room); });
    if (canHover) el.addEventListener("mouseenter", function () { if (!pinned) show(el.dataset.room); });
  });
  if (canHover) [rooms, house].forEach(function (el) {
    el.addEventListener("mouseleave", function () { if (!pinned) show(null); });
  });

  // Towns light up outward from Oakley when the map scrolls into view.
  var map = $("night-map");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var towns = Array.prototype.slice.call(map.children), home = map.querySelector(".home");
    towns.forEach(function (t) {
      var dx = parseFloat(t.style.left) - parseFloat(home.style.left), dy = parseFloat(t.style.top) - parseFloat(home.style.top);
      t.style.transitionDelay = Math.round(Math.hypot(dx, dy / 2) * 26) + "ms";
    });
    map.classList.add("wait");
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { map.classList.remove("wait"); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(map);
  }

  // Message builder: fills in a text or an email. Nothing is sent or stored by this page.
  var fields = ["city", "device", "issue"].map($), text = $("send-text"), mail = $("send-email");
  var write = function () {
    var v = fields.map(function (f) { return f.value.trim(); });
    var body = "Hi Gem Infotech, I need some help.\nCity: " + v[0] + "\nDevice: " + v[1] + "\nWhat's happening: " + v[2];
    text.href = "sms:+19252337221?&body=" + encodeURIComponent(body);
    mail.href = "mailto:ahmed@thegeminfo.com?subject=" + encodeURIComponent("Service request" + (v[0] ? " in " + v[0] : "")) + "&body=" + encodeURIComponent(body);
  };
  fields.forEach(function (f) { f.addEventListener("input", write); });
  write();
})();
