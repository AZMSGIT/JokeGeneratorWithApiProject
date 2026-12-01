// Адрес API, откуда берём шутки
var API_URL = "https://official-joke-api.appspot.com/random_joke";
// Запасной API, если первый не отвечает
var BACKUP_API_URL = "https://v2.jokeapi.dev/joke/Any?type=twopart&safe-mode";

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
var toast = document.getElementById("toast");

var currentJoke = null;   // текущая шутка: { type, setup, punchline, vote }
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

// Включить/выключить кнопки и подсветить лайк/дизлайк
function updateButtons() {
  var noJoke = currentJoke === null || isLoading;
  generateBtn.disabled = isLoading;
  backBtn.disabled = previousJoke === null || isLoading;
  likeBtn.disabled = noJoke;
  dislikeBtn.disabled = noJoke;
  copyBtn.disabled = noJoke;
  shareBtn.disabled = noJoke;

  likeBtn.classList.remove("active");
  dislikeBtn.classList.remove("active");
  if (currentJoke !== null) {
    if (currentJoke.vote === "like") {
      likeBtn.classList.add("active");
    }
    if (currentJoke.vote === "dislike") {
      dislikeBtn.classList.add("active");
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
  try {
    // отправляем GET-запрос
    var response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Server error: " + response.status);
    }
    // превращаем ответ в объект
    return await response.json();
  } catch (error) {
    console.log("Main API failed:", error);
  }

  // запасной API (у него другие названия полей)
  var response2 = await fetch(BACKUP_API_URL);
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
    var data = await requestJoke();
    // старая шутка становится "прошлой"
    if (currentJoke !== null) {
      previousJoke = currentJoke;
    }
    currentJoke = { type: data.type, setup: data.setup, punchline: data.punchline, vote: "" };
  } catch (error) {
    console.log(error);
    // не потеряем текущую шутку: её можно будет вернуть кнопкой "назад"
    if (currentJoke !== null) {
      previousJoke = currentJoke;
    }
    currentJoke = null;
    errorText.textContent = "Could not load a joke. Check your internet and try again.";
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

// Лайк или дизлайк (повторное нажатие снимает оценку)
function vote(type) {
  if (currentJoke === null) {
    return;
  }
  if (currentJoke.vote === type) {
    currentJoke.vote = "";
  } else {
    currentJoke.vote = type;
  }
  updateButtons();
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
likeBtn.addEventListener("click", function () { vote("like"); });
dislikeBtn.addEventListener("click", function () { vote("dislike"); });
copyBtn.addEventListener("click", copyJoke);
shareBtn.addEventListener("click", shareJoke);

// Первая шутка при открытии сайта
updateButtons();
getJoke();
