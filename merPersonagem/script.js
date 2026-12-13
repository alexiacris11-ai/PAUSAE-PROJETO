/* =========================================
   ÍCONES
========================================= */

const iconesPausae = {
    check: `<svg class="icon" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2.4" stroke-linecap="round"
        stroke-linejoin="round" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,

    lock: `<svg class="icon" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round"
        stroke-linejoin="round" aria-hidden="true">
        <rect x="5" y="11" width="14" height="9" rx="2.5"/>
        <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>`
};


/* =========================================
   DADOS DOS ITENS
   - price: 0 = grátis
   - none: true = opção "sem item" (camada vazia)
========================================= */

const items = {

    skin: [
        { id: "skin1", name: "Cinza inicial", price: 0, color: "#c5c5d0" },
        { id: "skin2", name: "Pele clara", price: 0, color: "#f2c9ae" },
        { id: "skin3", name: "Pele média", price: 0, color: "#d9a27c" },
        { id: "skin4", name: "Pele morena", price: 0, color: "#a56f4e" },
        { id: "skin5", name: "Pele escura", price: 0, color: "#6b4333" }
    ],

    face: [
        { id: "face1", name: "Rosto suave", price: 0, shape: "soft" },
        { id: "face2", name: "Rosto alongado", price: 0, shape: "long" }
    ],

    eyes: [
        { id: "eyes1", name: "Olhar tranquilo", price: 0, color: "#30303a", big: false },
        { id: "eyes2", name: "Olhar curioso", price: 10, color: "#4f9a7a", big: true }
    ],

    hair: [
        { id: "hair0", name: "Sem cabelo", price: 0, none: true },
        { id: "hair1", name: "Curto castanho", price: 0, style: "short", color: "#6b4533" },
        { id: "hair2", name: "Longo roxo", price: 15, style: "long", color: "#8a5fa8" },
        { id: "hair3", name: "Cachos escuros", price: 20, style: "curly", color: "#2f2c36" }
    ],

    shirt: [
        { id: "shirt1", name: "Camiseta cinza", price: 0, style: "tee", color: "#aeb0c0" },
        { id: "shirt2", name: "Camiseta menta", price: 10, style: "tee", color: "#7fcdb0" },
        { id: "shirt3", name: "Moletom lavanda", price: 20, style: "hoodie", color: "#a98bc6" }
    ],

    jacket: [
        { id: "jacket0", name: "Sem jaqueta", price: 0, none: true },
        { id: "jacket1", name: "Jaqueta azul", price: 25, color: "#4f7fa6" }
    ],

    pants: [
        { id: "pants1", name: "Calça cinza", price: 0, style: "long", color: "#777c91" },
        { id: "pants2", name: "Shorts areia", price: 10, style: "shorts", color: "#d9bf8c" },
        { id: "pants3", name: "Saia ameixa", price: 15, style: "skirt", color: "#8a5f91" }
    ],

    shoes: [
        { id: "shoes1", name: "Tênis cinza", price: 0, color: "#555664" },
        { id: "shoes2", name: "Tênis menta", price: 10, color: "#4aae92" }
    ],

    hat: [
        { id: "hat0", name: "Sem boné", price: 0, none: true },
        { id: "hat1", name: "Boné lilás", price: 15, color: "#9a73bd" }
    ],

    glasses: [
        { id: "glasses0", name: "Sem óculos", price: 0, none: true },
        { id: "glasses1", name: "Óculos redondos", price: 10, color: "#333340" }
    ],

    accessory: [
        { id: "accessory0", name: "Sem acessório", price: 0, none: true },
        { id: "accessory1", name: "Colar estrela", price: 10, color: "#e4b94d" }
    ]

};

const categoryNames = {
    skin: "Tom de pele",
    face: "Rosto",
    eyes: "Olhos",
    hair: "Cabelos",
    shirt: "Camisetas e moletons",
    jacket: "Jaquetas",
    pants: "Calças, shorts e saias",
    shoes: "Calçados",
    hat: "Bonés",
    glasses: "Óculos",
    accessory: "Acessórios"
};

/* =========================================
   ELEMENTOS DA PÁGINA
========================================= */

const categoryButtons = document.querySelectorAll(".category");
const itemsGrid = document.getElementById("itemsGrid");
const categoryTitle = document.getElementById("categoryTitle");
const chooseButton = document.getElementById("chooseItem");
const coinCount = document.getElementById("coinCount");
const coinLabel = document.getElementById("coinLabel");
const coinsBadge = document.querySelector(".coins");
const characterStage = document.getElementById("characterStage");
const inventoryModal = document.getElementById("inventoryModal");
const inventoryList = document.getElementById("inventoryList");
const openInventory = document.getElementById("openInventory");
const closeInventory = document.getElementById("closeInventory");
const toast = document.getElementById("toast");


/* =========================================
   MOEDAS (vêm do XP dos Desafios)
   moedas = XP total − moedas já gastas em itens
   O XP é o mesmo da página Desafios: 10 de base
   + o XP de cada evento com participação confirmada.
========================================= */

const KEY_CHARACTER = "pausae-personagem";   // itens comprados, em uso e moedas gastas
const KEY_EVENTS = "pausae-eventos";         // eventos confirmados (página Desafios)
const BASE_XP = 10;

const EVENT_XP = {
    "exposicao": 20,
    "cinema-sala": 15,
    "cinema-ar-livre": 20,
    "musica": 20,
    "caminhada": 10,
    "ceramica": 25,
    "feira": 15
};

function totalXp() {

    let confirmed = [];

    try {
        const saved = JSON.parse(localStorage.getItem(KEY_EVENTS) || "[]");
        if (Array.isArray(saved)) {
            confirmed = saved;
        }
    } catch (error) {}

    let xp = BASE_XP;

    Object.keys(EVENT_XP).forEach(id => {
        if (confirmed.includes(id)) {
            xp += EVENT_XP[id];
        }
    });

    return xp;

}


/* =========================================
   ESTADO
========================================= */

let currentCategory = "skin";

// item que o usuário clicou (ainda em teste)
let selectedItem = null;

// teste temporário: { categoria: idDoItem }
let preview = {};

// moedas já gastas e ids dos itens que o usuário já escolheu/desbloqueou
let spent = 0;
let owned = [];

// o que o personagem está vestindo de verdade
const equipped = {
    skin: "skin1",
    face: "face1",
    eyes: "eyes1",
    hair: "hair0",
    shirt: "shirt1",
    jacket: "jacket0",
    pants: "pants1",
    shoes: "shoes1",
    hat: "hat0",
    glasses: "glasses0",
    accessory: "accessory0"
};

const defaults = { ...equipped };

function getCoins() {
    return Math.max(0, totalXp() - spent);
}


/* =========================================
   SALVAR E CARREGAR (neste navegador)
========================================= */

function save() {

    try {
        localStorage.setItem(KEY_CHARACTER, JSON.stringify({ spent, owned, equipped }));
    } catch (error) {}

}

function load() {

    let data = null;

    try {
        data = JSON.parse(localStorage.getItem(KEY_CHARACTER) || "null");
    } catch (error) {}

    if (!data || typeof data !== "object") {
        return;
    }

    if (typeof data.spent === "number" && data.spent >= 0 && isFinite(data.spent)) {
        spent = Math.floor(data.spent);
    }

    if (Array.isArray(data.owned)) {

        // só aceita itens que existem e que custam moedas ou são "reais"
        owned = data.owned.filter(id => {
            const found = findItem(id);
            return found && !found.item.none;
        });

    }

    if (data.equipped && typeof data.equipped === "object") {

        for (const category in defaults) {

            const found = findItem(data.equipped[category]);

            if (!found || found.category !== category) {
                continue;
            }

            // item pago só vale se estiver no inventário
            if (found.item.price > 0 && !owned.includes(found.item.id)) {
                continue;
            }

            equipped[category] = found.item.id;

        }

    }

}


/* =========================================
   FUNÇÕES AUXILIARES
========================================= */

function findItem(id) {

    for (const category in items) {

        const item = items[category].find(option => option.id === id);

        if (item) {
            return { item, category };
        }

    }

    return null;

}

function isLocked(item) {
    return item.price > 0 && !owned.includes(item.id);
}

function currentLook() {
    return { ...equipped, ...preview };
}

function resolveLook(look) {

    const resolved = {};

    for (const category in items) {

        resolved[category] =
            items[category].find(item => item.id === look[category])
            || items[category][0];

    }

    return resolved;

}

let toastTimer;

function showToast(message) {

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2600);

}

function updateCoins(animate) {

    const coins = getCoins();

    coinCount.textContent = coins;
    coinLabel.textContent = coins === 1 ? "moeda" : "moedas";

    if (animate) {

        coinsBadge.classList.add("pulse");

        setTimeout(() => coinsBadge.classList.remove("pulse"), 300);

    }

}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
}


/* =========================================
   DESENHAR O PERSONAGEM (CAMADAS)
   Cada categoria é uma camada independente.
========================================= */

function characterSVG(look, { mini = false } = {}) {

    const p = resolveLook(look);

    const outline = "#555664";
    const stroke = `stroke="${outline}" stroke-width="2" stroke-linejoin="round"`;
    const skin = p.skin.color;

    const longFace = p.face.shape === "long";
    const faceShift = longFace ? 3 : 0;

    const layers = [];


    /* sombra */
    layers.push(`<ellipse class="char-shadow" cx="120" cy="323" rx="55" ry="9"/>`);


    /* cabelo longo (parte de trás) */
    if (!p.hair.none && p.hair.style === "long") {

        layers.push(`
            <path d="M76 76 Q70 28 120 30 Q170 28 164 76
                L170 152 Q120 164 70 152 Z"
                fill="${p.hair.color}" ${stroke}/>
        `);

    }


    /* pernas */
    layers.push(`
        <path d="M103 236 L118 236 L118 300 L103 300 Z
                 M122 236 L137 236 L137 300 L122 300 Z"
            fill="${skin}" ${stroke}/>
    `);


    /* calça, shorts ou saia */
    const pantsShapes = {
        long: "M101 230 L139 230 L137 300 L122 300 L120 249 L118 300 L103 300 Z",
        shorts: "M101 230 L139 230 L141 264 L122 264 L120 249 L118 264 L99 264 Z",
        skirt: "M101 230 L139 230 L153 270 L87 270 Z"
    };

    layers.push(`
        <path d="${pantsShapes[p.pants.style]}"
            fill="${p.pants.color}" ${stroke}/>
    `);


    /* sapatos */
    layers.push(`
        <path d="M103 298 L120 298 L119 310 L91 313 Q86 310 92 304 Z
                 M122 298 L137 298 L149 304 Q155 310 148 313 L120 313 Z"
            fill="${p.shoes.color}" stroke="#454550" stroke-width="1.8"
            stroke-linejoin="round"/>
    `);


    /* braços */
    layers.push(`
        <path d="M91 143 L77 188 L68 220 Q65 231 74 235
                 Q84 238 88 225 L105 174 Z"
            fill="${skin}" ${stroke}/>
        <path d="M149 143 L163 188 L172 220 Q175 231 166 235
                 Q156 238 152 225 L135 174 Z"
            fill="${skin}" ${stroke}/>
    `);


    /* pescoço */
    layers.push(`
        <rect x="108" y="112" width="24" height="26"
            fill="${skin}" ${stroke}/>
    `);


    /* camiseta ou moletom */
    if (p.shirt.style === "hoodie") {

        layers.push(`
            <path d="M91 138 L106 132 L134 132 L149 138
                L172 214 L151 223 L139 176 L139 236
                L101 236 L101 176 L89 223 L68 214 Z"
                fill="${p.shirt.color}" ${stroke}/>

            <path d="M104 133 Q120 154 136 133 Q136 124 120 126
                Q104 124 104 133 Z"
                fill="${p.shirt.color}" ${stroke}/>

            <path d="M104 133 Q120 154 136 133 Q136 124 120 126
                Q104 124 104 133 Z"
                fill="rgba(0,0,0,.08)"/>

            <path d="M115 146 L115 166 M125 146 L125 166"
                stroke="#ffffff" stroke-opacity=".85" stroke-width="2"
                stroke-linecap="round" fill="none"/>

            <path d="M104 204 L136 204 L140 224 L100 224 Z"
                fill="rgba(0,0,0,.07)" ${stroke}/>
        `);

    } else {

        layers.push(`
            <path d="M91 138 L106 132 L134 132 L149 138
                L168 168 L148 178 L139 160 L139 232
                L101 232 L101 160 L92 178 L72 168 Z"
                fill="${p.shirt.color}" ${stroke}/>
        `);

    }


    /* jaqueta */
    if (!p.jacket.none) {

        layers.push(`
            <path d="M91 138 L106 132 L113 132 L113 226
                L101 226 L101 180 L89 223 L68 214 Z"
                fill="${p.jacket.color}" ${stroke}/>

            <path d="M149 138 L134 132 L127 132 L127 226
                L139 226 L139 180 L151 223 L172 214 Z"
                fill="${p.jacket.color}" ${stroke}/>
        `);

    }


    /* acessório (colar com estrela) */
    if (!p.accessory.none) {

        layers.push(`
            <path d="M108 134 Q120 158 132 134"
                fill="none" stroke="${p.accessory.color}"
                stroke-width="1.6" stroke-linecap="round"/>

            <polygon points="120,145 122.2,150.2 127.8,150.5
                123.4,154 124.9,159.4 120,156.3 115.1,159.4
                116.6,154 112.2,150.5 117.8,150.2"
                fill="${p.accessory.color}" stroke="#b8923a"
                stroke-width="1" stroke-linejoin="round"/>
        `);

    }


    /* orelhas */
    const earLeftX = longFace ? 81 : 77;
    const earRightX = longFace ? 159 : 163;
    const earY = longFace ? 85 : 83;

    layers.push(`
        <circle cx="${earLeftX}" cy="${earY}" r="10" fill="${skin}" ${stroke}/>
        <circle cx="${earRightX}" cy="${earY}" r="10" fill="${skin}" ${stroke}/>
    `);


    /* cabeça (formato do rosto) */
    if (longFace) {

        layers.push(`
            <ellipse cx="120" cy="82" rx="40" ry="46"
                fill="${skin}" ${stroke}/>
        `);

    } else {

        layers.push(`
            <circle cx="120" cy="80" r="43" fill="${skin}" ${stroke}/>
        `);

    }


    /* olhos, boca e óculos */
    const eyeRx = p.eyes.big ? 5.8 : 5;
    const eyeRy = p.eyes.big ? 8 : 7;

    let glasses = "";

    if (!p.glasses.none) {

        glasses = `
            <g fill="rgba(255,255,255,.25)" stroke="${p.glasses.color}"
                stroke-width="2.5" stroke-linecap="round">
                <circle cx="103" cy="82" r="12.5"/>
                <circle cx="137" cy="82" r="12.5"/>
                <path d="M115.5 80 Q120 77 124.5 80" fill="none"/>
                <path d="M90.5 82 L80 80 M149.5 82 L160 80" fill="none"/>
            </g>
        `;

    }

    layers.push(`
        <g transform="translate(0 ${faceShift})">
            <ellipse cx="103" cy="82" rx="${eyeRx}" ry="${eyeRy}"
                fill="${p.eyes.color}"/>
            <ellipse cx="137" cy="82" rx="${eyeRx}" ry="${eyeRy}"
                fill="${p.eyes.color}"/>
            <circle cx="104.5" cy="79.5" r="1.7" fill="#ffffff"/>
            <circle cx="138.5" cy="79.5" r="1.7" fill="#ffffff"/>

            <path d="M113 101 Q120 108 127 101" fill="none"
                stroke="${outline}" stroke-width="2"
                stroke-linecap="round"/>

            ${glasses}
        </g>
    `);


    /* cabelo (parte da frente) */
    if (!p.hair.none) {

        const color = p.hair.color;

        if (p.hair.style === "curly") {

            const curls = [
                [84, 66], [94, 46], [112, 36],
                [134, 36], [150, 46], [158, 66]
            ];

            layers.push(`
                ${curls.map(([x, y]) =>
                    `<circle cx="${x}" cy="${y}" r="14"
                        fill="${color}" ${stroke}/>`).join("")}

                ${curls.map(([x, y]) =>
                    `<circle cx="${x}" cy="${y}" r="13" fill="${color}"/>`).join("")}

                <path d="M78 76 Q76 40 120 38 Q164 40 162 76
                    Q145 54 120 54 Q95 54 78 76 Z"
                    fill="${color}"/>
            `);

        } else {

            layers.push(`
                <path d="M76 78 Q70 28 120 30 Q170 28 164 78
                    Q148 51 120 51 Q92 51 76 78 Z"
                    fill="${color}" ${stroke}/>
            `);

        }

    }


    /* boné */
    if (!p.hat.none) {

        layers.push(`
            <path d="M80 68 Q80 30 120 30 Q160 30 160 68
                Q120 60 80 68 Z"
                fill="${p.hat.color}" ${stroke}/>

            <path d="M84 66 Q130 58 178 72 Q176 80 140 76
                Q110 72 84 70 Z"
                fill="${p.hat.color}" ${stroke}/>

            <circle cx="120" cy="30" r="3.2" fill="${p.hat.color}" ${stroke}/>
        `);

    }


    const attributes = mini
        ? `class="mini-character" viewBox="40 24 160 300" aria-hidden="true"`
        : `id="character" viewBox="0 0 240 340" role="img"
            aria-label="Seu personagem personalizado"`;

    return `
        <svg ${attributes} xmlns="http://www.w3.org/2000/svg">
            ${layers.join("")}
        </svg>
    `;

}


/* =========================================
   ATUALIZAR PERSONAGEM PRINCIPAL
========================================= */

function renderCharacter() {

    characterStage.innerHTML = characterSVG(currentLook());

}


/* =========================================
   STATUS DE CADA ITEM
========================================= */

function getStatus(category, item) {

    if (equipped[category] === item.id) {
        return { type: "equipped", html: `${icons.check} Em uso` };
    }

    if (owned.includes(item.id)) {
        return { type: "owned", html: `${icons.check} No inventário` };
    }

    if (item.price === 0) {
        return { type: "free", html: "Básico · grátis" };
    }

    return { type: "locked", html: `${icons.lock} ${item.price} moedas` };

}


/* =========================================
   MOSTRAR OS ITENS DA CATEGORIA
========================================= */

function renderItems() {

    categoryTitle.textContent = categoryNames[currentCategory];

    itemsGrid.innerHTML = "";

    items[currentCategory].forEach(item => {

        const status = getStatus(currentCategory, item);

        const card = document.createElement("button");

        card.type = "button";
        card.classList.add("item-option");
        card.dataset.id = item.id;

        const isSelected = selectedItem && selectedItem.id === item.id;

        if (isSelected) {
            card.classList.add("selected");
        }

        card.setAttribute("aria-pressed", isSelected ? "true" : "false");

        // miniatura: personagem atual com este item na categoria
        const miniLook = { ...equipped, [currentCategory]: item.id };

        card.innerHTML = `
            <div class="item-preview">
                ${characterSVG(miniLook, { mini: true })}
            </div>

            <span class="item-name">${item.name}</span>

            <span class="item-status ${status.type}">
                ${status.html}
            </span>
        `;

        card.addEventListener("click", () => selectItem(item));

        itemsGrid.appendChild(card);

    });

}


/* =========================================
   TESTAR UM ITEM NO PERSONAGEM
========================================= */

function selectItem(item) {

    selectedItem = item;

    // se já está em uso, não há nada para testar
    preview = item.id === equipped[currentCategory]
        ? {}
        : { [currentCategory]: item.id };

    itemsGrid.querySelectorAll(".item-option").forEach(card => {

        const active = card.dataset.id === item.id;

        card.classList.toggle("selected", active);
        card.setAttribute("aria-pressed", active ? "true" : "false");

    });

    renderCharacter();

    updateChooseButton();

}


/* =========================================
   BOTÃO DE ESCOLHER
========================================= */

function updateChooseButton() {

    const coins = getCoins();

    if (!selectedItem) {

        chooseButton.disabled = true;
        chooseButton.innerHTML = "Escolha um item";

        return;

    }

    if (equipped[currentCategory] === selectedItem.id) {

        chooseButton.disabled = true;
        chooseButton.innerHTML = `${icons.check} Item em uso`;

        return;

    }

    if (isLocked(selectedItem)) {

        if (coins < selectedItem.price) {

            chooseButton.disabled = true;
            chooseButton.innerHTML =
                `${icons.lock} Faltam ${selectedItem.price - coins} moedas`;

        } else {

            chooseButton.disabled = false;
            chooseButton.innerHTML =
                `${icons.lock} Desbloquear por ${selectedItem.price} moedas`;

        }

        return;

    }

    chooseButton.disabled = false;
    chooseButton.innerHTML = `${icons.check} Usar ${selectedItem.name}`;

}

chooseButton.addEventListener("click", () => {

    if (!selectedItem) {
        return;
    }

    const item = selectedItem;
    let spentNow = false;

    if (isLocked(item)) {

        if (getCoins() < item.price) {

            showToast("Você ainda não tem moedas suficientes.");

            return;

        }

        spent += item.price;
        spentNow = true;

        showToast(`${item.name} desbloqueado!`);

    } else {

        showToast(`${item.name} em uso.`);

    }

    // itens "sem ..." não entram no inventário
    if (!item.none && !owned.includes(item.id)) {
        owned.push(item.id);
    }

    equipped[currentCategory] = item.id;

    preview = {};

    save();

    updateCoins(spentNow);

    renderItems();

    renderCharacter();

    updateChooseButton();

});


/* =========================================
   CATEGORIAS
========================================= */

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        categoryButtons.forEach(other => {
            other.classList.remove("active");
            other.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        currentCategory = button.dataset.category;

        // ao trocar de categoria, o teste volta ao que está em uso
        selectedItem = null;
        preview = {};

        renderItems();

        renderCharacter();

        updateChooseButton();

    });

});


/* =========================================
   INVENTÁRIO
========================================= */

function renderInventory() {

    inventoryList.innerHTML = "";

    if (owned.length === 0) {

        inventoryList.innerHTML = `
            <p class="empty-inventory">
                Você ainda não escolheu nenhum item.
            </p>
        `;

        return;

    }

    owned.forEach(id => {

        const found = findItem(id);

        if (!found) {
            return;
        }

        const { item, category } = found;

        const inUse = equipped[category] === item.id;

        const entry = document.createElement("div");

        entry.classList.add("inventory-entry");

        entry.innerHTML = `
            <div>
                <strong>${escapeHtml(item.name)}</strong>
                <small>${categoryNames[category]}</small>
            </div>

            ${inUse
                ? `<span class="inventory-status">${icons.check} Em uso</span>`
                : `<button class="inventory-use" type="button">Usar</button>`}
        `;

        const useButton = entry.querySelector(".inventory-use");

        if (useButton) {

            useButton.addEventListener("click", () => {

                equipped[category] = item.id;

                // se estava testando outra peça nessa categoria, cancela
                if (preview[category]) {
                    delete preview[category];
                }

                if (selectedItem && category === currentCategory) {
                    selectedItem = null;
                }

                save();

                renderInventory();
                renderItems();
                renderCharacter();
                updateChooseButton();

                showToast(`${item.name} em uso.`);

            });

        }

        inventoryList.appendChild(entry);

    });

}

openInventory.addEventListener("click", () => {

    renderInventory();

    inventoryModal.showModal();

});

closeInventory.addEventListener("click", () => inventoryModal.close());

// clicar no fundo escuro também fecha
inventoryModal.addEventListener("click", event => {

    if (event.target === inventoryModal) {
        inventoryModal.close();
    }

});


/* =========================================
   TEMA ESCURO (mesma chave das outras páginas)
========================================= */

const themeBtn = document.getElementById("themeBtn");

function setTheme(dark) {

    if (dark) {
        document.documentElement.setAttribute("data-theme", "dark");
    } else {
        document.documentElement.removeAttribute("data-theme");
    }

    themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");

    try {
        localStorage.setItem("pausae-theme", dark ? "dark" : "light");
    } catch (error) {}

}

themeBtn.setAttribute(
    "aria-pressed",
    document.documentElement.getAttribute("data-theme") === "dark" ? "true" : "false"
);

themeBtn.addEventListener("click", () => {
    setTheme(document.documentElement.getAttribute("data-theme") !== "dark");
});


/* =========================================
   MENU NO CELULAR
========================================= */

const menu = document.getElementById("menu");
const scrim = document.getElementById("scrim");
const menuBtn = document.getElementById("menuBtn");

function setMenu(open) {

    menu.classList.toggle("open", open);
    scrim.classList.toggle("show", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");

}

menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
scrim.addEventListener("click", () => setMenu(false));

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        setMenu(false);
    }

});


/* =========================================
   LINKS AINDA NÃO LIGADOS
========================================= */

document.addEventListener("click", event => {

    const link = event.target.closest("[data-soon]");

    if (!link) {
        return;
    }

    event.preventDefault();

    showToast("Disponível na versão completa.");

});


/* =========================================
   INICIALIZAÇÃO
========================================= */

load();

updateCoins(false);

renderItems();

renderCharacter();

updateChooseButton();

// ao voltar para esta página pelo botão "voltar", recalcula as moedas
window.addEventListener("pageshow", () => {

    updateCoins(false);

    updateChooseButton();

});
