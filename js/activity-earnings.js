(function () {
  "use strict";

  function calculate(payout, expenses, minutes, repeatable) {
    var net = payout - expenses;
    return {
      net: net,
      hourly: repeatable ? net * 60 / minutes : null
    };
  }

  function start() {
    var id = function (name) {
      return document.getElementById(name);
    };

    var form = id("activity-form");
    if (!form) return;

    var business = id("roi-business-mode");
    var activity = id("roi-activity-mode");
    var businessButton = id("roi-business-button");
    var activityButton = id("activity-calculator");
    var error = id("activity-error");
    var net = id("activity-net");
    var hourly = id("activity-hourly");

    var formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    });

    function recalculate() {
      var payout = form.elements.namedItem("payout");
      var expenses = form.elements.namedItem("expenses");
      var minutes = form.elements.namedItem("minutes");

      if (![payout, expenses, minutes].every(function (input) {
        return input.value.trim() !== "" &&
          Number.isFinite(input.valueAsNumber) &&
          input.validity.valid;
      })) {
        error.textContent =
          "Enter valid amounts and a duration of at least 0.01 minutes.";
        net.textContent = hourly.textContent = "-";
        return;
      }

      error.textContent = "";

      var result = calculate(
        payout.valueAsNumber,
        expenses.valueAsNumber,
        minutes.valueAsNumber,
        form.elements.namedItem("repeatable").checked
      );

      net.textContent = formatter.format(result.net);
      hourly.textContent = result.hourly === null
        ? "N/A (one-time)"
        : formatter.format(result.hourly);
    }

    function showMode(isActivity) {
      business.hidden = isActivity;
      activity.hidden = !isActivity;

      businessButton.setAttribute(
        "aria-pressed", String(!isActivity)
      );

      activityButton.setAttribute(
        "aria-pressed", String(isActivity)
      );
    }

    function fromHash() {
      showMode(window.location.hash === "#activity-calculator");
    }

    businessButton.addEventListener("click", function () {
      showMode(false);
    });

    activityButton.addEventListener("click", function () {
      showMode(true);
    });

    form.addEventListener("input", recalculate);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      recalculate();
    });

    id("activity-reset").addEventListener("click", function () {
      form.reset();
      recalculate();
    });

    window.addEventListener("hashchange", fromHash);

    id("roi-mode-switch").hidden = false;

    fromHash();
    recalculate();

    if (window.location.hash === "#activity-calculator") {
      id("roi-calculator").scrollIntoView();
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start);
    } else {
      start();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {calculate: calculate};
  }
})();
