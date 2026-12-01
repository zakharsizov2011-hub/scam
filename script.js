const app = document.querySelector("#app");

const MAX_PLAYERS = 8;
const TOTAL_ROUNDS = 5;

const products = [
  { category: "Еда", word: "Пицца с ананасом" },
  { category: "Еда", word: "Кофе с сыром" },
  { category: "Еда", word: "Суп со вкусом шоколада" },
  { category: "Техника", word: "Умный холодильник" },
  { category: "Техника", word: "Телефон с проектором" },
  { category: "Техника", word: "Наушники для кошек" },
  { category: "Транспорт", word: "Летающий самокат" },
  { category: "Транспорт", word: "Подводное такси" },
  { category: "Одежда", word: "Самоочищающиеся носки" },
  { category: "Одежда", word: "Куртка с подогревом" },
  { category: "Услуги", word: "Доставка на Луну" },
  { category: "Услуги", word: "Персональный робот-советчик" }
];

let game = null;
let setupNames = ["Игрок 1", "Игрок 2", "Игрок 3"];
let setupError = "";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderSetup() {
  const inputs = setupNames.map((name, index) => `
    <label class="player-row">
      <span class="player-number">${index + 1}</span>
      <input
        class="player-input"
        data-index="${index}"
        maxlength="20"
        placeholder="Имя игрока"
        value="${escapeHtml(name)}"
        aria-label="Имя игрока ${index + 1}"
      >
    </label>
  `).join("");

  app.innerHTML = `
    <section>
      <p class="eyebrow">Друзья, подозреваемые и один мошенник</p>
      <h1>Скам или<br>правда?</h1>
      <p class="lead">
        Все, кроме одного игрока, знают, что продают. У мошенника только
        категория — ему придётся выкручиваться!
      </p>

      <div class="panel">
        <div class="panel-title">Кто играет?</div>
        <div class="player-list">${inputs}</div>

        <div class="button-row">
          <button class="btn btn-secondary" data-action="add-player"
            ${setupNames.length >= MAX_PLAYERS ? "disabled" : ""}>
            + Добавить игрока
          </button>
          ${setupNames.length > 3 ? `
            <button class="btn btn-secondary" data-action="remove-player">
              Убрать последнего
            </button>
          ` : ""}
        </div>

        ${setupError ? `<p class="hint" style="color: var(--danger)">${escapeHtml(setupError)}</p>` : ""}

        <button class="btn btn-primary btn-wide" data-action="start">
          Начать игру →
        </button>
        <p class="hint">Нужно от 3 до 8 игроков. Играйте по очереди на одном устройстве.</p>
      </div>
    </section>
  `;
}

function startGame() {
  const names = setupNames
    .map(name => name.trim())
    .filter(Boolean);

  if (names.length < 3) {
    setupError = "Добавьте имена хотя бы трёх игроков.";
    renderSetup();
    return;
  }

  game = {
    players: names.map(name => ({ name, score: 0 })),
    round: 1,
    phase: "roles",
    spy: Math.floor(Math.random() * names.length),
    product: products[Math.floor(Math.random() * products.length)],
    revealIndex: 0,
    roleShown: false,
    selectedVote: null,
    caught: false
  };

  render();
}

function renderRoles() {
  if (game.revealIndex >= game.players.length) {
    game.phase = "discussion";
    render();
    return;
  }

  const player = game.players[game.revealIndex];
  const isSpy = game.revealIndex === game.spy;

  app.innerHTML = `
    <section class="center">
      <div class="round-info">Раунд ${game.round} из ${TOTAL_ROUNDS}</div>
      <p class="eyebrow">Передайте устройство</p>
      <h2>${escapeHtml(player.name)}, ваша очередь</h2>
      <p class="lead" style="margin-inline: auto">
        Убедитесь, что остальные не смотрят на экран.
      </p>

      <div class="role-card ${game.roleShown ? "" : "hidden-role"}">
        ${game.roleShown ? `
          <div class="role-emoji">${isSpy ? "🦹" : "📦"}</div>
          <div class="eyebrow">${isSpy ? "Ваша роль" : "Что нужно продать"}</div>
          ${isSpy ? `
            <div class="role-word">Мошенник</div>
            <div class="category">Категория: ${escapeHtml(game.product.category)}</div>
            <p class="hint">Слушайте других и попробуйте угадать товар.</p>
          ` : `
            <div class="role-word">${escapeHtml(game.product.word)}</div>
            <div class="category">Категория: ${escapeHtml(game.product.category)}</div>
            <p class="hint">Придумайте короткую убедительную рекламу.</p>
          `}
        ` : `
          <div class="role-emoji">🔒</div>
          <div class="eyebrow">Секретная информация</div>
          <div class="role-word">Нажмите, чтобы увидеть</div>
          <p class="hint">Не подглядывайте в чужую роль!</p>
        `}
      </div>

      <button class="btn btn-primary btn-wide" data-action="${game.roleShown ? "next-role" : "show-role"}">
        ${game.roleShown
          ? (game.revealIndex === game.players.length - 1 ? "Все готовы →" : "Скрыть и передать →")
          : "Показать мою роль"}
      </button>
    </section>
  `;
}

