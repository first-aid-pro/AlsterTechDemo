(function () {
    const storageKey = "alstertech-winter-mode";
    const logo = document.querySelector(".home-navbar .logo");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let logoClicks = 0;
    let clickTimer;
    let sleighTimer;

    function createWinterUi() {
        if (document.querySelector(".winter-layer")) {
            return;
        }

        const layer = document.createElement("div");
        layer.className = "winter-layer";
        layer.setAttribute("aria-label", "Winterdekoration");
        layer.innerHTML = `
            <div class="snowfall" aria-hidden="true">
                <div class="snow-field"></div>
            </div>
            <div class="snow-ground" aria-hidden="true"></div>
            <div class="winter-flyby" aria-hidden="true"></div>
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

        const snowField = layer.querySelector(".snow-field");
        const flakes = reducedMotion ? 36 : 110;
        for (let index = 0; index < flakes; index += 1) {
            const flake = document.createElement("i");
            flake.textContent = Math.random() > 0.84 ? "✦" : "●";
            flake.style.left = `${Math.random() * 100}%`;
            flake.style.animationDelay = `${Math.random() * -12}s`;
            flake.style.animationDuration = `${6 + Math.random() * 9}s`;
            flake.style.fontSize = `${5 + Math.random() * 10}px`;
            flake.style.opacity = `${0.3 + Math.random() * 0.45}`;
            snowField.append(flake);
        }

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
            window.clearTimeout(sleighTimer);
            layer.remove();
        });

        if (!reducedMotion) {
            scheduleSleigh(layer);
        }
    }

    function scheduleSleigh(layer) {
        sleighTimer = window.setTimeout(() => {
            if (!layer.isConnected) {
                return;
            }

            const flyby = layer.querySelector(".winter-flyby");
            const visitor = Math.random() > 0.5 ? "🎅" : "🧝";
            flyby.innerHTML = `
                <span class="flyby-sparkles">✦　·　✧</span>
                <span class="flyby-reindeer">🦌　🦌</span>
                <span class="flyby-sleigh">🛷<b>${visitor}</b></span>
                <span class="flyby-sparkles">✧　·　✦</span>
            `;
            flyby.classList.remove("is-flying");
            flyby.classList.toggle("is-santa-flying-left", visitor === "🎅");
            flyby.style.top = `${24 + Math.random() * 105}px`;
            flyby.style.setProperty("--flyby-duration", `${8 + Math.random() * 4}s`);
            void flyby.offsetWidth;
            flyby.classList.add("is-flying");
            flyby.addEventListener("animationend", () => {
                flyby.classList.remove("is-flying");
                flyby.replaceChildren();
            }, { once: true });

            scheduleSleigh(layer);
        }, 14000 + Math.random() * 16000);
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
                <button class="scale-skip" type="button">Weiter zum Winter</button>
            </div>
        `;

        const scene = card.querySelector(".scale-scene");
        const title = card.querySelector(".scale-title");
        const caption = card.querySelector(".scale-caption");
        const steps = [...card.querySelectorAll(".scale-step")];
        const skipButton = card.querySelector(".scale-skip");
        let finished = false;
        let timer;
        const stages = [
            { name: "particle", title: "Ein Elektron: kaum vorstellbar klein.", caption: "Die Kanone schickt das Teilchen auf seine Reise." },
            { name: "atom", title: "Vom Teilchen zum Atom.", caption: "Aus winzigen Bausteinen entsteht Materie." },
            { name: "human", title: "Weiter zur Welt, die wir kennen.", caption: "Viele Größenordnungen liegen dazwischen." },
            { name: "earth", title: "Unser Planet wird zum Maßstab.", caption: "Und selbst die Erde ist nur ein Anfang." },
            { name: "universe", title: "Bis zu den Grenzen des Universums.", caption: "Vom Kleinsten zum Größten – ganz schön beeindruckend." }
        ];
        let stageIndex = 0;
        const finishJourney = () => {
            if (finished) {
                return;
            }
            finished = true;
            window.clearTimeout(timer);
            scene.dataset.stage = "snowflake";
            steps.forEach(step => step.classList.remove("is-current"));
            card.querySelector(".scale-ruler").hidden = true;
            card.classList.add("winter-finale-card");
            title.textContent = "Und jetzt reicht es mit Physik …";
            caption.textContent = "… frohen kommenden Winter!";
            const snowman = document.createElement("div");
            snowman.className = "finale-snowman";
            snowman.setAttribute("aria-hidden", "true");
            snowman.innerHTML = `
                <span class="finale-flake">❄</span>
                <span class="finale-snowball finale-snowball-bottom"></span>
                <span class="finale-snowball finale-snowball-top"></span>
                <span class="finale-snowman-hat"></span>
                <span class="finale-snowman-face">• •</span>
                <span class="finale-snowman-scarf"></span>
                <span class="finale-snowman-buttons">•<br>•</span>
                <span class="finale-sled"><i></i><i></i><b></b></span>
            `;
            scene.append(snowman);
            window.requestAnimationFrame(() => snowman.classList.add("is-forming"));
            timer = window.setTimeout(() => {
                snowman.classList.add("is-sliding");
                timer = window.setTimeout(activateWinter, reducedMotion ? 400 : 1700);
            }, reducedMotion ? 500 : 3000);
        };
        const showStage = () => {
            if (finished) {
                return;
            }
            const stage = stages[stageIndex];
            scene.dataset.stage = stage.name;
            title.textContent = stage.title;
            caption.textContent = stage.caption;
            steps.forEach((step, index) => step.classList.toggle("is-current", index === stageIndex));
            stageIndex += 1;
            if (stageIndex < stages.length) {
                timer = window.setTimeout(showStage, reducedMotion ? 850 : 1450);
            } else {
                timer = window.setTimeout(finishJourney, reducedMotion ? 850 : 1750);
            }
        };

        skipButton.addEventListener("click", finishJourney);
        timer = window.setTimeout(showStage, reducedMotion ? 400 : 800);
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
