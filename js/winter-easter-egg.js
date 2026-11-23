(function () {
    const storageKey = "alstertech-winter-mode";
    const logo = document.querySelector(".home-navbar .logo");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let logoClicks = 0;
    let clickTimer;

    function createWinterUi() {
        if (document.querySelector(".winter-layer")) {
            return;
        }

        const layer = document.createElement("div");
        layer.className = "winter-layer";
        layer.setAttribute("aria-label", "Winterdekoration");
        layer.innerHTML = `
            <div class="snowfall" aria-hidden="true">
                <div class="snow-lane snow-lane-left"></div>
                <div class="snow-lane snow-lane-right"></div>
            </div>
            <button class="snowman" type="button" aria-label="Schneemann anklicken">
                <span class="snowman-hat"></span>
                <span class="snowman-face">• •</span>
                <span class="snowman-scarf"></span>
                <span class="snowman-buttons">•<br>•</span>
                <span class="snowman-message" role="status">Frohe Winterzeit!</span>
            </button>
            <button class="winter-toggle" type="button" aria-label="Wintermodus ausschalten" title="Wintermodus ausschalten">❄</button>
        `;
        document.body.append(layer);

        layer.querySelectorAll(".snow-lane").forEach(lane => {
            const flakes = reducedMotion ? 10 : 30;
            for (let index = 0; index < flakes; index += 1) {
                const flake = document.createElement("i");
                flake.textContent = Math.random() > 0.7 ? "✦" : "●";
                flake.style.left = `${Math.random() * 100}%`;
                flake.style.animationDelay = `${Math.random() * -10}s`;
                flake.style.animationDuration = `${5 + Math.random() * 6}s`;
                flake.style.fontSize = `${7 + Math.random() * 13}px`;
                lane.append(flake);
            }
        });

        layer.querySelector(".snowman").addEventListener("click", () => {
            const messages = ["Frohe Winterzeit!", "Du hast den Schneemann gefunden!", "Schnee + Mathe = AlsterTech-Magie!"];
            const message = layer.querySelector(".snowman-message");
            const nextMessage = (Number(message.dataset.index || 0) + 1) % messages.length;
            message.dataset.index = nextMessage;
            message.textContent = messages[nextMessage];
            message.classList.remove("is-visible");
            window.setTimeout(() => message.classList.add("is-visible"), 20);
        });

        layer.querySelector(".winter-toggle").addEventListener("click", () => {
            localStorage.removeItem(storageKey);
            layer.remove();
        });
    }

    function openMathChallenge() {
        if (document.querySelector(".winter-challenge")) {
            return;
        }

        const dialog = document.createElement("div");
        dialog.className = "winter-challenge";
        dialog.innerHTML = `
            <div class="winter-challenge-card" role="dialog" aria-modal="true" aria-labelledby="winter-title">
                <button class="winter-close" type="button" aria-label="Schließen">×</button>
                <span class="winter-badge">Geheimes Winter-Easter-Egg</span>
                <h2 id="winter-title">Eine kleine Kopfnuss</h2>
                <p>Beweise, dass du bereit für den Wintermodus bist:</p>
                <strong>Was ist 7 × 8 − 6?</strong>
                <form>
                    <label for="winter-answer">Deine Antwort</label>
                    <input id="winter-answer" inputmode="numeric" autocomplete="off" required>
                    <button class="knowledge-cta" type="submit">Winter aktivieren <span aria-hidden="true">→</span></button>
                    <p class="winter-error" role="alert"></p>
                </form>
            </div>
        `;
        document.body.append(dialog);
        const input = dialog.querySelector("input");
        input.focus();

        const close = () => dialog.remove();
        const activateWinter = () => {
            localStorage.setItem(storageKey, "active");
            close();
            createWinterUi();
        };
        dialog.querySelector(".winter-close").addEventListener("click", close);
        dialog.addEventListener("click", event => {
            if (event.target === dialog) {
                close();
            }
        });
        dialog.querySelector("form").addEventListener("submit", event => {
            event.preventDefault();
            const error = dialog.querySelector(".winter-error");
            if (input.value.trim() === "50") {
                showScaleJourney(dialog, activateWinter);
            } else {
                error.textContent = "Noch nicht ganz – versuche es noch einmal.";
                input.select();
            }
        });
    }

    function showScaleJourney(dialog, activateWinter) {
        const card = dialog.querySelector(".winter-challenge-card");
        card.classList.add("scale-journey-card");
        card.innerHTML = `
            <div class="scale-journey" role="status" aria-live="polite">
                <span class="winter-badge">AlsterTech · Größenreise</span>
                <h2 class="scale-title">Die Elektronenkanone startet</h2>
                <p class="scale-caption">Ein winziges Teilchen. Ein riesiger Weg.</p>
                <div class="scale-scene" data-stage="particle" aria-hidden="true">
                    <div class="scale-stars"></div>
                    <div class="electron-cannon">
                        <span class="cannon-label">e⁻</span>
                        <span class="cannon-barrel"></span>
                        <span class="cannon-body"></span>
                        <span class="cannon-base"></span>
                    </div>
                    <span class="electron-beam"></span>
                    <div class="scale-object"><span class="scale-symbol">e⁻</span></div>
                    <span class="scale-orbit scale-orbit-one"></span>
                    <span class="scale-orbit scale-orbit-two"></span>
                </div>
                <div class="scale-ruler"><span class="scale-step is-current">Teilchen</span><span class="scale-step">Atom</span><span class="scale-step">Mensch</span><span class="scale-step">Erde</span><span class="scale-step">Universum</span></div>
                <button class="scale-skip" type="button">Reise überspringen</button>
            </div>
        `;

        const scene = card.querySelector(".scale-scene");
        const title = card.querySelector(".scale-title");
        const caption = card.querySelector(".scale-caption");
        const steps = [...card.querySelectorAll(".scale-step")];
        const stages = [
            { name: "particle", title: "Ein Elektron: kaum vorstellbar klein.", caption: "Die Kanone schickt das Teilchen auf seine Reise." },
            { name: "atom", title: "Vom Teilchen zum Atom.", caption: "Aus winzigen Bausteinen entsteht Materie." },
            { name: "human", title: "Weiter zur Welt, die wir kennen.", caption: "Viele Größenordnungen liegen dazwischen." },
            { name: "earth", title: "Unser Planet wird zum Maßstab.", caption: "Und selbst die Erde ist nur ein Anfang." },
            { name: "universe", title: "Bis zu den Grenzen des Universums.", caption: "Vom Kleinsten zum Größten – ganz schön beeindruckend." }
        ];
        let stageIndex = 0;
        const showStage = () => {
            const stage = stages[stageIndex];
            scene.dataset.stage = stage.name;
            title.textContent = stage.title;
            caption.textContent = stage.caption;
            steps.forEach((step, index) => step.classList.toggle("is-current", index === stageIndex));
            stageIndex += 1;
            if (stageIndex < stages.length) {
                window.setTimeout(showStage, reducedMotion ? 850 : 1450);
            } else {
                window.setTimeout(activateWinter, reducedMotion ? 850 : 1750);
            }
        };

        card.querySelector(".scale-skip").addEventListener("click", activateWinter);
        window.setTimeout(showStage, reducedMotion ? 400 : 800);
    }

    if (logo) {
        logo.addEventListener("click", event => {
            event.preventDefault();
            logoClicks += 1;
            window.clearTimeout(clickTimer);
            clickTimer = window.setTimeout(() => {
                if (logoClicks > 0 && logoClicks < 5) {
                    window.location.href = logo.href;
                }
                logoClicks = 0;
            }, 2500);
            if (logoClicks >= 5) {
                logoClicks = 0;
                openMathChallenge();
            }
        });
    }

    if (localStorage.getItem(storageKey) === "active") {
        createWinterUi();
    }
})();
