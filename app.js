const sectors = {
  capital: {
    name: "Airohi",
    tag: "ROYAL CAPITAL",
    desc: "The heart of the realm. Production and morale are at maximum capacity.",
    defense: "92%",
    control: "Elvis Realm",
    income: "+18 gold",
    type: "capital"
  },
  west: {
    name: "West Haven",
    tag: "ALLIED TERRITORY",
    desc: "A fortified harbor supplying the western flank with gold and provisions.",
    defense: "76%",
    control: "Elvis Realm",
    income: "+12 gold",
    type: "allied"
  },
  north: {
    name: "Veyra Citadel",
    tag: "ENEMY STRONGHOLD",
    desc: "The final Veyra command fortress. Break its defenses to end the northern siege.",
    defense: "84%",
    control: "Veyra Dominion",
    income: "Hostile",
    type: "enemy"
  },
  east: {
    name: "Sunward Pass",
    tag: "ALLIED OUTPOST",
    desc: "The eastern mountain gate. A stable route for reinforcements and supply.",
    defense: "68%",
    control: "Elvis Realm",
    income: "+8 gold",
    type: "allied"
  },
  south: {
    name: "Golden Vale",
    tag: "CONTESTED TERRITORY",
    desc: "Fertile borderlands rich in gold. Local forces await a protector.",
    defense: "48%",
    control: "Independent",
    income: "+22 gold",
    type: "neutral"
  }
};

const state = {
  turn: 1,
  gold: 240,
  power: 120,
  legions: 36,
  selected: "capital",
  liberated: 2
};

const $ = (id) => document.getElementById(id);

function setSector(id) {
  state.selected = id;
  const sector = sectors[id];
  document.querySelectorAll(".sector").forEach((button) => {
    button.classList.toggle("selected", button.dataset.sector === id);
  });
  $("sectorTag").textContent = sector.tag;
  $("sectorName").textContent = sector.name;
  $("sectorDesc").textContent = sector.desc;
  $("defenseValue").textContent = sector.defense;
  $("controlValue").textContent = sector.control;
  $("incomeValue").textContent = sector.income;
  $("sectorStatus").textContent = sector.type === "enemy" ? "HOSTILE" : "REVEAL";

  const isEnemy = sector.type === "enemy";
  const isNeutral = sector.type === "neutral";
  $("attackButton").disabled = !isEnemy && !isNeutral;
  $("fortifyButton").disabled = isEnemy;
}

function updateResources() {
  $("turnNumber").textContent = String(state.turn).padStart(2, "0");
  $("goldValue").textContent = state.gold;
  $("powerValue").textContent = state.power;
  $("legionValue").textContent = state.legions;
  $("objectiveCount").textContent = `${state.liberated} / 4 sectors liberated`;
  $("objectiveProgress").style.width = `${Math.min(100, state.liberated * 25)}%`;
  if (state.liberated >= 4) {
    $("objectiveTitle").textContent = "The Realm Is Unified";
    $("statusText").textContent = "VICTORIOUS";
  }
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

document.querySelectorAll(".sector").forEach((button) => {
  button.addEventListener("click", () => setSector(button.dataset.sector));
});

$("fortifyButton").addEventListener("click", () => {
  if (state.gold < 80) return showToast("Insufficient imperial gold");
  state.gold -= 80;
  state.power += 14;
  updateResources();
  $("battleFeed").textContent = `${sectors[state.selected].name} fortified. Defense reinforcement deployed.`;
  showToast("Sector fortified");
});

$("attackButton").addEventListener("click", () => {
  if (state.power < 120) return showToast("Insufficient war power");
  const target = sectors[state.selected];
  state.power -= 120;
  state.gold += 16;

  if (target.type === "enemy" || target.type === "neutral") {
    state.liberated += 1;
    target.type = "allied";
    target.control = "Elvis Realm";
    target.income = target.name === "Veyra Citadel" ? "+30 gold" : "+22 gold";
    const button = document.querySelector(`[data-sector="${state.selected}"]`);
    button.classList.remove("enemy", "neutral");
    button.classList.add("liberated", "allied");
    button.querySelector("small").textContent = "Liberated";
    $("sectorTag").textContent = "LIBERATED TERRITORY";
    $("controlValue").textContent = "Elvis Realm";
    $("battleFeed").textContent = `Victory at ${target.name}. Royal banners now fly over the sector.`;
  }

  $("attackButton").disabled = true;
  updateResources();
  showToast("Victory secured");
});

$("endTurn").addEventListener("click", () => {
  state.turn += 1;
  state.gold += 18;
  state.power += 12;
  state.legions += 4;
  updateResources();
  $("battleFeed").textContent = `Turn ${state.turn}: new reinforcements arrive at Airohi.`;
  showToast(`Turn ${state.turn} begins`);
});

setSector("capital");
updateResources();
