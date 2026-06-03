/**
 * Snackia 3310 - Retro Mobile Game Simulator
 * Core Game Engine and Logic
 */

// Import and initialize Vercel Speed Insights
import { injectSpeedInsights } from '@vercel/speed-insights';
injectSpeedInsights();

// Screen dimensions
const GAME_WIDTH = 84;
const GAME_HEIGHT = 48;
const PIXEL_SCALE = 4; // Canvas actual size: 336x192

// Font Map (3x5 pixel characters)
// 1 = Active Pixel, 0 = Inactive Pixel. Represented in binary columns or rows.
// We use 5 integers (one per row) representing 3-bit columns: 0b000 to 0b111.
const PIXEL_FONT = {
    'A': [0b010, 0b101, 0b111, 0b101, 0b101],
    'B': [0b110, 0b101, 0b110, 0b101, 0b110],
    'C': [0b011, 0b100, 0b100, 0b100, 0b011],
    'D': [0b110, 0b101, 0b101, 0b101, 0b110],
    'E': [0b111, 0b100, 0b110, 0b100, 0b111],
    'F': [0b111, 0b100, 0b110, 0b100, 0b100],
    'G': [0b011, 0b100, 0b101, 0b101, 0b011],
    'H': [0b101, 0b101, 0b111, 0b101, 0b101],
    'I': [0b010, 0b010, 0b010, 0b010, 0b010],
    'J': [0b001, 0b001, 0b001, 0b101, 0b010],
    'K': [0b101, 0b101, 0b110, 0b101, 0b101],
    'L': [0b100, 0b100, 0b100, 0b100, 0b111],
    'M': [0b101, 0b111, 0b101, 0b101, 0b101],
    'N': [0b101, 0b111, 0b111, 0b101, 0b101],
    'O': [0b010, 0b101, 0b101, 0b101, 0b010],
    'P': [0b110, 0b101, 0b110, 0b100, 0b100],
    'Q': [0b010, 0b101, 0b101, 0b111, 0b011],
    'R': [0b110, 0b101, 0b110, 0b101, 0b101],
    'S': [0b011, 0b100, 0b010, 0b001, 0b110],
    'T': [0b111, 0b010, 0b010, 0b010, 0b010],
    'U': [0b101, 0b101, 0b101, 0b101, 0b111],
    'V': [0b101, 0b101, 0b101, 0b010, 0b010],
    'W': [0b101, 0b101, 0b101, 0b111, 0b101],
    'X': [0b101, 0b101, 0b010, 0b101, 0b101],
    'Y': [0b101, 0b101, 0b010, 0b010, 0b010],
    'Z': [0b111, 0b001, 0b010, 0b100, 0b111],
    '0': [0b010, 0b101, 0b101, 0b101, 0b010],
    '1': [0b010, 0b110, 0b010, 0b010, 0b111],
    '2': [0b110, 0b001, 0b010, 0b100, 0b111],
    '3': [0b111, 0b001, 0b011, 0b001, 0b111],
    '4': [0b101, 0b101, 0b111, 0b001, 0b001],
    '5': [0b111, 0b100, 0b111, 0b001, 0b110],
    '6': [0b011, 0b100, 0b111, 0b101, 0b010],
    '7': [0b111, 0b001, 0b010, 0b010, 0b010],
    '8': [0b010, 0b101, 0b010, 0b101, 0b010],
    '9': [0b010, 0b101, 0b111, 0b001, 0b110],
    ' ': [0b000, 0b000, 0b000, 0b000, 0b000],
    '.': [0b000, 0b000, 0b000, 0b000, 0b010],
    ':': [0b000, 0b010, 0b000, 0b010, 0b000],
    '-': [0b000, 0b000, 0b111, 0b000, 0b000],
    '_': [0b000, 0b000, 0b000, 0b000, 0b111],
    '+': [0b000, 0b010, 0b111, 0b010, 0b000],
    '!': [0b010, 0b010, 0b010, 0b000, 0b010],
    '?': [0b110, 0b001, 0b010, 0b000, 0b010],
    '=': [0b000, 0b111, 0b000, 0b111, 0b000],
    '/': [0b001, 0b010, 0b010, 0b010, 0b100],
    '#': [0b101, 0b111, 0b101, 0b111, 0b101],
    '*': [0b101, 0b010, 0b101, 0b000, 0b000],
    '(': [0b001, 0b010, 0b010, 0b010, 0b001],
    ')': [0b100, 0b010, 0b010, 0b010, 0b100],
    '◀': [0b001, 0b011, 0b111, 0b011, 0b001],
    '▶': [0b100, 0b110, 0b111, 0b110, 0b100],
    '▲': [0b010, 0b101, 0b111, 0b000, 0b000],
    '▼': [0b000, 0b000, 0b111, 0b101, 0b010],
    '♥': [0b101, 0b111, 0b111, 0b010, 0b000]
};

// Maps / Labyrinth Layouts (Coordinates of static walls on the 84x48 grid)
const MAPS = {
    CLASSIC: {
        name: "CLASSIC",
        walls: []
    },
    BOX: {
        name: "BOX",
        walls: (() => {
            const w = [];
            // Outer borders
            for (let x = 0; x < GAME_WIDTH; x++) {
                w.push({x, y: 6}); // top wall (below header)
                w.push({x, y: GAME_HEIGHT - 1}); // bottom wall
            }
            for (let y = 6; y < GAME_HEIGHT; y++) {
                w.push({x: 0, y});
                w.push({x: GAME_WIDTH - 1, y});
            }
            return w;
        })()
    },
    TUNNEL: {
        name: "TUNNEL",
        walls: (() => {
            const w = [];
            // Two thick horizontal blocks with gaps on sides
            for (let x = 12; x < GAME_WIDTH - 12; x++) {
                w.push({x, y: 15});
                w.push({x, y: 32});
            }
            return w;
        })()
    },
    MILL: {
        name: "MILL",
        walls: (() => {
            const w = [];
            // A central cross resembling a windmill
            const cx = Math.floor(GAME_WIDTH / 2);
            const cy = Math.floor(GAME_HEIGHT / 2) + 2;
            for (let i = -15; i <= 15; i++) {
                w.push({x: cx + i, y: cy});
            }
            for (let i = -8; i <= 8; i++) {
                w.push({x: cx, y: cy + i});
            }
            return w;
        })()
    },
    RAILS: {
        name: "RAILS",
        walls: (() => {
            const w = [];
            // Two vertical walls
            const cy = Math.floor(GAME_HEIGHT / 2);
            for (let y = 10; y < GAME_HEIGHT - 10; y++) {
                w.push({x: 24, y});
                w.push({x: GAME_WIDTH - 25, y});
            }
            return w;
        })()
    }
};

