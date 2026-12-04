// Адреса API
var API_BASE = "https://official-joke-api.appspot.com";
var BACKUP_BASE = "https://v2.jokeapi.dev/joke/";
// У запасного API жанры называются по-другому
var BACKUP_CATEGORIES = { all: "Any", general: "Misc", programming: "Programming", dad: "Pun" };
var GENRES = ["all", "general", "programming", "dad", "knock-knock"];

// Находим элементы на странице
var setupText = document.getElementById("setup");
var punchlineText = document.getElementById("punchline");
var categoryText = document.getElementById("category");
var loader = document.getElementById("loader");
var errorBox = document.getElementById("error");
var errorText = document.getElementById("error-text");
var generateBtn = document.getElementById("generate-btn");
var backBtn = document.getElementById("back-btn");
var likeBtn = document.getElementById("like-btn");
var dislikeBtn = document.getElementById("dislike-btn");
var copyBtn = document.getElementById("copy-btn");
var shareBtn = document.getElementById("share-btn");
var retryBtn = document.getElementById("retry-btn");
var favoritesBtn = document.getElementById("favorites-btn");
var favCount = document.getElementById("fav-count");
var favPanel = document.getElementById("fav-panel");
var favList = document.getElementById("fav-list");
var favEmpty = document.getElementById("fav-empty");
var favClose = document.getElementById("fav-close");
var hiddenCount = document.getElementById("hidden-count");
var unhideBtn = document.getElementById("unhide-btn");
var chips = document.querySelectorAll(".chip");
var toast = document.getElementById("toast");

// ----- Сохранение в браузере (localStorage) -----
function loadList(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    return [];
  }
}
function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.log(error);
  }
}

var favorites = loadList("jokeFavorites"); // понравившиеся шутки
var hidden = loadList("jokeHidden");       // скрытые шутки (тексты вопросов)
var currentGenre = "all";
var savedGenre = loadList("jokeGenre")[0];
if (GENRES.indexOf(savedGenre) !== -1) {
  currentGenre = savedGenre;
}

var currentJoke = null;   // текущая шутка: { type, setup, punchline }
var previousJoke = null;  // прошлая шутка (только одна)
var isLoading = false;    // true, пока идёт запрос

// Показать маленькое уведомление на 2 секунды
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(function () {
    toast.classList.remove("show");
  }, 2000);
}

// Текст шутки для копирования и отправки
function getJokeText() {
  return currentJoke.setup + "\n" + currentJoke.punchline;
}

// Шутку узнаём по тексту вопроса
function isFavorite(joke) {
  for (var i = 0; i < favorites.length; i++) {
    if (favorites[i].setup === joke.setup) {
      return true;
    }
  }
  return false;
}
function isHidden(joke) {
  return hidden.indexOf(joke.setup) !== -1;
}

// Включить/выключить кнопки и подсветить лайк
function updateButtons() {
  var noJoke = currentJoke === null || isLoading;
  generateBtn.disabled = isLoading;
  backBtn.disabled = previousJoke === null || isLoading;
  likeBtn.disabled = noJoke;
  dislikeBtn.disabled = noJoke;
  copyBtn.disabled = noJoke;
  shareBtn.disabled = noJoke;
  favCount.textContent = favorites.length;

  // лайк подсвечен, если шутка в избранном
  if (currentJoke !== null && isFavorite(currentJoke)) {
    likeBtn.classList.add("active");
  } else {
    likeBtn.classList.remove("active");
  }
}

// Подсветить выбранный жанр
function updateChips() {
  for (var i = 0; i < chips.length; i++) {
    if (chips[i].getAttribute("data-genre") === currentGenre) {
      chips[i].classList.add("active");
    } else {
      chips[i].classList.remove("active");
    }
  }
}

