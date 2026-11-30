(function () {
    const partButtons = Array.from(document.querySelectorAll(".part-button"));
    const partOrder = ["magnet", "diaphragm", "cushion"];
    const repairStatus = document.querySelector("#repair-status");
    const repairFeedback = document.querySelector("#repair-feedback");
    let nextPart = 0;

    function assemblePart(part) {
        if (part === "diaphragm") {
            document.querySelector(".diaphragm-assembly").dataset.assembled = "true";
            document.querySelector(".voice-coil").dataset.assembled = "true";
            return;
        }
        if (part === "cushion") {
            document.querySelector(".ear-cushion").dataset.assembled = "true";
            return;
        }
        document.querySelector(".permanent-magnet").dataset.assembled = "true";
    }

    partButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            if (button.dataset.part !== partOrder[nextPart]) return;

            button.disabled = true;
            button.classList.add("is-installed");
            button.querySelector(".part-check").textContent = "✓";
            assemblePart(button.dataset.part);
            nextPart += 1;

            if (nextPart < partButtons.length) {
                repairStatus.textContent = `Bauteil ${nextPart} von ${partButtons.length} eingesetzt`;
                partButtons[nextPart].disabled = false;
                repairFeedback.textContent = nextPart === 1
                    ? "Der Magnet sitzt. Setze jetzt die Membran mit der befestigten Kupferspule ein."
                    : "Membran und Spule sitzen. Setze zum Schluss das Ohrpolster auf.";
                return;
            }

            repairStatus.textContent = "Kopfhörer zusammengebaut";
            repairStatus.dataset.state = "success";
            repairFeedback.textContent = "Fertig! Alle Bauteile sitzen an ihrem Platz.";
        });
    });
}());
