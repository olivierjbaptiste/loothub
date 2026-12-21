/* LootHub location directory. Visits are independent of game completion. */
(function () {
    "use strict";

    var controls = document.getElementById("location-controls");
    if (!controls) return;

    var cards = Array.from(document.querySelectorAll(".location-card"));
    var search = document.getElementById("location-search");
    var category = document.getElementById("location-category");
    var unvisited = document.getElementById("location-unvisited");
    var progress = document.getElementById("location-progress");
    var bar = document.getElementById("location-bar");
    var count = document.getElementById("location-count");
    var empty = document.getElementById("location-empty");
    var storage = document.getElementById("location-storage");

    var key = "loothub-location-visits-v1";
    var visited = new Set();
    var persistent = true;

    try {
        var saved = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(saved)) {
            cards.forEach(function (card) {
                if (saved.indexOf(card.dataset.id) !== -1) {
                    visited.add(card.dataset.id);
                }
            });
        }
        localStorage.setItem(key, JSON.stringify(Array.from(visited)));
    } catch (error) {
        persistent = false;
    }

    function storageMessage() {
        storage.textContent = persistent
            ? "Progress is saved in this browser."
            : "Browser storage is unavailable. Progress may be lost after refreshing.";
    }

    function save() {
        try {
            localStorage.setItem(key, JSON.stringify(Array.from(visited)));
            persistent = true;
        } catch (error) {
            persistent = false;
        }
        storageMessage();
    }

    function render() {
        var words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        var shown = 0;

        cards.forEach(function (card) {
            var id = card.dataset.id;
            var done = visited.has(id);
            var matchesCategory = category.value === "all" ||
                category.value === card.dataset.category;
            var searchable = card.textContent.toLowerCase();

            var matchesSearch = words.every(function (word) {
                return searchable.indexOf(word) !== -1;
            });

            var visible = matchesCategory && matchesSearch &&
                (!unvisited.checked || !done);

            card.hidden = !visible;
            card.classList.toggle("visited", done);
            card.querySelector('input[type="checkbox"]').checked = done;

            if (visible) shown++;
        });

        progress.textContent = visited.size + " of " + cards.length +
            " reference locations visited";

        bar.max = cards.length;
        bar.value = visited.size;

        count.textContent = shown + " of " + cards.length + " locations shown";
        empty.hidden = shown !== 0;
    }

    cards.forEach(function (card) {
        var label = card.querySelector(".location-visit");
        var checkbox = label.querySelector("input");

        label.hidden = false;

        checkbox.addEventListener("change", function () {
            if (checkbox.checked) {
                visited.add(card.dataset.id);
            } else {
                visited.delete(card.dataset.id);
            }

            save();
            render();
        });
    });

    search.addEventListener("input", render);
    category.addEventListener("change", render);
    unvisited.addEventListener("change", render);

    document.getElementById("location-reset")
        .addEventListener("click", function () {
            if (!window.confirm("Reset all visited locations?")) return;

            visited.clear();
            save();
            render();
        });

    controls.hidden = false;
    storageMessage();
    render();
})();