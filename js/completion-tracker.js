(function () {
  "use strict";

  function start() {
    var panel = document.getElementById("completion-tracker");
    if (!panel) return;

    var key = "loothub-completion-v1";
    var inputs = Array.from(panel.querySelectorAll("[data-progress]"));
    var groups = Array.from(panel.querySelectorAll(".completion-group"));
    var filter = document.getElementById("completion-unfinished");
    var reset = document.getElementById("completion-reset");
    var storage = document.getElementById("completion-storage");
    var summary = document.getElementById("completion-summary");
    var bar = document.getElementById("completion-progress");

    function valueFor(input) {
      if (input.type === "checkbox") return input.checked ? 1 : 0;
      var n = Number(input.value);
      return Number.isFinite(n)
        ? Math.max(0, Math.min(Number(input.dataset.target), Math.floor(n)))
        : 0;
    }

    function finished(input) {
      return valueFor(input) >= Number(input.dataset.target);
    }

    function save() {
      var values = {};

      inputs.forEach(function (input) {
        values[input.id] = valueFor(input);
      });

      try {
        localStorage.setItem(key, JSON.stringify(values));
        storage.textContent = "Progress saved in this browser.";
      } catch (error) {
        storage.textContent = "Browser storage unavailable. Progress may be lost when you reload.";
      }
    }

    function update(shouldSave) {
      var completed = inputs.filter(finished).length;

      summary.textContent = completed + " of " + inputs.length +
        " objectives completed";

      bar.max = inputs.length;
      bar.value = completed;

      inputs.forEach(function (input) {
        var row = input.closest(".completion-row");
        var done = finished(input);
        row.classList.toggle("is-complete", done);
        row.hidden = filter.checked && done;
      });

      groups.forEach(function (group) {
        var fields = Array.from(group.querySelectorAll("[data-progress]"));
        group.querySelector("[data-group-count]").textContent =
          fields.filter(finished).length + "/" + fields.length;
      });

      if (shouldSave) save();
    }

    var previous = {};

    try {
      previous = JSON.parse(localStorage.getItem(key) || "{}") || {};
    } catch (error) {
      previous = {};
    }

    inputs.forEach(function (input) {
      if (input.type === "checkbox") {
        input.checked = Number(previous[input.id]) >= 1;
      } else {
        input.value = previous[input.id] || 0;
        input.value = valueFor(input);
      }

      input.disabled = false;

      input.addEventListener("input", function () {
        update(true);
      });

      input.addEventListener("change", function () {
        if (input.type !== "checkbox") {
          input.value = valueFor(input);
        }
        update(true);
      });
    });

    filter.disabled = false;
    reset.disabled = false;

    filter.addEventListener("change", function () {
      update(false);
    });

    reset.addEventListener("click", function () {
      if (!window.confirm("Reset all LootHub completion progress?")) return;

      inputs.forEach(function (input) {
        if (input.type === "checkbox") input.checked = false;
        else input.value = 0;
      });

      filter.checked = false;
      update(true);
    });

    update(true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
