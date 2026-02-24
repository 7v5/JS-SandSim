let cvs = document.getElementById("cvs");
let ctx = cvs.getContext("2d");

class Grid {
    constructor(sizeX = 10, sizeY = 10) {
        this.points = [];
        this.particles = [];

        for (let x = 0; x < sizeX; x++) {
            this.points[x] = [];
            this.particles[x] = [];

            for (let y = 0; y < sizeY; y++) {
                this.points[x][y] = 0;
                this.particles[x][y] = null;
            }
        }
    }
}

class Particle {
    constructor(x = 0, y = 0, color = "rgb(245,240,160)") {
        this.x = x;
        this.y = y;
        this.color = color;
    }
}

function fillGridRandomColors(grid) {
    for (let x = 0; x < grid.points.length; x++) {
        for (let y = 0; y < grid.points[x].length; y++) {
            if (grid.points[x][y] == 0) {
                let cellWidth = cvs.width / grid.points.length;
                let cellHeight = cvs.height / grid.points[x].length;
                let cellX = x * cellWidth;
                let cellY = y * cellHeight;

                ctx.fillStyle = generateRandomOffsetColor({r: 255, g: 0, b: 0}, 75);

                ctx.fillRect(cellX, cellY, cellWidth, cellHeight);
            }
        }
    }
}

function generateRandomColor() {
    let r = Math.floor(Math.random() * 256);
    let g = Math.floor(Math.random() * 256);
    let b = Math.floor(Math.random() * 256);
    return `rgb(${r}, ${g}, ${b})`;
}

function generateRandomOffsetColor(startColor, offset) {
    let r = Math.min(255, Math.max(0, startColor.r + Math.floor(Math.random() * (offset * 2 + 1)) - offset));
    let g = Math.min(255, Math.max(0, startColor.g + Math.floor(Math.random() * (offset * 2 + 1)) - offset));
    let b = Math.min(255, Math.max(0, startColor.b + Math.floor(Math.random() * (offset * 2 + 1)) - offset));
    return `rgb(${r}, ${g}, ${b})`;
}

function saturationShift(color, shift) {
    let r = Math.min(255, Math.max(0, color.r + shift));
    let g = Math.min(255, Math.max(0, color.g + shift));
    let b = Math.min(255, Math.max(0, color.b + shift));
    return `rgb(${r}, ${g}, ${b})`;
}

function drawGridBackground(grid) {
    for (let x = 0; x < grid.points.length; x++) {
        for (let y = 0; y < grid.points[x].length; y++) {
            let cellWidth = cvs.width / grid.points.length;
            let cellHeight = cvs.height / grid.points[x].length;
            let cellX = x * cellWidth;
            let cellY = y * cellHeight;

            ctx.fillStyle = "gray";
            ctx.fillRect(cellX, cellY, cellWidth, cellHeight);
        }
    }
}

function convertCoordinatesToGridPosition(x, y, grid) {
    let cellWidth = cvs.width / grid.points.length;
    let cellHeight = cvs.height / grid.points[0].length;
    let gridX = Math.floor(x / cellWidth);
    let gridY = Math.floor(y / cellHeight);
    return { gridX, gridY };
}

function spawnParticle(gridX, gridY, grid, color) {
    grid.particles[gridX][gridY] = new Particle(gridX, gridY, color);
}

function spawnParticles(gridX, gridY, grid, size) {
    for (let x = gridX - 1; x <= gridX + size; x++) {
        for (let y = gridY - 1; y <= gridY + size; y++) {
            if (x >= 0 && x < grid.points.length && y >= 0 && y < grid.points[0].length) {
                spawnParticle(Math.floor(x - size / 2) + 1, Math.floor(y - size / 2) + 1, grid, saturationShift({r: 245, g: 240, b: 160}, Math.random() * 100 - 50));
            }
        }
    }
}

function handleClick(event) {
    const rect = cvs.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let gridPos = convertCoordinatesToGridPosition(x, y, grid);
    spawnParticle(gridPos.gridX, gridPos.gridY, grid);
}

function drawParticles(grid) {
    for (let x = 0; x < grid.particles.length; x++) {
        for (let y = 0; y < grid.particles[x].length; y++) {
            let particle = grid.particles[x][y];
            if (particle) {
                let cellWidth = cvs.width / grid.points.length;
                let cellHeight = cvs.height / grid.points[x].length;
                let cellX = x * cellWidth;
                let cellY = y * cellHeight;
                ctx.fillStyle = particle.color;
                ctx.fillRect(cellX, cellY, cellWidth, cellHeight);
            }
        }
    }
}

function fallingPhysics(grid) {
    for (let x = 0; x < grid.particles.length; x++) {
        for (let y = grid.particles[x].length - 1; y >= 0; y--) {
            let particle = grid.particles[x][y];
            if (particle) {
                let canFallDown = y < grid.particles[x].length - 1;
                let canFallLeft = x > 0 && canFallDown;
                let canFallRight = x < grid.particles.length - 1 && canFallDown;

                let downEmpty = canFallDown && !grid.particles[x][y + 1];
                let leftEmpty = canFallLeft && !grid.particles[x - 1][y + 1];
                let rightEmpty = canFallRight && !grid.particles[x + 1][y + 1];

                if (downEmpty) {
                    grid.particles[x][y + 1] = particle;
                    grid.particles[x][y] = null;
                } else if (leftEmpty) {
                    grid.particles[x - 1][y + 1] = particle;
                    grid.particles[x][y] = null;
                } else if (rightEmpty) {
                    grid.particles[x + 1][y + 1] = particle;
                    grid.particles[x][y] = null;
                }
            }
        }
    }
}

function initializeEventListeners(cvs) {
    cvs.addEventListener("mousedown", () => {
        isMouseDown = true;
    });

    cvs.addEventListener("mouseup", () => {
        isMouseDown = false;
    });

    cvs.addEventListener("mouseleave", () => {
        isMouseDown = false;
    });

    cvs.addEventListener("mousemove", (e) => {
        const rect = cvs.getBoundingClientRect();
        mousePos.x = e.clientX - rect.left;
        mousePos.y = e.clientY - rect.top;
    });
}

function genSizeSlider() {
    let slider = document.createElement("input");
    slider.type = "range";
    slider.min = "0";
    slider.max = "10";
    slider.value = cursorSize;
    slider.addEventListener("input", () => {
        cursorSize = parseInt(slider.value);
    });
    document.body.appendChild(slider);
}

let cursorSize = 1;
let mousePos = { x: 0, y: 0 };
let isMouseDown = false;
let grid = new Grid(100,100);

function mainLoop() {
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    if (isMouseDown) {
        let gridPos = convertCoordinatesToGridPosition(mousePos.x, mousePos.y, grid);
        spawnParticles(gridPos.gridX, gridPos.gridY, grid, cursorSize);
    }

    drawGridBackground(grid);
    drawParticles(grid);
    fallingPhysics(grid);

    requestAnimationFrame(mainLoop);
}


initializeEventListeners(cvs);
genSizeSlider(cursorSize);
mainLoop();
