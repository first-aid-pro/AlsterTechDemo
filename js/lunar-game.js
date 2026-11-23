(function () {
    const canvas = document.querySelector("#lunar-canvas");
    if (!canvas) {
        return;
    }

    const context = canvas.getContext("2d");
    const speedInput = document.querySelector("#lunar-speed");
    const angleInput = document.querySelector("#lunar-angle");
    const brakeInput = document.querySelector("#lunar-brake");
    const speedOutput = document.querySelector("#lunar-speed-value");
    const angleOutput = document.querySelector("#lunar-angle-value");
    const brakeOutput = document.querySelector("#lunar-brake-value");
    const status = document.querySelector("#lunar-status");
    const statusText = document.querySelector("#lunar-status-text");
    const timeOutput = document.querySelector("#lunar-time");
    const orbitOutput = document.querySelector("#lunar-orbit");
    const launchButton = document.querySelector("#lunar-launch");
    const resetButton = document.querySelector("#lunar-reset");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = Array.from({ length: 110 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: .4 + Math.random() * 1.5,
        alpha: .25 + Math.random() * .65
    }));

    let width = 0;
    let height = 0;
    let scale = 1;
    let earth = { x: 0, y: 0 };
    let moon = { x: 0, y: 0 };
    let earthRadius = 0;
    let moonRadius = 0;
    let earthGravity = 0;
    let moonGravity = 0;
    let rocket = null;
    let running = false;
    let outcome = "";
    let animationFrame;

    function resizeCanvas() {
        const bounds = canvas.getBoundingClientRect();
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        width = bounds.width;
        height = bounds.height;
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        scale = Math.min(width / 720, height / 420);
        earth = { x: width * .2, y: height * .52 };
        moon = { x: width * .8, y: height * .52 };
        earthRadius = 47 * scale;
        moonRadius = 20 * scale;
        earthGravity = 50000 * scale * scale * scale;
        moonGravity = 7000 * scale * scale * scale;
        resetSimulation();
    }

    function initialState() {
        const angle = Number(angleInput.value) * Math.PI / 180;
        return {
            x: earth.x + earthRadius + 4 * scale,
            y: earth.y,
            vx: Number(speedInput.value) * scale * Math.cos(angle),
            vy: Number(speedInput.value) * scale * Math.sin(angle),
            path: [],
            elapsed: 0,
            orbitAngle: null,
            orbitDistance: 0,
            burnApplied: false,
            passedMoon: false
        };
    }

    function setStatus(message, state) {
        statusText.textContent = message;
        status.dataset.state = state;
    }

    function updateOutputs() {
        speedOutput.value = Number(speedInput.value).toFixed(1).replace(".", ",");
        speedOutput.textContent = speedOutput.value;
        angleOutput.value = `${Number(angleInput.value).toLocaleString("de-DE")}°`;
        angleOutput.textContent = angleOutput.value;
        brakeOutput.value = Number(brakeInput.value).toFixed(1).replace(".", ",");
        brakeOutput.textContent = brakeOutput.value;
    }

    function resetSimulation() {
        running = false;
        outcome = "";
        rocket = initialState();
        setStatus("Rakete bereit", "ready");
        timeOutput.textContent = "00:00";
        orbitOutput.textContent = "0%";
        launchButton.disabled = false;
        launchButton.innerHTML = '<span aria-hidden="true">▶</span> Rakete starten';
    }

    function acceleration(x, y) {
        const earthDx = x - earth.x;
        const earthDy = y - earth.y;
        const moonDx = x - moon.x;
        const moonDy = y - moon.y;
        const earthRadiusSquared = Math.max(earthDx * earthDx + earthDy * earthDy, earthRadius * earthRadius * .8);
        const moonRadiusSquared = Math.max(moonDx * moonDx + moonDy * moonDy, moonRadius * moonRadius * .8);
        const earthFactor = -earthGravity / (earthRadiusSquared * Math.sqrt(earthRadiusSquared));
        const moonFactor = -moonGravity / (moonRadiusSquared * Math.sqrt(moonRadiusSquared));
        return {
            x: earthFactor * earthDx + moonFactor * moonDx,
            y: earthFactor * earthDy + moonFactor * moonDy
        };
    }

    function advance(state, step) {
        const firstAcceleration = acceleration(state.x, state.y);
        const nextX = state.x + state.vx * step + .5 * firstAcceleration.x * step * step;
        const nextY = state.y + state.vy * step + .5 * firstAcceleration.y * step * step;
        const nextAcceleration = acceleration(nextX, nextY);
        state.vx += .5 * (firstAcceleration.x + nextAcceleration.x) * step;
        state.vy += .5 * (firstAcceleration.y + nextAcceleration.y) * step;
        state.x = nextX;
        state.y = nextY;
    }

    function drawBody(body, radius, type) {
        const glow = context.createRadialGradient(body.x, body.y, radius * .55, body.x, body.y, radius * 2.4);
        glow.addColorStop(0, type === "earth" ? "rgba(54, 194, 216, .22)" : "rgba(221, 225, 214, .18)");
        glow.addColorStop(1, "rgba(20, 46, 72, 0)");
        context.fillStyle = glow;
        context.beginPath();
        context.arc(body.x, body.y, radius * 2.4, 0, Math.PI * 2);
        context.fill();

        const gradient = context.createRadialGradient(body.x - radius * .35, body.y - radius * .4, radius * .05, body.x, body.y, radius);
        if (type === "earth") {
            gradient.addColorStop(0, "#75d9cf");
            gradient.addColorStop(.58, "#258fa2");
            gradient.addColorStop(1, "#163962");
        } else {
            gradient.addColorStop(0, "#f1f0df");
            gradient.addColorStop(.7, "#a9b5b4");
            gradient.addColorStop(1, "#536578");
        }
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(body.x, body.y, radius, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = type === "earth" ? "rgba(149, 255, 215, .28)" : "rgba(43, 57, 70, .2)";
        for (let index = 0; index < 5; index += 1) {
            const craterAngle = index * 2.4 + (type === "earth" ? .2 : .8);
            const craterX = body.x + Math.cos(craterAngle) * radius * (type === "earth" ? .45 : .53);
            const craterY = body.y + Math.sin(craterAngle) * radius * .48;
            context.beginPath();
            context.ellipse(craterX, craterY, radius * .22, radius * .1, craterAngle, 0, Math.PI * 2);
            context.fill();
        }
    }

    function drawRocket() {
        const angle = Math.atan2(rocket.vy, rocket.vx);
        context.save();
        context.translate(rocket.x, rocket.y);
        context.rotate(angle);
        context.fillStyle = "#f4c078";
        context.beginPath();
        context.moveTo(12 * scale, 0);
        context.lineTo(-7 * scale, -5 * scale);
        context.lineTo(-4 * scale, 0);
        context.lineTo(-7 * scale, 5 * scale);
        context.closePath();
        context.fill();
        context.fillStyle = "#8ff1e0";
        context.fillRect(-13 * scale, -7 * scale, 6 * scale, 14 * scale);
        context.fillStyle = "rgba(255, 144, 82, .95)";
        context.beginPath();
        context.moveTo(-7 * scale, 0);
        context.lineTo(-17 * scale, -3 * scale);
        context.lineTo(-17 * scale, 3 * scale);
        context.closePath();
        context.fill();
        context.restore();
    }

    function draw() {
        context.clearRect(0, 0, width, height);
        const background = context.createLinearGradient(0, 0, width, height);
        background.addColorStop(0, "#050d1b");
        background.addColorStop(1, "#10243b");
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);

        stars.forEach(star => {
            context.globalAlpha = star.alpha;
            context.fillStyle = "#d9f6ff";
            context.beginPath();
            context.arc(star.x * width, star.y * height, star.size * scale, 0, Math.PI * 2);
            context.fill();
        });
        context.globalAlpha = 1;

        drawBody(earth, earthRadius, "earth");
        drawBody(moon, moonRadius, "moon");
        context.fillStyle = "#b8d2df";
        context.font = `700 ${Math.max(9, 11 * scale)}px system-ui, sans-serif`;
        context.textAlign = "center";
        context.fillText("ERDE", earth.x, earth.y + earthRadius + 20 * scale);
        context.fillText("MOND", moon.x, moon.y + moonRadius + 20 * scale);

        if (rocket.path.length > 1) {
            context.beginPath();
            context.moveTo(rocket.path[0].x, rocket.path[0].y);
            rocket.path.forEach(point => context.lineTo(point.x, point.y));
            context.strokeStyle = outcome === "success" ? "#f5c77e" : "#7fe6d4";
            context.globalAlpha = .78;
            context.lineWidth = 2 * scale;
            context.stroke();
            context.globalAlpha = 1;
        }

        if (running || !outcome) {
            drawRocket();
        }
        if (running) {
            updateFlight();
        }
        animationFrame = window.requestAnimationFrame(draw);
    }

    function finishFlight(result) {
        running = false;
        outcome = result;
        launchButton.disabled = false;
        launchButton.innerHTML = '<span aria-hidden="true">↻</span> Erneut versuchen';
        if (result === "success") {
            setStatus("Mondorbit erreicht – Mission erfüllt!", "success");
        } else {
            setStatus(result, "failure");
        }
    }

    function updateFlight() {
        const step = .012;
        const substeps = reducedMotion ? 3 : 6;
        for (let index = 0; index < substeps && running; index += 1) {
            advance(rocket, step);
            rocket.elapsed += step;
            rocket.path.push({ x: rocket.x, y: rocket.y });
            if (rocket.path.length > 2200) rocket.path.shift();

            const earthDistance = Math.hypot(rocket.x - earth.x, rocket.y - earth.y);
            const moonDx = rocket.x - moon.x;
            const moonDy = rocket.y - moon.y;
            const moonDistance = Math.hypot(moonDx, moonDy);

            if (!rocket.burnApplied && moonDistance <= moonRadius * 4.1) {
                const speed = Math.hypot(rocket.vx, rocket.vy);
                const brake = Number(brakeInput.value) * scale;
                const remainingSpeed = Math.max(0, speed - brake);
                if (speed > 0) {
                    rocket.vx *= remainingSpeed / speed;
                    rocket.vy *= remainingSpeed / speed;
                }
                rocket.burnApplied = true;
                rocket.orbitAngle = Math.atan2(moonDy, moonDx);
                setStatus("Bremsimpuls ausgeführt", "running");
            }

            if (rocket.burnApplied) {
                const currentAngle = Math.atan2(moonDy, moonDx);
                let angleChange = currentAngle - rocket.orbitAngle;
                if (angleChange > Math.PI) angleChange -= Math.PI * 2;
                if (angleChange < -Math.PI) angleChange += Math.PI * 2;
                rocket.orbitDistance += Math.abs(angleChange);
                rocket.orbitAngle = currentAngle;
                orbitOutput.textContent = `${Math.min(100, Math.floor(rocket.orbitDistance / (Math.PI * 2) * 100))}%`;

                if (moonDistance <= moonRadius + 2 * scale) {
                    finishFlight("Auf der Mondoberfläche aufgesetzt.");
                } else if (rocket.orbitDistance >= Math.PI * 2 && moonDistance <= moonRadius * 8) {
                    finishFlight("success");
                } else if (rocket.orbitDistance > .35 && moonDistance > moonRadius * 8) {
                    finishFlight("Umlaufbahn verlassen.");
                }
            } else if (moonDistance <= moonRadius + 2 * scale) {
                finishFlight("Auf der Mondoberfläche aufgesetzt.");
            } else if (moonDistance < moonRadius * 4.1) {
                rocket.passedMoon = true;
            } else if (rocket.passedMoon && moonDistance > moonRadius * 4.1) {
                finishFlight("Der Mond wurde passiert.");
            }

            if (running && earthDistance <= earthRadius + 2 * scale) {
                finishFlight("Zur Erde zurückgefallen.");
            } else if (running && (rocket.x < -width * .15 || rocket.x > width * 1.15 || rocket.y < -height * .2 || rocket.y > height * 1.2)) {
                finishFlight("Die Rakete hat das Flugfeld verlassen.");
            } else if (running && rocket.elapsed > 90) {
                finishFlight("Flugzeit überschritten.");
            }
        }

        const seconds = Math.floor(rocket.elapsed);
        timeOutput.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    }

    function launch() {
        resetSimulation();
        rocket = initialState();
        running = true;
        setStatus("Rakete im Flug …", "running");
        launchButton.disabled = true;
    }

    [speedInput, angleInput, brakeInput].forEach(input => {
        input.addEventListener("input", () => {
            updateOutputs();
            if (!running) resetSimulation();
        });
    });
    launchButton.addEventListener("click", launch);
    resetButton.addEventListener("click", resetSimulation);
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("beforeunload", () => window.cancelAnimationFrame(animationFrame), { once: true });

    updateOutputs();
    resizeCanvas();
    draw();
})();
