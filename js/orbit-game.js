(function () {
    const canvas = document.querySelector("#orbit-canvas");
    if (!canvas) {
        return;
    }

    const context = canvas.getContext("2d");
    const speedInput = document.querySelector("#orbit-speed");
    const angleInput = document.querySelector("#orbit-angle");
    const speedOutput = document.querySelector("#orbit-speed-value");
    const angleOutput = document.querySelector("#orbit-angle-value");
    const statusText = document.querySelector("#orbit-status-text");
    const status = document.querySelector("#orbit-status");
    const timeOutput = document.querySelector("#orbit-time");
    const lapsOutput = document.querySelector("#orbit-laps");
    const launchButton = document.querySelector("#orbit-launch");
    const resetButton = document.querySelector("#orbit-reset");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = Array.from({ length: 95 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: .4 + Math.random() * 1.5,
        alpha: .25 + Math.random() * .65
    }));

    let width = 0;
    let height = 0;
    let scale = 1;
    let planetRadius = 70;
    let launchRadius = 150;
    let gravity = 2300;
    let probe = null;
    let cachedForecast = [];
    let running = false;
    let result = "";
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
        planetRadius = 69 * scale;
        launchRadius = planetRadius + 76 * scale;
        gravity = 36800 * scale * scale * scale;
        resetSimulation();
    }

    function initialState() {
        const speed = Number(speedInput.value) * 4 * scale;
        const angle = Number(angleInput.value) * Math.PI / 180;
        return {
            x: width / 2,
            y: height / 2 - launchRadius,
            vx: speed * Math.cos(angle),
            vy: speed * Math.sin(angle),
            angle: -Math.PI / 2,
            distance: 0,
            elapsed: 0,
            path: []
        };
    }

    function updateOutputs() {
        speedOutput.value = Number(speedInput.value).toFixed(2).replace(".", ",");
        speedOutput.textContent = speedOutput.value;
        angleOutput.value = `${angleInput.value}°`;
        angleOutput.textContent = angleOutput.value;
    }

    function setStatus(message, state) {
        statusText.textContent = message;
        status.dataset.state = state;
    }

    function resetSimulation() {
        running = false;
        result = "";
        probe = initialState();
        cachedForecast = forecastPath();
        setStatus("Bereit zum Start", "ready");
        timeOutput.textContent = "00:00";
        lapsOutput.textContent = "0%";
        launchButton.disabled = false;
        launchButton.innerHTML = '<span aria-hidden="true">▶</span> Sonde starten';
    }

    function acceleration(x, y) {
        const radiusSquared = x * x + y * y;
        const factor = -gravity / (radiusSquared * Math.sqrt(radiusSquared));
        return { x: factor * x, y: factor * y };
    }

    function advance(state, step) {
        const firstAcceleration = acceleration(state.x - width / 2, state.y - height / 2);
        const nextX = state.x + state.vx * step + .5 * firstAcceleration.x * step * step;
        const nextY = state.y + state.vy * step + .5 * firstAcceleration.y * step * step;
        const nextAcceleration = acceleration(nextX - width / 2, nextY - height / 2);
        state.vx += .5 * (firstAcceleration.x + nextAcceleration.x) * step;
        state.vy += .5 * (firstAcceleration.y + nextAcceleration.y) * step;
        state.x = nextX;
        state.y = nextY;
    }

    function forecastPath() {
        if (running || result) {
            return [];
        }
        const forecast = initialState();
        const points = [];
        for (let index = 0; index < 1050; index += 1) {
            advance(forecast, .055);
            const dx = forecast.x - width / 2;
            const dy = forecast.y - height / 2;
            const radius = Math.hypot(dx, dy);
            points.push({ x: forecast.x, y: forecast.y });
            if (radius < planetRadius + 3 || radius > Math.min(width, height) * .49) {
                break;
            }
        }
        return points;
    }

    function drawPlanet(centerX, centerY) {
        const glow = context.createRadialGradient(centerX, centerY, planetRadius * .5, centerX, centerY, planetRadius * 1.9);
        glow.addColorStop(0, "rgba(42, 211, 210, .24)");
        glow.addColorStop(1, "rgba(42, 211, 210, 0)");
        context.fillStyle = glow;
        context.beginPath();
        context.arc(centerX, centerY, planetRadius * 1.9, 0, Math.PI * 2);
        context.fill();

        const planet = context.createRadialGradient(centerX - planetRadius * .35, centerY - planetRadius * .4, planetRadius * .08, centerX, centerY, planetRadius);
        planet.addColorStop(0, "#83e6cf");
        planet.addColorStop(.55, "#258f9a");
        planet.addColorStop(1, "#153d67");
        context.fillStyle = planet;
        context.beginPath();
        context.arc(centerX, centerY, planetRadius, 0, Math.PI * 2);
        context.fill();

        context.save();
        context.beginPath();
        context.arc(centerX, centerY, planetRadius - 1, 0, Math.PI * 2);
        context.clip();
        context.fillStyle = "rgba(137, 255, 221, .24)";
        context.beginPath();
        context.ellipse(centerX - planetRadius * .2, centerY - planetRadius * .22, planetRadius * .46, planetRadius * .16, -.45, 0, Math.PI * 2);
        context.ellipse(centerX + planetRadius * .28, centerY + planetRadius * .2, planetRadius * .37, planetRadius * .12, -.45, 0, Math.PI * 2);
        context.fill();
        context.restore();

        context.strokeStyle = "rgba(119, 239, 222, .32)";
        context.lineWidth = 1;
        context.beginPath();
        context.arc(centerX, centerY, launchRadius, 0, Math.PI * 2);
        context.stroke();
    }

    function drawPath(points, color, dashed) {
        if (points.length < 2) {
            return;
        }
        context.save();
        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        points.forEach(point => context.lineTo(point.x, point.y));
        context.strokeStyle = color;
        context.lineWidth = 2 * scale;
        context.globalAlpha = dashed ? .55 : .85;
        context.setLineDash(dashed ? [5 * scale, 7 * scale] : []);
        context.stroke();
        context.restore();
    }

    function drawProbe(x, y, angle) {
        context.save();
        context.translate(x, y);
        context.rotate(angle);
        context.fillStyle = "#f4c078";
        context.beginPath();
        context.moveTo(10 * scale, 0);
        context.lineTo(-6 * scale, -5 * scale);
        context.lineTo(-3 * scale, 0);
        context.lineTo(-6 * scale, 5 * scale);
        context.closePath();
        context.fill();
        context.fillStyle = "#8ff1e0";
        context.fillRect(-13 * scale, -8 * scale, 6 * scale, 16 * scale);
        context.fillStyle = "rgba(255, 193, 111, .9)";
        context.beginPath();
        context.moveTo(-7 * scale, 0);
        context.lineTo(-16 * scale, -3 * scale);
        context.lineTo(-16 * scale, 3 * scale);
        context.closePath();
        context.fill();
        context.restore();
    }

    function render() {
        context.clearRect(0, 0, width, height);
        const background = context.createLinearGradient(0, 0, width, height);
        background.addColorStop(0, "#071625");
        background.addColorStop(1, "#102d41");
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

        const centerX = width / 2;
        const centerY = height / 2;
        drawPlanet(centerX, centerY);

        if (!running && !result) {
            drawPath(cachedForecast, "#b8e4e6", true);
            const start = initialState();
            drawProbe(start.x, start.y, Math.atan2(start.vy, start.vx));
        } else if (probe) {
            drawPath(probe.path, result === "success" ? "#f5c77e" : "#7fe6d4", false);
            drawProbe(probe.x, probe.y, Math.atan2(probe.vy, probe.vx));
        }

        if (running && probe) {
            updateFlight();
        }
        animationFrame = window.requestAnimationFrame(render);
    }

    function updateFlight() {
        const step = .025;
        const substeps = reducedMotion ? 1 : 3;
        for (let index = 0; index < substeps && running; index += 1) {
            const previousAngle = probe.angle;
            advance(probe, step);
            const dx = probe.x - width / 2;
            const dy = probe.y - height / 2;
            const radius = Math.hypot(dx, dy);
            const currentAngle = Math.atan2(dy, dx);
            let angleChange = currentAngle - previousAngle;
            if (angleChange > Math.PI) angleChange -= Math.PI * 2;
            if (angleChange < -Math.PI) angleChange += Math.PI * 2;
            probe.distance += Math.abs(angleChange);
            probe.angle = currentAngle;
            probe.elapsed += step;
            probe.path.push({ x: probe.x, y: probe.y });
            if (probe.path.length > 1000) probe.path.shift();

            if (radius <= planetRadius + 3 * scale) {
                finishFlight("crash");
            } else if (radius > Math.min(width, height) * .47) {
                finishFlight("escape");
            } else if (probe.distance >= Math.PI * 2 && radius < launchRadius * 2.15) {
                finishFlight("success");
            }
        }
        const seconds = Math.floor(probe.elapsed);
        timeOutput.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
        lapsOutput.textContent = `${Math.min(100, Math.floor(probe.distance / (Math.PI * 2) * 100))}%`;
    }

    function finishFlight(outcome) {
        running = false;
        result = outcome;
        launchButton.disabled = false;
        launchButton.innerHTML = '<span aria-hidden="true">↻</span> Nochmal versuchen';
        if (outcome === "success") {
            setStatus("Orbit erreicht – Mission erfüllt!", "success");
        } else if (outcome === "crash") {
            setStatus("Die Sonde ist abgestürzt. Versuch es nochmal!", "failure");
        } else {
            setStatus("Zu schnell – die Sonde ist entkommen!", "failure");
        }
    }

    function launch() {
        resetSimulation();
        probe = initialState();
        probe.angle = Math.atan2(probe.y - height / 2, probe.x - width / 2);
        running = true;
        setStatus("Sonde im Flug …", "running");
        launchButton.disabled = true;
    }

    speedInput.addEventListener("input", () => {
        updateOutputs();
        if (!running) resetSimulation();
    });
    angleInput.addEventListener("input", () => {
        updateOutputs();
        if (!running) resetSimulation();
    });
    launchButton.addEventListener("click", launch);
    resetButton.addEventListener("click", resetSimulation);
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("beforeunload", () => window.cancelAnimationFrame(animationFrame), { once: true });

    updateOutputs();
    resizeCanvas();
    render();
})();