// Game State Machine Constants
const STATES = {
    POWER_OFF: 'POWER_OFF',
    BOOTING: 'BOOTING',
    MAIN_MENU: 'MAIN_MENU',
    MAP_SELECT: 'MAP_SELECT',
    SETTINGS: 'SETTINGS',
    HIGH_SCORES: 'HIGH_SCORES',
    INSTRUCTIONS: 'INSTRUCTIONS',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
    HIGHSCORE_ENTRY: 'HIGHSCORE_ENTRY'
};

// Application state
const state = {
    current: STATES.POWER_OFF,
    bootTimer: 0,
    menuIndex: 0,
    mapKeys: Object.keys(MAPS),
    selectedMapIndex: 0,
    speedLevel: 3, // 1 to 9
    wrapMode: true,
    volume: 0.5,
    isMuted: false,
    
    // Game variables
    snake: [],
    direction: {x: 1, y: 0},
    nextDirection: {x: 1, y: 0},
    food: {x: 0, y: 0},
    hasSuperFood: false,
    superFood: {x: 0, y: 0},
    superFoodTimer: 0,
    score: 0,
    highScores: [
        {name: "ANT", score: 250},
        {name: "NOK", score: 180},
        {name: "SNA", score: 100}
    ],
    
    // High score entry variables
    entryName: ["A", "A", "A"],
    entryCharIndex: 0,
    
    // Display buffers
    frameGrid: Array(GAME_WIDTH).fill(null).map(() => Array(GAME_HEIGHT).fill(0)),
    ghostGrid: Array(GAME_WIDTH).fill(null).map(() => Array(GAME_HEIGHT).fill(0)),
    
    // Game loops
    gameIntervalId: null,
    renderIntervalId: null,
    
    // LCD backlit settings
    backlightColor: 'classic', // classic, blue, amber, white
    shellColor: 'navy'
};

// DOM Elements
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const screenContainer = document.getElementById('screen-container');
const volumeSlider = document.getElementById('volume-slider');
const btnMute = document.getElementById('btn-mute');
const phoneDevice = document.getElementById('phone-device');

// Set canvas dimensions
canvas.width = GAME_WIDTH * PIXEL_SCALE;
canvas.height = GAME_HEIGHT * PIXEL_SCALE;

// Load high scores from localStorage if available
if (localStorage.getItem('nokia_snack_highscores')) {
    state.highScores = JSON.parse(localStorage.getItem('nokia_snack_highscores'));
}

/* Audio Engine (Web Audio API) */
let audioCtx = null;
let masterGainNode = null;

function initAudio() {
    if (audioCtx) return;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
        masterGainNode = audioCtx.createGain();
        masterGainNode.gain.setValueAtTime(state.isMuted ? 0 : state.volume, audioCtx.currentTime);
        masterGainNode.connect(audioCtx.destination);
    } catch (e) {
        console.error("Web Audio API not supported", e);
    }
}