function renderDiscussion() {
  const players = game.players.map((player, index) => `
    <div class="score-row">
      <span>${escapeHtml(player.name)}</span>
      <span class="score-points">${player.score} очк.</span>
    </div>
  `).join("");

  app.innerHTML = `
    <section>
      <div class="round-info">Раунд ${game.round} из ${TOTAL_ROUNDS}</div>
      <p class="eyebrow">Время блефовать</p>
      <h2>Продавайте товар!</h2>
      <p class="lead">
        По очереди придумайте короткий рекламный питч. Не называйте товар прямо:
        мошенник может вычислить его по вашим словам.
      </p>

      <div class="callout">
        <b>Совет:</b> скажите, кому пригодится товар и почему его стоит купить.
        После обсуждения вместе выберите одного подозреваемого.
      </div>

      <div class="panel">
        <div class="panel-title">Счёт</div>
        <div class="score-list">${players}</div>
        <button class="btn btn-primary btn-wide" data-action="go-vote">
          Перейти к голосованию →
        </button>
      </div>
    </section>
  `;
}

function renderVote() {
  const options = game.players.map((player, index) => `
    <button
      class="vote-option ${game.selectedVote === index ? "selected" : ""}"
      data-action="select-vote"
      data-player="${index}"
    >
      <span>${escapeHtml(player.name)}</span>
      <span class="check">${game.selectedVote === index ? "✓" : ""}</span>
    </button>
  `).join("");

  app.innerHTML = `
    <section>
      <div class="round-info">Раунд ${game.round} из ${TOTAL_ROUNDS}</div>
      <p class="eyebrow">Обвинение предъявлено</p>
      <h2>Кто здесь мошенник?</h2>
      <p class="lead">Обсудите подозрения и выберите одного игрока.</p>

      <div class="vote-list">${options}</div>

      <button class="btn btn-primary btn-wide" data-action="submit-vote"
        ${game.selectedVote === null ? "disabled" : ""}>
        Подтвердить голос →
      </button>
    </section>
  `;
}

function resolveVote() {
  game.caught = game.selectedVote === game.spy;

  if (game.caught) {
    game.players.forEach((player, index) => {
      if (index !== game.spy) player.score += 2;
    });
  } else {
    game.players[game.spy].score += 2;
  }

  game.phase = "result";
  render();
}

function renderResult() {
  const spyName = game.players[game.spy].name;
  const roundMessage = game.caught
    ? `Мошенник ${escapeHtml(spyName)} разоблачён!`
    : `${escapeHtml(spyName)} всех обманул и получил очки.`;

  const scoreRows = [...game.players]
    .map((player, index) => ({ ...player, index }))
    .sort((a, b) => b.score - a.score)
    .map(player => `
      <div class="score-row">
        <span>${player.index === game.spy ? "🦹 " : ""}${escapeHtml(player.name)}</span>
        <span class="score-points">${player.score} очк.</span>
      </div>
    `).join("");

  const finished = game.round >= TOTAL_ROUNDS;

  app.innerHTML = `
    <section>
      <p class="eyebrow">${finished ? "Игра окончена" : "Итоги раунда"}</p>
      <h2>${finished ? "Карты раскрыты." : "Дело раскрыто."}</h2>
      <p class="lead">${roundMessage}</p>

      <div class="panel">
        <div class="panel-title">${finished ? "Финальный счёт" : "Текущий счёт"}</div>
        <div class="score-list">${scoreRows}</div>

        ${finished ? `
          <p class="callout">
            Победитель: <b class="winner">${escapeHtml(getWinners())}</b>
          </p>
          <button class="btn btn-primary btn-wide" data-action="restart">
            Играть снова ↻
          </button>
        ` : `
          <button class="btn btn-primary btn-wide" data-action="next-round">
            Следующий раунд →
          </button>
        `}
      </div>
    </section>
  `;
}

function getWinners() {
  const highest = Math.max(...game.players.map(player => player.score));
  return game.players
    .filter(player => player.score === highest)
    .map(player => player.name)
    .join(", ");
}

function nextRound() {
  game.round += 1;
  game.spy = Math.floor(Math.random() * game.players.length);
  game.product = products[Math.floor(Math.random() * products.length)];
  game.revealIndex = 0;
  game.roleShown = false;
  game.selectedVote = null;
  game.caught = false;
  game.phase = "roles";
  render();
}

function render() {
  if (!game) {
    renderSetup();
    return;
  }

  switch (game.phase) {
    case "roles":
      renderRoles();
      break;
    case "discussion":
      renderDiscussion();
      break;
    case "vote":
      renderVote();
      break;
    case "result":
      renderResult();
      break;
  }
}

document.addEventListener("input", event => {
  if (!event.target.matches(".player-input")) return;

  const index = Number(event.target.dataset.index);
  setupNames[index] = event.target.value;
});

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.dataset.action;

  if (action === "add-player") {
    if (setupNames.length < MAX_PLAYERS) {
      setupNames.push(`Игрок ${setupNames.length + 1}`);
      setupError = "";
      renderSetup();
    }
  }

  if (action === "remove-player") {
    if (setupNames.length > 3) {
      setupNames.pop();
      renderSetup();
    }
  }

  if (action === "start") {
    startGame();
  }

  if (action === "show-role") {
    game.roleShown = true;
    render();
  }

  if (action === "next-role") {
    game.revealIndex += 1;
    game.roleShown = false;
    render();
  }

  if (action === "go-vote") {
    game.phase = "vote";
    game.selectedVote = null;
    render();
  }

  if (action === "select-vote") {
    game.selectedVote = Number(button.dataset.player);
    render();
  }

  if (action === "submit-vote" && game.selectedVote !== null) {
    resolveVote();
  }

  if (action === "next-round") {
    nextRound();
  }

  if (action === "restart") {
    setupNames = game.players.map(player => player.name);
    game = null;
    setupError = "";
    render();
  }
});

render();