// Показать шутку на странице (или очистить, если null)
function showJoke(joke) {
  if (joke === null) {
    setupText.textContent = "";
    punchlineText.textContent = "";
    categoryText.textContent = "";
  } else {
    setupText.textContent = joke.setup;
    punchlineText.textContent = joke.punchline;
    categoryText.textContent = joke.type + " joke";
  }
  updateButtons();
}

// Запрос шутки: сначала основной API, если не вышло, то запасной
async function requestJoke() {
  var url = API_BASE + "/random_joke";
  if (currentGenre !== "all") {
    url = API_BASE + "/jokes/" + currentGenre + "/random";
  }
  try {
    // отправляем GET-запрос
    var response = await fetch(url);
    if (!response.ok) {
      throw new Error("Server error: " + response.status);
    }
    // превращаем ответ в объект
    var data = await response.json();
    // для жанра API присылает список из одной шутки
    if (Array.isArray(data)) {
      data = data[0];
    }
    if (!data || !data.setup) {
      throw new Error("Empty answer");
    }
    return data;
  } catch (error) {
    console.log("Main API failed:", error);
  }

  // запасной API (у него другие названия полей)
  var category = BACKUP_CATEGORIES[currentGenre];
  if (!category) {
    throw new Error("No backup for this genre");
  }
  var response2 = await fetch(BACKUP_BASE + category + "?type=twopart&safe-mode");
  if (!response2.ok) {
    throw new Error("Backup server error: " + response2.status);
  }
  var data2 = await response2.json();
  if (data2.error) {
    throw new Error("Backup API returned an error");
  }
  return {
    type: data2.category.toLowerCase(),
    setup: data2.setup,
    punchline: data2.delivery
  };
}

// Получить новую шутку
async function getJoke() {
  // если запрос уже идёт, ничего не делаем
  if (isLoading) {
    return;
  }
  isLoading = true;
  loader.style.display = "flex";
  errorBox.hidden = true;
  updateButtons();

  try {
    var data = null;
    // пробуем до 5 раз, чтобы не показать скрытую шутку
    for (var i = 0; i < 5; i++) {
      var result = await requestJoke();
      if (!isHidden(result)) {
        data = result;
        break;
      }
    }
    if (data === null) {
      throw new Error("hidden");
    }
    // старая шутка становится "прошлой"
    if (currentJoke !== null) {
      previousJoke = currentJoke;
    }
    currentJoke = { type: data.type, setup: data.setup, punchline: data.punchline };
  } catch (error) {
    console.log(error);
    // не потеряем текущую шутку: её можно будет вернуть кнопкой "назад"
    if (currentJoke !== null) {
      previousJoke = currentJoke;
    }
    currentJoke = null;
    if (error.message === "hidden") {
      errorText.textContent = "Only hidden jokes came back. Try again or show hidden jokes.";
    } else if (error.message === "No backup for this genre") {
      errorText.textContent = "This genre is not available right now. Try another one.";
    } else {
      errorText.textContent = "Could not load a joke. Check your internet and try again.";
    }
    errorBox.hidden = false;
  }

  loader.style.display = "none";
  isLoading = false;
  showJoke(currentJoke);
}

// Вернуться к прошлой шутке (текущая и прошлая меняются местами)
function goBack() {
  if (previousJoke === null || isLoading) {
    return;
  }
  var temp = currentJoke;
  currentJoke = previousJoke;
  previousJoke = temp;
  errorBox.hidden = true;
  showJoke(currentJoke);
}

// ----- Избранное -----
function removeFavorite(setup) {
  var newList = [];
  for (var i = 0; i < favorites.length; i++) {
    if (favorites[i].setup !== setup) {
      newList.push(favorites[i]);
    }
  }
  favorites = newList;
  saveData("jokeFavorites", favorites);
  updateButtons();
  renderFavorites();
}