function playTone(frequency, duration, type = 'square') {
    initAudio();
    if (!audioCtx || state.isMuted || state.volume === 0) return;
    
    // Audio context might be suspended by browser policies
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    
    // Direct volume mapping
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(masterGainNode);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

// Keypress tick sound
function playKeyClick() {
    playTone(1800, 0.03, 'sine');
}

// Menu nav click
function playMenuNav() {
    playTone(1200, 0.05, 'square');
}

// Standard beep
function playBeep() {
    playTone(1000, 0.08, 'square');
}

// Eating sound
function playEatSound() {
    initAudio();
    const now = audioCtx.currentTime;
    playTone(1200, 0.06);
    setTimeout(() => playTone(1600, 0.08), 50);
}

// Crash buzz
function playCrashSound() {
    playTone(220, 0.4, 'sawtooth');
}

// Custom monophonic Nokia tune
function playNokiaStartupTune() {
    initAudio();
    const tempo = 125; // BPM
    const quarter = 60000 / tempo; // ms
    const eighth = quarter / 2;
    
    const melody = [
        {f: 659.25, d: eighth},   // E5
        {f: 587.33, d: eighth},   // D5
        {f: 369.99, d: quarter},  // F#4
        {f: 415.30, d: quarter},  // G#4
        {f: 554.37, d: eighth},   // C#5
        {f: 493.88, d: eighth},   // B4
        {f: 293.66, d: quarter},  // D4
        {f: 329.63, d: quarter},  // E4
        {f: 493.88, d: eighth},   // B4
        {f: 440.00, d: eighth},   // A4
        {f: 277.18, d: quarter},  // C#4
        {f: 329.63, d: quarter},  // E4
        {f: 440.00, d: quarter * 2} // A4
    ];
    
    let delay = 0;
    melody.forEach(note => {
        setTimeout(() => {
            if (state.current === STATES.BOOTING) {
                playTone(note.f, (note.d - 20) / 1000, 'square');
            }
        }, delay);
        delay += note.d;
    });
}


/* Pixel Framebuffer & Text Rendering */

function clearBuffer() {
    for (let x = 0; x < GAME_WIDTH; x++) {
        for (let y = 0; y < GAME_HEIGHT; y++) {
            state.frameGrid[x][y] = 0;
        }
    }
}

function setPixel(x, y, val = 1) {
    if (x >= 0 && x < GAME_WIDTH && y >= 0 && y < GAME_HEIGHT) {
        state.frameGrid[x][y] = val;
    }
}

// Draw rectangle outline or filled
function drawRect(x, y, w, h, fill = false) {
    for (let px = x; px < x + w; px++) {
        for (let py = y; py < y + h; py++) {
            if (fill || px === x || px === x + w - 1 || py === y || py === y + h - 1) {
                setPixel(px, py, 1);
            }
        }
    }
}

// Renders a character at x,y
function drawChar(char, x, y) {
    const glyph = PIXEL_FONT[char.toUpperCase()] || PIXEL_FONT['?'];
    for (let row = 0; row < 5; row++) {
        const rowVal = glyph[row];
        for (let col = 0; col < 3; col++) {
            // Check bit (from left: 0b100 is col 0, 0b010 is col 1, 0b001 is col 2)
            const bit = 0b100 >> col;
            if ((rowVal & bit) !== 0) {
                setPixel(x + col, y + row, 1);
            }
        }
    }
}

// Render string at x, y with custom letter spacing (default 1 pixel)
function drawString(str, x, y, spacing = 1) {
    let curX = x;
    for (let i = 0; i < str.length; i++) {
        const char = str[i];
        if (char === '\n') {
            y += 7;
            curX = x;
            continue;
        }
        drawChar(char, curX, y);
        curX += 3 + spacing;
    }
}

// Draw status header (Signal Strength on Left, Battery on Right)
function drawHeader(title) {
    // Top border separating header
    for (let x = 0; x < GAME_WIDTH; x++) {
        setPixel(x, 5, 1);
    }
    
    // Draw Signal bars on the Left
    setPixel(1, 4, 1);
    setPixel(2, 4, 1); setPixel(2, 3, 1);
    setPixel(3, 4, 1); setPixel(3, 3, 1); setPixel(3, 2, 1);
    setPixel(4, 4, 1); setPixel(4, 3, 1); setPixel(4, 2, 1); setPixel(4, 1, 1);
    
    // Draw Battery bars on the Right
    // Battery shell
    drawRect(78, 1, 5, 4, false);
    setPixel(83, 2, 1); setPixel(83, 3, 1);
    // Charge levels
    setPixel(79, 2, 1); setPixel(79, 3, 1);
    setPixel(81, 2, 1); setPixel(81, 3, 1);
    
    // Draw Title (Centered)
    const titleX = Math.floor((GAME_WIDTH - (title.length * 4 - 1)) / 2);
    drawString(title, titleX, 0);
}


/* LCD Physical Screen Simulation Renderer */

function getPixelColor(intensity, backlightType) {
    let r, g, b;
    if (backlightType === 'classic') {
        // Blends active (#182b12) with background (#8ba27a)
        r = 139 - Math.floor(intensity * 115);
        g = 162 - Math.floor(intensity * 119);
        b = 122 - Math.floor(intensity * 104);
    } else if (backlightType === 'blue') {
        // Active (#0f172a) with background (#93c5fd)
        r = 147 - Math.floor(intensity * 132);
        g = 197 - Math.floor(intensity * 174);
        b = 253 - Math.floor(intensity * 211);
    } else if (backlightType === 'amber') {
        // Active (#450a0a) with background (#fca5a5)
        r = 252 - Math.floor(intensity * 183);
        g = 165 - Math.floor(intensity * 155);
        b = 165 - Math.floor(intensity * 155);
    } else { // white
        // Active (#0f172a) with background (#e2e8f0)
        r = 226 - Math.floor(intensity * 211);
        g = 232 - Math.floor(intensity * 209);
        b = 240 - Math.floor(intensity * 198);
    }
    return `rgb(${r}, ${g}, ${b})`;
}

function renderScreen() {
    if (state.current === STATES.POWER_OFF) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
    }

    const backlightType = state.backlightColor;
    
    // Pre-calculate color strings for speed
    const activeColorMax = getPixelColor(1.0, backlightType);
    const inactiveColor = getPixelColor(0.0, backlightType);

    // Clear Canvas with LCD background color
    ctx.fillStyle = inactiveColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw LCD pixels
    for (let x = 0; x < GAME_WIDTH; x++) {
        for (let y = 0; y < GAME_HEIGHT; y++) {
            const targetVal = state.frameGrid[x][y];
            let currentVal = state.ghostGrid[x][y];
            
            // Apply ghosting decay / rise
            if (targetVal === 1) {
                currentVal = 1.0; // Instantly on
            } else if (currentVal > 0) {
                currentVal -= 0.16; // Ghosting decay speed
                if (currentVal < 0) currentVal = 0;
            }
            state.ghostGrid[x][y] = currentVal;
            
            const px = x * PIXEL_SCALE;
            const py = y * PIXEL_SCALE;
            
            // Draw pixel
            if (currentVal > 0.01) {
                ctx.fillStyle = getPixelColor(currentVal, backlightType);
                ctx.fillRect(px, py, PIXEL_SCALE - 1, PIXEL_SCALE - 1);
            } else {
                // Subtle inactive LCD sub-pixel shadow grid
                ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
                ctx.fillRect(px, py, PIXEL_SCALE - 1, PIXEL_SCALE - 1);
            }
        }
    }
}


/* Game Logic & States */

function startAppLoop() {
    // Render loop at ~60fps for smooth ghosting/animations
    if (state.renderIntervalId) clearInterval(state.renderIntervalId);
    state.renderIntervalId = setInterval(() => {
        clearBuffer();
        updateAndRenderCurrentState();
        renderScreen();
    }, 1000 / 45);
}

function updateAndRenderCurrentState() {
    switch (state.current) {
        case STATES.BOOTING:
            renderBootScreen();
            break;
        case STATES.MAIN_MENU:
            renderMainMenu();
            break;
        case STATES.MAP_SELECT:
            renderMapSelect();
            break;
        case STATES.SETTINGS:
            renderSettings();
            break;
        case STATES.HIGH_SCORES:
            renderHighScores();
            break;
        case STATES.INSTRUCTIONS:
            renderInstructions();
            break;
        case STATES.PLAYING:
            renderPlaying();
            break;
        case STATES.PAUSED:
            renderPaused();
            break;
        case STATES.GAME_OVER:
            renderGameOver();
            break;
        case STATES.HIGHSCORE_ENTRY:
            renderHighscoreEntry();
            break;
    }
}

// 1. BOOTING SCREEN
function renderBootScreen() {
    state.bootTimer++;
    
    // Hands moving together animation
    const progress = Math.min(state.bootTimer / 90, 1.0); // 90 frames ~ 2s
    
    // Hand 1 (Left) & Hand 2 (Right) approaching
    const startXLeft = -10, endXLeft = 24;
    const startXRight = GAME_WIDTH + 10, endXRight = 50;
    const curXLeft = startXLeft + (endXLeft - startXLeft) * progress;
    const curXRight = startXRight + (endXRight - startXRight) * progress;
    
    const yVal = 26;
    
    // Draw "hands" as simple abstract pixel blocks/snakes
    // Left Snake
    drawRect(Math.floor(curXLeft), yVal, 8, 4, true);
    setPixel(Math.floor(curXLeft) + 7, yVal - 1, 1);
    setPixel(Math.floor(curXLeft) + 7, yVal + 4, 1);
    
    // Right Snake
    drawRect(Math.floor(curXRight), yVal + 1, 8, 3, true);
    setPixel(Math.floor(curXRight), yVal, 1);
    setPixel(Math.floor(curXRight), yVal + 4, 1);
    
    // Classic greeting words
    if (state.bootTimer > 40) {
        drawString("SNACKIA", 27, 8);
    }
    if (state.bootTimer > 75) {
        drawString("3310", 35, 15);
    }

    if (state.bootTimer >= 120) {
        state.current = STATES.MAIN_MENU;
        state.menuIndex = 0;
    }
}

