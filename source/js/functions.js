const themes = {
  light: {
    name: "Light",
    backgroundImage: "fsb_background",
    textColor: "black"
  },
  dark: {
    name: "Dark",
    backgroundImage: "fsb_background_dark",
    textColor: "blue"
  },
  halloween: {
    name: "Halloween",
    backgroundImage: "fsb_background_halloween",
    textColor: "white"
  },
  christmas: {
    name: "Christmas",
    backgroundImage: "fsb_background_christmas",
    textColor: "black"
  },
  neon: {
    name: "Neon",
    backgroundImage: "fsb_background_neon",
    textColor: "#89eff3"
  },
  grassy: {
    name: "Grassy",
    backgroundImage: "fsb_background_grassy",
    textColor: "#163a21"
  }
};

import { loadEmojis } from '/EMOJIS/display.js';



const themeOrder = Object.keys(themes);
const savedTheme = localStorage.getItem("theme_preference");
let theme = themes[savedTheme] ? savedTheme : "light";

function applyTheme(themeName) {
  const selectedTheme = themes[themeName];

  if (!selectedTheme) {
    return;
  }

  theme = themeName;
  document.body.style.color = selectedTheme.textColor;
  document.body.style.backgroundImage = `url('/${selectedTheme.backgroundImage}.png')`;
  localStorage.setItem("theme_preference", themeName);

  const button = document.getElementById("switch_mode");
  if (button) {
    button.textContent = `Next Theme (Current: ${selectedTheme.name})`;
  }
}

function switch_mode() {
  const currentIndex = themeOrder.indexOf(theme);
  const nextIndex = (currentIndex + 1) % themeOrder.length;
  applyTheme(themeOrder[nextIndex]);
}

applyTheme(theme);

async function hashSHA256(message) {
  // 1. Encode the string as a UTF-8 byte array
  const msgBuffer = new TextEncoder().encode(message);

  // 2. Hash the message (returns an ArrayBuffer)
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);

  // 3. Convert the ArrayBuffer to a hexadecimal string
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return hashHex;
}


window.switch_mode = switch_mode;
window.hashSHA256 = hashSHA256;


loadEmojis();