// Лайк: добавить в избранное (повторный клик убирает)
function toggleLike() {
  if (currentJoke === null) {
    return;
  }
  if (isFavorite(currentJoke)) {
    removeFavorite(currentJoke.setup);
    showToast("Removed from favorites");
  } else {
    favorites.push({ type: currentJoke.type, setup: currentJoke.setup, punchline: currentJoke.punchline });
    saveData("jokeFavorites", favorites);
    updateButtons();
    renderFavorites();
    showToast("Added to favorites");
  }
}

// Дизлайк: скрыть шутку навсегда и показать другую
function dislikeJoke() {
  if (currentJoke === null || isLoading) {
    return;
  }
  hidden.push(currentJoke.setup);
  saveData("jokeHidden", hidden);
  removeFavorite(currentJoke.setup); // если была в избранном, убираем
  currentJoke = null;
  showJoke(null);
  showToast("Joke hidden");
  getJoke();
}

// Одна шутка в списке избранного
function makeFavItem(joke) {
  var item = document.createElement("div");
  item.className = "fav-item";
  var p1 = document.createElement("p");
  p1.textContent = joke.setup;
  var p2 = document.createElement("p");
  p2.textContent = joke.punchline;
  var btn = document.createElement("button");
  btn.className = "btn";
  btn.type = "button";
  btn.textContent = "Remove";
  btn.addEventListener("click", function () {
    removeFavorite(joke.setup);
  });
  item.appendChild(p1);
  item.appendChild(p2);
  item.appendChild(btn);
  return item;
}

// Нарисовать список избранного
function renderFavorites() {
  favList.innerHTML = "";
  for (var i = 0; i < favorites.length; i++) {
    favList.appendChild(makeFavItem(favorites[i]));
  }
  favEmpty.hidden = favorites.length > 0;
  hiddenCount.textContent = "Hidden jokes: " + hidden.length;
  unhideBtn.disabled = hidden.length === 0;
}

function openFavorites() {
  renderFavorites();
  favPanel.hidden = false;
}
function closeFavorites() {
  favPanel.hidden = true;
}

// Вернуть скрытые шутки
function unhideAll() {
  hidden = [];
  saveData("jokeHidden", hidden);
  renderFavorites();
  showToast("Hidden jokes restored");
}

// ----- Жанры -----
function chooseGenre(genre) {
  if (isLoading) {
    return;
  }
  currentGenre = genre;
  saveData("jokeGenre", [genre]);
  updateChips();
  getJoke();
}

// Скопировать шутку
async function copyJoke() {
  if (currentJoke === null) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(getJokeText());
    showToast("Copied!");
    return true;
  } catch (error) {
    console.log(error);
    showToast("Could not copy the joke");
    return false;
  }
}

// Поделиться шуткой
async function shareJoke() {
  if (currentJoke === null) {
    return;
  }
  // если браузер умеет делиться
  if (navigator.share) {
    try {
      await navigator.share({ title: "Joke Generator", text: getJokeText() });
    } catch (error) {
      // ошибка бывает, если человек закрыл окно, это нормально
      console.log(error);
    }
  } else {
    // если не умеет, просто копируем
    var ok = await copyJoke();
    if (ok) {
      showToast("Sharing is not supported, joke copied instead");
    }
  }
}

// Кнопки
generateBtn.addEventListener("click", getJoke);
retryBtn.addEventListener("click", getJoke);
backBtn.addEventListener("click", goBack);
likeBtn.addEventListener("click", toggleLike);
dislikeBtn.addEventListener("click", dislikeJoke);
copyBtn.addEventListener("click", copyJoke);
shareBtn.addEventListener("click", shareJoke);
favoritesBtn.addEventListener("click", openFavorites);
favClose.addEventListener("click", closeFavorites);
unhideBtn.addEventListener("click", unhideAll);
for (var i = 0; i < chips.length; i++) {
  chips[i].addEventListener("click", function () {
    chooseGenre(this.getAttribute("data-genre"));
  });
}
// Esc закрывает окно избранного
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeFavorites();
  }
});

// Первая шутка при открытии сайта
updateChips();
updateButtons();
getJoke();