// 2. MAIN MENU
const MENU_ITEMS = [
    {label: "PLAY GAME", state: STATES.MAP_SELECT},
    {label: "MAPS", state: STATES.MAP_SELECT},
    {label: "SETTINGS", state: STATES.SETTINGS},
    {label: "HIGH SCORES", state: STATES.HIGH_SCORES},
    {label: "HELP", state: STATES.INSTRUCTIONS}
];

function renderMainMenu() {
    drawHeader("MENU");
    
    // Show 3 menu items at once, scrollable
    const itemsToShow = 3;
    let startIdx = 0;
    
    if (state.menuIndex >= itemsToShow) {
        startIdx = state.menuIndex - itemsToShow + 1;
    }
    
    for (let i = 0; i < itemsToShow; i++) {
        const currentIdx = startIdx + i;
        if (currentIdx >= MENU_ITEMS.length) break;
        
        const item = MENU_ITEMS[currentIdx];
        const yPos = 14 + (i * 10);
        
        if (currentIdx === state.menuIndex) {
            // Draw selection box / bracket
            drawRect(2, yPos - 2, GAME_WIDTH - 4, 9, false);
            drawString(`▶ ${item.label}`, 6, yPos - 1);
        } else {
            drawString(item.label, 12, yPos - 1);
        }
    }
    
    // Scroll indicators
    if (startIdx > 0) setPixel(80, 8, 1); // Up arrow dot
    if (startIdx + itemsToShow < MENU_ITEMS.length) setPixel(80, 44, 1); // Down arrow dot
}

// 3. MAP SELECT
function renderMapSelect() {
    drawHeader("MAPS");
    
    const activeMapKey = state.mapKeys[state.selectedMapIndex];
    const activeMap = MAPS[activeMapKey];
    
    drawString("SELECT MAP:", 4, 8);
    
    // Box indicator around selected map name
    drawRect(2, 14, GAME_WIDTH - 4, 9, false);
    const label = `◀ ${activeMap.name} ▶`;
    const labelX = Math.floor((GAME_WIDTH - (label.length * 4 - 1)) / 2);
    drawString(label, labelX, 16);
    
    // Mini Map Preview (Scaled layout in bottom area)
    const previewScale = 0.5; // shrink map preview to fit 40x16 box
    const ox = 22;
    const oy = 28;
    // Outline box
    drawRect(ox - 1, oy - 1, 42, 16, false);
    
    // Draw shrunk walls
    activeMap.walls.forEach(w => {
        const px = ox + Math.floor(w.x * previewScale);
        const py = oy + Math.floor((w.y - 6) * previewScale);
        setPixel(px, py, 1);
    });
}

// 4. SETTINGS
function renderSettings() {
    drawHeader("SETTINGS");
    
    const settingsOptions = [
        {label: `SPEED: ${state.speedLevel}`, action: () => {
            state.speedLevel = (state.speedLevel % 9) + 1;
        }},
        {label: `WALLS: ${state.wrapMode ? "WRAP" : "SOLID"}`, action: () => {
            state.wrapMode = !state.wrapMode;
        }},
        {label: "SAVE & BACK", action: () => {
            state.current = STATES.MAIN_MENU;
        }}
    ];
    
    drawString("ADJUST SETUP:", 4, 8);
    
    for (let i = 0; i < settingsOptions.length; i++) {
        const yPos = 16 + (i * 9);
        const opt = settingsOptions[i];
        
        if (i === state.menuIndex) {
            drawRect(2, yPos - 2, GAME_WIDTH - 4, 9, false);
            drawString(`▶ ${opt.label}`, 6, yPos - 1);
        } else {
            drawString(opt.label, 12, yPos - 1);
        }
    }
}

// 5. HIGH SCORES
function renderHighScores() {
    drawHeader("LEADERBOARD");
    
    drawString("TOP SCORERS:", 4, 8);
    
    state.highScores.slice(0, 3).forEach((item, index) => {
        const yPos = 16 + (index * 9);
        const rankStr = `${index + 1}.${item.name}`;
        drawString(rankStr, 6, yPos);
        
        const scoreStr = item.score.toString();
        // Align score to the right side
        const scoreX = GAME_WIDTH - (scoreStr.length * 4) - 6;
        drawString(scoreStr, scoreX, yPos);
    });
    
    drawString("PRESS C TO EXIT", 12, 43);
}

// 6. INSTRUCTIONS
function renderInstructions() {
    drawHeader("HELP");
    
    drawString("EAT SNACKS TO GROW", 4, 8);
    drawString("AVOID WALLS & TAIL", 4, 16);
    drawString("CONTROLS:", 4, 24);
    drawString("KEYS WASD/2468", 4, 32);
    drawString("PRESS C TO EXIT", 12, 42);
}

// 7. GAMEPLAY (PLAYING)
function initGame() {
    state.score = 0;
    state.direction = {x: 1, y: 0};
    state.nextDirection = {x: 1, y: 0};
    
    // Start snake at center grid
    const startX = Math.floor(GAME_WIDTH / 2);
    const startY = Math.floor(GAME_HEIGHT / 2) + 3;
    state.snake = [
        {x: startX, y: startY},
        {x: startX - 1, y: startY},
        {x: startX - 2, y: startY}
    ];
    
    state.hasSuperFood = false;
    state.superFoodTimer = 0;
    
    spawnFood();
    
    // Stop any existing intervals
    if (state.gameIntervalId) clearInterval(state.gameIntervalId);
    
    // Speed levels map to ms intervals (Level 1 = 180ms, Level 9 = 50ms)
    const tickInterval = 190 - (state.speedLevel - 1) * 16;
    
    state.gameIntervalId = setInterval(() => {
        updateGame();
    }, tickInterval);
}

function spawnFood() {
    const activeMap = MAPS[state.mapKeys[state.selectedMapIndex]];
    
    let valid = false;
    let rx, ry;
    
    while (!valid) {
        rx = Math.floor(Math.random() * (GAME_WIDTH - 2)) + 1;
        ry = Math.floor(Math.random() * (GAME_HEIGHT - 8)) + 7; // keep off header
        
        // Ensure not hitting walls
        const hitWall = activeMap.walls.some(w => w.x === rx && w.y === ry);
        // Ensure not hitting snake body
        const hitSnake = state.snake.some(s => s.x === rx && s.y === ry);
        
        if (!hitWall && !hitSnake) {
            valid = true;
        }
    }
    
    state.food = {x: rx, y: ry};
    
    // Super snack chance (15%)
    if (!state.hasSuperFood && Math.random() < 0.15) {
        spawnSuperFood();
    }
}

