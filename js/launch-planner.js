/* LootHub: browser-based gameplay planner and edition comparison. */
(function () {
    "use strict";

    function byId(id) {
        return document.getElementById(id);
    }

    function read(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch (_) {
            return null;
        }
    }

    function startSession() {
        var panel = byId("session-panel");
        if (!panel) return;

        var key = "loothub.sessionPlanner.v1";
        var mode = byId("session-mode");
        var length = byId("session-length");
        var target = byId("session-target");
        var allowed = ["15", "30", "45", "60", "90", "120", "180", "240"];

        var config = {
            story: {
                link: "gameplay.html",
                label: "Open walkthrough guides",
                tasks: [
                    ["Choose a story objective", "Identify the next available mission."],
                    ["Prepare for the mission", "Review your current save and equipment."],
                    ["Work toward the objective", "Allow time for travel and retries."],
                    ["Review story progress", "Record what remains unfinished."],
                    ["Save and conclude", "Save or verify progress when the game permits."]
                ]
            },
            money: {
                link: "businesses.html#activity-calculator",
                label: "Open earnings calculator",
                tasks: [
                    ["Record your starting balance", "Use your actual in-game cash."],
                    ["Choose an available activity", "Set a personal earnings target."],
                    ["Complete your planned activities", "Record expenses and elapsed time."],
                    ["Calculate net earnings", "Compare the ending and starting balances."],
                    ["Save and conclude", "Record your result for next time."]
                ]
            },
            explore: {
                link: "map.html",
                label: "Open location directory",
                tasks: [
                    ["Select a region", "Choose a manageable area to explore."],
                    ["Group destinations", "Check the in-game map."],
                    ["Visit your chosen locations", "Adjust your route as necessary."],
                    ["Record your visits", "Update the location directory."],
                    ["Save and conclude", "Note the next area you want to visit."]
                ]
            },
            completion: {
                link: "checklist.html",
                label: "Open completion tracker",
                tasks: [
                    ["Review outstanding objectives", "Identify what your game still requires."],
                    ["Choose a completion target", "Focus on one manageable objective."],
                    ["Work toward your target", "Record your actual game totals."],
                    ["Update the completion tracker", "Enter confirmed progress."],
                    ["Save and conclude", "Review remaining objectives."]
                ]
            }
        };

        var stored = read(key);

        if (!stored || typeof stored !== "object") {
            stored = {};
        }

        var state = {
            mode: Object.keys(config).includes(stored.mode) ? stored.mode : "story",
            length: allowed.includes(stored.length) ? stored.length : "60",
            plans: {}
        };

        Object.keys(config).forEach(function (name) {
            var previous = stored.plans && stored.plans[name];
            state.plans[name] = {
                target: previous && typeof previous.target === "string"
                    ? previous.target.slice(0, 160) : "",
                done: config[name].tasks.map(function (_, i) {
                    return !!(previous && Array.isArray(previous.done) &&
                        previous.done[i] === true);
                })
            };
        });

        function save() {
            try {
                localStorage.setItem(key, JSON.stringify(state));
                byId("session-save-note").textContent =
                    "Your objectives and checklist progress are saved in this browser.";
            } catch (_) {
                byId("session-save-note").textContent =
                    "Browser storage is unavailable. Progress may be lost after refreshing.";
            }
        }

        function drawTime() {
            var total = Number(state.length);
            var reserve = Math.min(15, Math.max(5, Math.round(total / 50) * 5));

            byId("session-prep").textContent = reserve + " min";
            byId("session-play").textContent = (total - reserve * 2) + " min";
            byId("session-wrap").textContent = reserve + " min";
        }

        function drawProgress() {
            var done = state.plans[state.mode].done;
            var n = done.filter(Boolean).length;
            var percent = Math.round(n / done.length * 100);

            byId("session-progress-text").textContent =
                n + " of " + done.length + " steps done";

            byId("session-percent").textContent = percent + "%";
            byId("session-progress").style.width = percent + "%";
            byId("session-progressbar")
                .setAttribute("aria-valuenow", String(percent));
        }

        function drawTasks() {
            var current = config[state.mode];
            var box = byId("session-tasks");

            box.replaceChildren();

            current.tasks.forEach(function (task, index) {
                var label = document.createElement("label");
                label.className = "planner-task";

                var cb = document.createElement("input");
                cb.type = "checkbox";
                cb.checked = state.plans[state.mode].done[index];

                var copy = document.createElement("span");
                var title = document.createElement("strong");
                var description = document.createElement("small");

                title.textContent = task[0];
                description.textContent = task[1];

                copy.appendChild(title);
                copy.appendChild(description);
                label.appendChild(cb);
                label.appendChild(copy);
                box.appendChild(label);

                cb.addEventListener("change", function () {
                    state.plans[state.mode].done[index] = cb.checked;
                    save();
                    drawProgress();
                });
            });

            byId("session-guide").href = current.link;
            byId("session-guide").textContent = current.label;

            drawProgress();
        }

        mode.value = state.mode;
        length.value = state.length;
        target.value = state.plans[state.mode].target;

        mode.addEventListener("change", function () {
            state.mode = mode.value;
            target.value = state.plans[state.mode].target;
            drawTasks();
            save();
        });

        length.addEventListener("change", function () {
            state.length = length.value;
            drawTime();
            save();
        });

        target.addEventListener("input", function () {
            state.plans[state.mode].target = target.value;
            save();
        });

        byId("session-reset").addEventListener("click", function () {
            if (!window.confirm("Reset this session checklist?")) return;

            state.plans[state.mode].done =
                config[state.mode].tasks.map(function () { return false; });

            drawTasks();
            save();
        });

        panel.hidden = false;

        drawTime();
        drawTasks();
        save();
    }

    function startBuyer() {
        var panel = byId("buy-panel");
        if (!panel) return;

        var key = "loothub.editionSelector.v2";
        var old = read(key) || read("loothub.launchPlanner.v1") || {};

        var platform = byId("buy-platform");
        var edition = byId("buy-edition");
        var format = byId("buy-format");

        platform.value = old.platform === "xbox" ? "xbox" : "ps5";
        edition.value = old.edition === "ultimate" ? "ultimate" : "standard";
        format.value = old.format === "code" ? "code" : "digital";

        function draw() {
            var ultimate = edition.value === "ultimate";
            var xbox = platform.value === "xbox";

            if (ultimate && format.value === "code") {
                format.value = "digital";
            }

            format.querySelector('option[value="code"]').disabled = ultimate;

            var price = ultimate ? "$99.99" : "$79.99";
            byId("buy-price").textContent = price;

            byId("buy-choice").textContent =
                (xbox ? "Xbox Series X|S" : "PS5") + " - " +
                (ultimate ? "Ultimate" : "Standard") + " - " +
                (format.value === "code" ? "Code in box" : "Digital");

            byId("buy-note").textContent = format.value === "code"
                ? "Box contains a download code, not a disc."
                : "Download through your console storefront.";

            var warning = byId("buy-warning");
            warning.hidden = !ultimate;
            warning.textContent = ultimate
                ? "Ultimate Edition is available digitally only."
                : "";

            var link = byId("buy-store");

            link.href = xbox
                ? (ultimate
                    ? "https://www.xbox.com/en-US/games/store/-/9PN8DW2WTFF8"
                    : "https://www.xbox.com/en-us/games/store/grand-theft-auto-vi/9nl3wwnzlzzn")
                : "https://store.playstation.com/en-us/concept/10000730/";

            link.textContent = xbox
                ? "Check Xbox Store"
                : "Check PlayStation Store";

            try {
                localStorage.setItem(key, JSON.stringify({
                    platform: platform.value,
                    edition: edition.value,
                    format: format.value
                }));
            } catch (_) {}
        }

        [platform, edition, format].forEach(function (select) {
            select.addEventListener("change", draw);
        });

        panel.hidden = false;
        draw();
    }

    startSession();
    startBuyer();
})();