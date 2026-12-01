const emojiMap = {
    '::bee': ['/EMOJIS/C_bee.png', 'The official FSB bee emoji!', '#f8a61c'],
};

// 2. The Regex (Handles optional \ and double-colon code)
const emojiRegex = /(\\?)(::[a-zA-Z0-9_]+)/g;

// 3. The Core Parsing Function
function parseEmojis(text) {
    if (!text) return "";

    return text.replace(emojiRegex, (match, escapeChar, shortcode) => {
        // If it starts with \, return just the shortcode (escaped)
        if (escapeChar === "\\") {
            return shortcode;
        }

        // If found in map, return the image tag
        if (emojiMap[shortcode]) {
            const [url, desc, color] = emojiMap[shortcode];
            return `<img src="${url}" 
                         class="custom-emoji" 
                         data-shortcode="${shortcode}"
                         role="button"
                         tabindex="0"
                         style="height: 1em; background-color: transparent; cursor: pointer;"
                         title='Copy emoji code: "${shortcode}"'
                         alt='Emoji code: "${shortcode}", Description: "${desc}".'>`;
        }

        // Otherwise, return original text
        return match;
    });
}

// 4. The Global Scanner (Finds <td>, <p>, <div>, etc.)
function initEmojiScanner() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    const nodesToReplace = [];

    // Find all text nodes containing "::"
    while (node = walker.nextNode()) {
        if (node.nodeValue.includes('::')) {
            nodesToReplace.push(node);
        }
    }

    // Swap text for HTML
    nodesToReplace.forEach(textNode => {
        const originalText = textNode.nodeValue;
        const newHTML = parseEmojis(originalText);

        if (newHTML !== originalText) {
            const span = document.createElement('span');
            span.innerHTML = newHTML;
            textNode.parentNode.replaceChild(span, textNode);
        }
    });
}

async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // Try the textarea fallback below when clipboard permission is denied.
        }
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand ? document.execCommand('copy') : false;
    textarea.remove();
    return copied;
}

export async function copyEmoji(shortcode) {
    if (!shortcode || !emojiMap[shortcode]) return false;

    try {
        return await copyText(shortcode);
    } catch {
        return false;
    }
}

function showCopyFeedback(emoji, copied, shortcode) {
    const originalTitle = `Copy emoji code: "${shortcode}"`;
    emoji.title = copied ? `Copied "${shortcode}"!` : `Could not copy "${shortcode}"`;

    if (copied) {
        const [, , color] = emojiMap[shortcode];
        const previousFeedback = document.querySelector('.emoji-copy-feedback');
        if (previousFeedback) previousFeedback.remove();

        const rect = emoji.getBoundingClientRect();
        const feedback = document.createElement('span');
        feedback.className = 'emoji-copy-feedback';
        feedback.textContent = 'Copied!';
        feedback.style.position = 'fixed';
        feedback.style.left = `${rect.left + (rect.width / 2)}px`;
        feedback.style.top = `${rect.top - 8}px`;
        feedback.style.transform = 'translate(-50%, -100%)';
        feedback.style.padding = '4px 8px';
        feedback.style.borderRadius = '6px';
        feedback.style.backgroundColor = color;
        feedback.style.color = '#000';
        feedback.style.fontSize = '12px';
        feedback.style.fontWeight = 'bold';
        feedback.style.whiteSpace = 'nowrap';
        feedback.style.pointerEvents = 'none';
        feedback.style.zIndex = '1000';
        feedback.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.25)';
        document.body.appendChild(feedback);

        window.setTimeout(() => feedback.remove(), 1200);
    }

    window.setTimeout(() => {
        emoji.title = originalTitle;
    }, 1200);
}

function initEmojiCopying() {
    if (document.body.dataset.emojiCopyReady) return;
    document.body.dataset.emojiCopyReady = 'true';

    document.body.addEventListener('click', async (event) => {
        const emoji = event.target.closest('.custom-emoji');
        if (!emoji) return;

        const shortcode = emoji.dataset.shortcode;
        const copied = await copyEmoji(shortcode);
        showCopyFeedback(emoji, copied, shortcode);
    });

    document.body.addEventListener('keydown', async (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;

        const emoji = event.target.closest('.custom-emoji');
        if (!emoji) return;

        event.preventDefault();
        const shortcode = emoji.dataset.shortcode;
        const copied = await copyEmoji(shortcode);
        showCopyFeedback(emoji, copied, shortcode);
    });
}

export function loadEmojis() {
    window.addEventListener('load', () => {
        initEmojiScanner();
        initEmojiCopying();
    });
}