function spawnSuperFood() {
    const activeMap = MAPS[state.mapKeys[state.selectedMapIndex]];
    let valid = false;
    let rx, ry;
    
    while (!valid) {
        rx = Math.floor(Math.random() * (GAME_WIDTH - 3)) + 1;
        ry = Math.floor(Math.random() * (GAME_HEIGHT - 9)) + 7;
        
        const hitWall = activeMap.walls.some(w => w.x === rx && w.y === ry || w.x === rx + 1 && w.y === ry || w.x === rx && w.y === ry + 1);
        const hitSnake = state.snake.some(s => Math.abs(s.x - rx) <= 1 && Math.abs(s.y - ry) <= 1);
        const hitFood = (state.food.x === rx && state.food.y === ry);
        
        if (!hitWall && !hitSnake && !hitFood) {
            valid = true;
        }
    }
    
    state.superFood = {x: rx, y: ry};
    state.hasSuperFood = true;
    state.superFoodTimer = 80; // lasts for 80 game ticks
}

function updateGame() {
    if (state.current !== STATES.PLAYING) return;
    
    state.direction = state.nextDirection;
    
    // Calculate new head position
    const head = state.snake[0];
    let nextX = head.x + state.direction.x;
    let nextY = head.y + state.direction.y;
    
    const activeMap = MAPS[state.mapKeys[state.selectedMapIndex]];
    
    // Check wall collision
    let collidedWithWall = false;
    
    // Wall wrapping logic
    if (state.wrapMode && activeMap.name === "CLASSIC") {
        if (nextX < 0) nextX = GAME_WIDTH - 1;
        if (nextX >= GAME_WIDTH) nextX = 0;
        if (nextY < 6) nextY = GAME_HEIGHT - 1;
        if (nextY >= GAME_HEIGHT) nextY = 6;
    } else {
        // Solid wall limits
        if (nextX < 0 || nextX >= GAME_WIDTH || nextY < 6 || nextY >= GAME_HEIGHT) {
            collidedWithWall = true;
        }
    }
    
    // Check map-specific static obstacle collisions
    const hitObstacle = activeMap.walls.some(w => w.x === nextX && w.y === nextY);
    
    if (collidedWithWall || hitObstacle) {
        triggerGameOver();
        return;
    }
    
    // Check tail collisions (self-bite)
    // We skip checking the very end of tail because it will move out of the way this turn
    const hitTail = state.snake.slice(0, -1).some(s => s.x === nextX && s.y === nextY);
    if (hitTail) {
        triggerGameOver();
        return;
    }
    
    // Create new head
    const newHead = {x: nextX, y: nextY};
    state.snake.unshift(newHead);
    
    // Check eating normal food
    const ateNormalFood = (nextX === state.food.x && nextY === state.food.y);
    // Check eating super food
    let ateSuperFood = false;
    if (state.hasSuperFood) {
        // Super food is 2x2 pixels
        if (
            (nextX === state.superFood.x || nextX === state.superFood.x + 1) &&
            (nextY === state.superFood.y || nextY === state.superFood.y + 1)
        ) {
            ateSuperFood = true;
        }
    }
    
    if (ateNormalFood) {
        state.score += 10;
        playEatSound();
        spawnFood();
        // Don't pop tail (growing)
    } else if (ateSuperFood) {
        // Super score decay depending on remaining timer
        const bonus = Math.max(20, Math.floor(state.superFoodTimer * 0.8));
        state.score += bonus;
        state.hasSuperFood = false;
        playEatSound();
        // Grows by 2 blocks on super food
        // Keep snake grow: don't pop tail this turn, and grow again later (handled by not popping here)
    } else {
        // Normal move: remove tail piece
        state.snake.pop();
    }
    
    // Update super food decay timer
    if (state.hasSuperFood) {
        state.superFoodTimer--;
        if (state.superFoodTimer <= 0) {
            state.hasSuperFood = false;
        }
    }
}

function triggerGameOver() {
    clearInterval(state.gameIntervalId);
    state.gameIntervalId = null;
    state.current = STATES.GAME_OVER;
    playCrashSound();
}

function renderPlaying() {
    // 1. Draw Static Map Walls
    const activeMap = MAPS[state.mapKeys[state.selectedMapIndex]];
    activeMap.walls.forEach(w => {
        setPixel(w.x, w.y, 1);
    });
    
    // 2. Draw Snake
    state.snake.forEach((s, idx) => {
        if (idx === 0) {
            // Draw head with small cross or eyes
            setPixel(s.x, s.y, 1);
            // Draw eyes based on direction
            // Keep head solid, simple is best
        } else {
            // Body parts
            setPixel(s.x, s.y, 1);
        }
    });
    
    // 3. Draw Normal Food (Blinking pixel)
    if (Math.floor(Date.now() / 150) % 2 === 0) {
        setPixel(state.food.x, state.food.y, 1);
    }
    
    // 4. Draw Super Food (Blinking 2x2 beetle shape)
    if (state.hasSuperFood) {
        if (Math.floor(Date.now() / 100) % 2 === 0) {
            const fx = state.superFood.x;
            const fy = state.superFood.y;
            setPixel(fx, fy, 1);
            setPixel(fx + 1, fy, 1);
            setPixel(fx, fy + 1, 1);
            setPixel(fx + 1, fy + 1, 1);
        }
    }
    
    // 5. Draw Header Bar
    // Convert score to string padded with zeroes
    const scoreStr = state.score.toString().padStart(4, '0');
    drawHeader(scoreStr);
    
    // 6. Draw speed level or wrap indicators inside header
    drawString(`L${state.speedLevel}`, 6, 0);
    drawString(state.wrapMode ? "↺" : "❘", 16, 0);
}

// 8. PAUSED
function renderPaused() {
    renderPlaying(); // draw game behind
    
    // Overlay box in center
    drawRect(18, 14, 48, 17, true); // Solid fill
    drawRect(19, 15, 46, 15, false); // Border outline
    
    drawString("PAUSED", 32, 17);
    drawString("5=RESUME C=EXIT", 22, 23);
}

// 9. GAME OVER
function renderGameOver() {
    drawString("GAME OVER", 26, 12);
    
    const finalScore = `SCORE: ${state.score}`;
    const scoreX = Math.floor((GAME_WIDTH - (finalScore.length * 4 - 1)) / 2);
    drawString(finalScore, scoreX, 22);
    
    drawString("5 = CONTINUE", 20, 34);
}

// 10. HIGHSCORE ENTRY
function startHighscoreEntry() {
    state.current = STATES.HIGHSCORE_ENTRY;
    state.entryName = ["A", "A", "A"];
    state.entryCharIndex = 0;
}

function renderHighscoreEntry() {
    drawString("NEW HIGH SCORE!", 14, 8);
    drawString("ENTER INITIALS:", 14, 16);
    
    // Draw input chars: E.g., "A A A"
    const charWidth = 6;
    const startX = 35;
    for (let i = 0; i < 3; i++) {
        const curChar = state.entryName[i];
        const xPos = startX + (i * 8);
        drawString(curChar, xPos, 26);
        
        // Underline selected character
        if (i === state.entryCharIndex) {
            setPixel(xPos, 32, 1);
            setPixel(xPos + 1, 32, 1);
            setPixel(xPos + 2, 32, 1);
            
            // Draw tiny adjustment arrows
            if (Math.floor(Date.now() / 200) % 2 === 0) {
                setPixel(xPos + 1, 23, 1); // Arrow up dot
                setPixel(xPos + 1, 35, 1); // Arrow down dot
            }
        }
    }
    
    drawString("2/8=EDIT 5=SAVE", 14, 40);
}

function saveHighscore() {
    const finalName = state.entryName.join("");
    state.highScores.push({name: finalName, score: state.score});
    // Sort descending
    state.highScores.sort((a, b) => b.score - a.score);
    // Keep top 5
    state.highScores = state.highScores.slice(0, 5);
    // Save to localStorage
    localStorage.setItem('nokia_snack_highscores', JSON.stringify(state.highScores));
    
    state.current = STATES.HIGH_SCORES;
    playBeep();
}


/* Input Controllers (Keyboard & Physical Keys Click) */

function handleSelect() {
    playKeyClick();
    
    switch (state.current) {
        case STATES.MAIN_MENU:
            const selectedItem = MENU_ITEMS[state.menuIndex];
            
            if (selectedItem.state === STATES.MAP_SELECT) {
                // Determine whether play or map select
                if (state.menuIndex === 0) {
                    state.current = STATES.PLAYING;
                    initGame();
                } else {
                    state.current = STATES.MAP_SELECT;
                }
            } else {
                state.current = selectedItem.state;
                if (selectedItem.state === STATES.SETTINGS) {
                    state.menuIndex = 0; // reset settings menu cursor
                }
            }
            break;
            
        case STATES.MAP_SELECT:
            // Select map and launch game!
            state.current = STATES.PLAYING;
            initGame();
            break;
            
        case STATES.SETTINGS:
            // Execute action
            const settingsOptions = [
                {action: () => { state.speedLevel = (state.speedLevel % 9) + 1; }},
                {action: () => { state.wrapMode = !state.wrapMode; }},
                {action: () => { state.current = STATES.MAIN_MENU; }}
            ];
            settingsOptions[state.menuIndex].action();
            break;
            
        case STATES.HIGH_SCORES:
        case STATES.INSTRUCTIONS:
            state.current = STATES.MAIN_MENU;
            break;
            
        case STATES.PLAYING:
            // Pause game
            state.current = STATES.PAUSED;
            break;
            
        case STATES.PAUSED:
            // Resume
            state.current = STATES.PLAYING;
            break;
            
        case STATES.GAME_OVER:
            // Check if score makes leaderboard
            const isHighScore = state.highScores.length < 5 || state.score > state.highScores[state.highScores.length - 1].score;
            if (isHighScore && state.score > 0) {
                startHighscoreEntry();
            } else {
                state.current = STATES.HIGH_SCORES;
            }
            break;
            
        case STATES.HIGHSCORE_ENTRY:
            if (state.entryCharIndex < 2) {
                state.entryCharIndex++;
            } else {
                saveHighscore();
            }
            break;
    }
}

function handleBack() {
    playKeyClick();
    
    switch (state.current) {
        case STATES.BOOTING:
            break; // do nothing
        case STATES.MAIN_MENU:
            // Exit menu / power off?
            break;
        case STATES.MAP_SELECT:
        case STATES.SETTINGS:
        case STATES.HIGH_SCORES:
        case STATES.INSTRUCTIONS:
            state.current = STATES.MAIN_MENU;
            state.menuIndex = 0;
            break;
        case STATES.PLAYING:
            state.current = STATES.PAUSED;
            break;
        case STATES.PAUSED:
            // Exit playing loop, go back to main menu
            if (state.gameIntervalId) clearInterval(state.gameIntervalId);
            state.gameIntervalId = null;
            state.current = STATES.MAIN_MENU;
            break;
        case STATES.GAME_OVER:
            state.current = STATES.MAIN_MENU;
            break;
        case STATES.HIGHSCORE_ENTRY:
            if (state.entryCharIndex > 0) {
                state.entryCharIndex--;
            } else {
                state.current = STATES.MAIN_MENU;
            }
            break;
    }
}

function handleUp() {
    playMenuNav();
    
    switch (state.current) {
        case STATES.MAIN_MENU:
            state.menuIndex = (state.menuIndex - 1 + MENU_ITEMS.length) % MENU_ITEMS.length;
            break;
        case STATES.SETTINGS:
            state.menuIndex = (state.menuIndex - 1 + 3) % 3; // 3 settings options
            break;
        case STATES.PLAYING:
            if (state.direction.y === 0) {
                state.nextDirection = {x: 0, y: -1};
            }
            break;
        case STATES.HIGHSCORE_ENTRY:
            // Edit character (scroll A-Z, 0-9)
            editLetter(1);
            break;
    }
}

function handleDown() {
    playMenuNav();
    
    switch (state.current) {
        case STATES.MAIN_MENU:
            state.menuIndex = (state.menuIndex + 1) % MENU_ITEMS.length;
            break;
        case STATES.SETTINGS:
            state.menuIndex = (state.menuIndex + 1) % 3;
            break;
        case STATES.PLAYING:
            if (state.direction.y === 0) {
                state.nextDirection = {x: 0, y: 1};
            }
            break;
        case STATES.HIGHSCORE_ENTRY:
            editLetter(-1);
            break;
    }
}

function handleLeft() {
    playMenuNav();
    
    switch (state.current) {
        case STATES.MAP_SELECT:
            state.selectedMapIndex = (state.selectedMapIndex - 1 + state.mapKeys.length) % state.mapKeys.length;
            break;
        case STATES.PLAYING:
            if (state.direction.x === 0) {
                state.nextDirection = {x: -1, y: 0};
            }
            break;
    }
}

function handleRight() {
    playMenuNav();
    
    switch (state.current) {
        case STATES.MAP_SELECT:
            state.selectedMapIndex = (state.selectedMapIndex + 1) % state.mapKeys.length;
            break;
        case STATES.PLAYING:
            if (state.direction.x === 0) {
                state.nextDirection = {x: 1, y: 0};
            }
            break;
    }
}

// Edit letters for Highscore entry
const CHAR_SET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function editLetter(direction) {
    const curChar = state.entryName[state.entryCharIndex];
    let idx = CHAR_SET.indexOf(curChar);
    idx = (idx + direction + CHAR_SET.length) % CHAR_SET.length;
    state.entryName[state.entryCharIndex] = CHAR_SET[idx];
}

// Power Button toggle
function handlePower() {
    initAudio();
    if (state.current === STATES.POWER_OFF) {
        // Powering ON
        state.current = STATES.BOOTING;
        state.bootTimer = 0;
        screenContainer.classList.remove('power-off');
        playNokiaStartupTune();
    } else {
        // Powering OFF
        if (state.gameIntervalId) clearInterval(state.gameIntervalId);
        state.gameIntervalId = null;
        state.current = STATES.POWER_OFF;
        screenContainer.classList.add('power-off');
        playTone(180, 0.2, 'sine');
    }
}

// Keyboard Input Bindings
window.addEventListener('keydown', (e) => {
    // Prevent default browser actions for arrow keys, WASD, space, backspace
    const keysToPrevent = [
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 
        'KeyW', 'KeyS', 'KeyA', 'KeyD', 
        'Space', 'Enter', 'Backspace', 'Escape'
    ];
    
    if (state.current !== STATES.POWER_OFF && keysToPrevent.includes(e.code)) {
        e.preventDefault();
    }

    if (state.current === STATES.POWER_OFF) {
        // Keyboard click wakes phone
        if (e.code === 'KeyP' || e.code === 'Escape' || e.code === 'Enter') {
            handlePower();
        }
        return;
    }
    
    // Map keys to directional/menu actions
    switch (e.code) {
        // Directional / Navigation
        case 'ArrowUp':
        case 'KeyW':
        case 'Numpad8':
        case 'Digit2':
            handleUp();
            animateKey('btn-key-2');
            break;
        case 'ArrowDown':
        case 'KeyS':
        case 'Numpad2':
        case 'Digit8':
            handleDown();
            animateKey('btn-key-8');
            break;
        case 'ArrowLeft':
        case 'KeyA':
        case 'Numpad4':
        case 'Digit4':
            handleLeft();
            animateKey('btn-key-4');
            break;
        case 'ArrowRight':
        case 'KeyD':
        case 'Numpad6':
        case 'Digit6':
            handleRight();
            animateKey('btn-key-6');
            break;
            
        // Select / Select Menu
        case 'Enter':
        case 'Space':
        case 'Numpad5':
        case 'Digit5':
            handleSelect();
            animateKey('btn-navi');
            break;
            
        // Back / Cancel
        case 'Escape':
        case 'Backspace':
            handleBack();
            animateKey('btn-c');
            break;
            
        // Quick Mute hotkey
        case 'KeyM':
            toggleMute();
            break;
    }
});

function animateKey(id) {
    const btn = document.getElementById(id);
    if (btn) {
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 120);
    }
}


/* GUI click bindings for virtual Nokia keypad */

function bindClick(id, handler) {
    const element = document.getElementById(id);
    if (!element) return;
    
    element.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Initialize sound context on first tactile interaction
        initAudio();
        
        if (state.current === STATES.POWER_OFF && id !== 'btn-power') {
            return; // ignore clicks if phone is powered off
        }
        
        handler();
    });
}

bindClick('btn-power', handlePower);
bindClick('btn-menu', handleSelect); // Left soft key acts as select
bindClick('btn-navi', handleSelect); // Navi key acts as select
bindClick('btn-c', handleBack);      // Right soft key C acts as back
bindClick('btn-scroll-up', handleUp);
bindClick('btn-scroll-down', handleDown);

// Alphanumeric keys binding
bindClick('btn-key-1', playKeyClick);
bindClick('btn-key-2', handleUp);
bindClick('btn-key-8', handleDown);
bindClick('btn-key-4', handleLeft);
bindClick('btn-key-6', handleRight);
bindClick('btn-key-5', handleSelect);

bindClick('btn-key-3', playKeyClick);
bindClick('btn-key-7', playKeyClick);
bindClick('btn-key-9', playKeyClick);
bindClick('btn-key-star', playKeyClick);
bindClick('btn-key-0', playKeyClick);
bindClick('btn-key-hash', playKeyClick);


/* Volume & Customization Sidebar Controls */

// Sound controller volume setting
volumeSlider.addEventListener('input', (e) => {
    state.volume = parseFloat(e.target.value) / 100;
    if (state.volume > 0) {
        state.isMuted = false;
        btnMute.textContent = '🔊';
    } else {
        state.isMuted = true;
        btnMute.textContent = '🔇';
    }
    
    if (masterGainNode) {
        masterGainNode.gain.setValueAtTime(state.isMuted ? 0 : state.volume, audioCtx.currentTime);
    }
});

function toggleMute() {
    state.isMuted = !state.isMuted;
    btnMute.textContent = state.isMuted ? '🔇' : '🔊';
    if (masterGainNode) {
        masterGainNode.gain.setValueAtTime(state.isMuted ? 0 : state.volume, audioCtx.currentTime);
    }
    playKeyClick();
}
btnMute.addEventListener('click', toggleMute);

// Customize phone shell color
document.getElementById('shell-picker').addEventListener('click', (e) => {
    const btn = e.target.closest('.color-btn');
    if (!btn) return;
    
    // Update active button
    document.querySelectorAll('#shell-picker .color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const color = btn.getAttribute('data-color');
    
    // Remove old shell color classes
    phoneDevice.classList.remove('navy', 'charcoal', 'crimson', 'yellow', 'teal');
    phoneDevice.classList.add(color);
    
    state.shellColor = color;
    playKeyClick();
});

// Customize LCD screen backlight color
document.getElementById('backlight-picker').addEventListener('click', (e) => {
    const btn = e.target.closest('.color-btn');
    if (!btn) return;
    
    // Update active button
    document.querySelectorAll('#backlight-picker .color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const backlight = btn.getAttribute('data-backlight');
    
    // Remove old backlight classes
    screenContainer.classList.remove('classic', 'blue', 'amber', 'white');
    screenContainer.classList.add(backlight);
    
    state.backlightColor = backlight;
    playKeyClick();
});


/* App Startup */

// Start by displaying screen powered off
screenContainer.classList.add('power-off');
state.current = STATES.POWER_OFF;

// Launch loops
startAppLoop();


/* ============================================================
   MOBILE CONTEXTUAL HINT / TUTORIAL SYSTEM
   - Only active when window width <= 600px
   - Shows animated hints matching game state step-by-step
   ============================================================ */

const hintBubble    = document.getElementById('hint-bubble');
const hintIcon      = document.getElementById('hint-icon');
const hintStep      = document.getElementById('hint-step');
const hintText      = document.getElementById('hint-text');
const hintDotsEl    = document.getElementById('hint-dots');

// Tutorial hint definitions, each tied to a game state.
// `id` is used to prevent repeated identical hints from re-triggering.
const HINTS = {
    POWER_OFF: {
        id: 'power_off',
        icon: '⚡',
        step: 'Get Started',
        text: 'Tap the power button at the top of the phone to turn it on!',
        glowTarget: 'btn-power',
        dots: 1,
        dotIndex: 0
    },
    BOOTING: {
        id: 'booting',
        icon: '🎵',
        step: 'Booting...',
        text: 'Nokia is booting up. That classic tune is playing!',
        glowTarget: null,
        dots: 2,
        dotIndex: 1
    },
    MAIN_MENU: {
        id: 'main_menu',
        icon: '🕹️',
        step: 'Main Menu',
        text: 'Use keys 2 / 8 (or scroll ▲▼) to highlight an option, then press 5 (Navi) to select.',
        glowTarget: 'btn-navi',
        dots: 3,
        dotIndex: 2
    },
    MAP_SELECT: {
        id: 'map_select',
        icon: '🗺️',
        step: 'Pick a Map',
        text: 'Press 4 or 6 to cycle between maps. Press 5 (Navi) to start the game!',
        glowTarget: 'btn-key-5',
        dots: 3,
        dotIndex: 2
    },
    SETTINGS: {
        id: 'settings',
        icon: '⚙️',
        step: 'Settings',
        text: 'Navigate options with 2 / 8. Press 5 to toggle speed or wall mode.',
        glowTarget: 'btn-key-5',
        dots: 3,
        dotIndex: 2
    },
    PLAYING: {
        id: 'playing',
        icon: '🐍',
        step: 'Play!',
        text: 'Steer the snake! Tap 2 (Up), 4 (Left), 6 (Right), 8 (Down). Eat the dots to grow!',
        glowTarget: 'btn-key-2',
        dots: 3,
        dotIndex: 2
    },
    PAUSED: {
        id: 'paused',
        icon: '⏸️',
        step: 'Paused',
        text: 'Press 5 (Navi) to resume, or press C to exit to the main menu.',
        glowTarget: 'btn-navi',
        dots: 3,
        dotIndex: 2
    },
    GAME_OVER: {
        id: 'game_over',
        icon: '💥',
        step: 'Game Over',
        text: 'Oops! Press 5 to continue. Did you beat the high score?',
        glowTarget: 'btn-navi',
        dots: 3,
        dotIndex: 2
    },
    HIGH_SCORES: {
        id: 'high_scores',
        icon: '🏆',
        step: 'High Scores',
        text: 'Check your top scores. Press C to go back to the menu.',
        glowTarget: 'btn-c',
        dots: 3,
        dotIndex: 2
    },
    HIGHSCORE_ENTRY: {
        id: 'highscore_entry',
        icon: '✏️',
        step: 'Enter Your Name',
        text: 'Press 2/8 to change a letter. Press 5 to move to the next character and save.',
        glowTarget: 'btn-key-2',
        dots: 3,
        dotIndex: 2
    },
    INSTRUCTIONS: {
        id: 'instructions',
        icon: '📖',
        step: 'How to Play',
        text: 'Reading the instructions. Press C to go back when you\'re ready!',
        glowTarget: 'btn-c',
        dots: 3,
        dotIndex: 2
    }
};

let currentHintId = null;
let hideHintTimer = null;
let glowedElement = null;

function isMobileView() {
    return window.innerWidth <= 600;
}

function removePreviousGlow() {
    if (glowedElement) {
        glowedElement.classList.remove('key-glow');
        glowedElement = null;
    }
}

function showHint(hintDef, autoHideMs = 0) {
    if (!isMobileView()) return;
    if (!hintDef) return;

    // Avoid re-triggering same hint immediately
    if (currentHintId === hintDef.id) return;
    currentHintId = hintDef.id;

    // Clear any pending hide timer
    if (hideHintTimer) {
        clearTimeout(hideHintTimer);
        hideHintTimer = null;
    }

    // Update content
    hintIcon.textContent = hintDef.icon;
    hintStep.textContent = hintDef.step;
    hintText.textContent = hintDef.text;

    // Build dots
    hintDotsEl.innerHTML = '';
    for (let i = 0; i < hintDef.dots; i++) {
        const dot = document.createElement('div');
        dot.className = 'hint-dot' + (i === hintDef.dotIndex ? ' active' : '');
        hintDotsEl.appendChild(dot);
    }

    // Apply glow to the suggested key
    removePreviousGlow();
    if (hintDef.glowTarget) {
        const target = document.getElementById(hintDef.glowTarget);
        if (target) {
            target.classList.add('key-glow');
            glowedElement = target;
        }
    }

    // Animate in
    hintBubble.classList.remove('visible');
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            hintBubble.classList.add('visible');
        });
    });

    // Auto-hide for transient hints (like BOOTING)
    if (autoHideMs > 0) {
        hideHintTimer = setTimeout(() => {
            hideHint();
        }, autoHideMs);
    }
}

function hideHint() {
    hintBubble.classList.remove('visible');
    removePreviousGlow();
    currentHintId = null;
}

// Watch game state to update hints
let lastState = null;
setInterval(() => {
    if (!isMobileView()) {
        // If resizing to desktop, hide hint
        if (hintBubble.classList.contains('visible')) hideHint();
        return;
    }

    const cur = state.current;
    if (cur === lastState) return;
    lastState = cur;

    switch (cur) {
        case STATES.POWER_OFF:
            showHint(HINTS.POWER_OFF);
            break;
        case STATES.BOOTING:
            showHint(HINTS.BOOTING, 3000); // auto-hide after 3s
            break;
        case STATES.MAIN_MENU:
            showHint(HINTS.MAIN_MENU, 5000);
            break;
        case STATES.MAP_SELECT:
            showHint(HINTS.MAP_SELECT, 5000);
            break;
        case STATES.SETTINGS:
            showHint(HINTS.SETTINGS, 5000);
            break;
        case STATES.PLAYING:
            showHint(HINTS.PLAYING, 4000);
            break;
        case STATES.PAUSED:
            showHint(HINTS.PAUSED);
            break;
        case STATES.GAME_OVER:
            showHint(HINTS.GAME_OVER);
            break;
        case STATES.HIGH_SCORES:
            showHint(HINTS.HIGH_SCORES, 4000);
            break;
        case STATES.HIGHSCORE_ENTRY:
            showHint(HINTS.HIGHSCORE_ENTRY);
            break;
        case STATES.INSTRUCTIONS:
            showHint(HINTS.INSTRUCTIONS, 4000);
            break;
    }
}, 300);

// Show power off hint immediately on load (mobile)
if (isMobileView()) {
    showHint(HINTS.POWER_OFF);
}
