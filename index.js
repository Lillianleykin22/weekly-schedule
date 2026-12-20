const cells = document.querySelectorAll("td");

const keywords = {
    cancel: ["בוטל", "נדחה", "cancel", "postpone", "отмен", "перенес"],
    study: ["לימודים", "study", "studies", "учеб", "учёб"],
    work: ["עבודה", "work", "работ"],
    leisure: ["פנאי", "leisure", "free time", "свободное время", "отдых"]
};

function hasWord(text, words) {
    return words.some(function (word) {
        return text.includes(word);
    });
}

function colorCell(cell) {
    const text = cell.textContent.toLowerCase();
    cell.style.backgroundColor = "";
    cell.style.textDecoration = "";

    if (hasWord(text, keywords.cancel)) {
        cell.style.backgroundColor = "#ffc9c9";
        cell.style.textDecoration = "line-through";
    } else if (hasWord(text, keywords.study)) {
        cell.style.backgroundColor = "#cfe8ff";
    } else if (hasWord(text, keywords.work)) {
        cell.style.backgroundColor = "#c1f0e5";
    } else if (hasWord(text, keywords.leisure)) {
        cell.style.backgroundColor = "#fff1d6";
    }
    if (cell.dataset.color) {
        cell.style.backgroundColor = cell.dataset.color;
    }
}

let selectedCell = null;
const editableCells = [];
cells.forEach(function (cell) {
    if (cell.cellIndex !== 0) {
        cell.contentEditable = "true";
        editableCells.push(cell);

        cell.addEventListener("focus", function () {
            selectedCell = cell;
        });
        cell.addEventListener("blur", function () {
            colorCell(cell);
            saveSchedule();
        });
    }
});

const spanBtn = document.getElementById("spanBtn");
spanBtn.addEventListener("click", function () {
    document.getElementById("palette").classList.toggle("open");
});

document.querySelectorAll(".swatch").forEach(function (swatch) {
    swatch.addEventListener("click", function () {
        if (selectedCell) {
            selectedCell.dataset.color = swatch.dataset.color;
            colorCell(selectedCell);
            saveSchedule();
        }
    });
});

function getWeekId() {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return d.toDateString();
}

function saveSchedule() {
    const data = editableCells.map(function (cell) {
        return cell.textContent;
    });
    localStorage.setItem("schedule", JSON.stringify(data));
    localStorage.setItem("weekId", getWeekId());

    const colors = editableCells.map(function (cell) {
        return cell.dataset.color || "";
    });
    localStorage.setItem("scheduleColors", JSON.stringify(colors));
}

function loadSchedule() {
    const saved = localStorage.getItem("schedule");
    const savedWeek = localStorage.getItem("weekId");

    if (saved === null || savedWeek !== getWeekId()) {
        saveSchedule();
        return;
    }

    const data = JSON.parse(saved);
    const colors = JSON.parse(localStorage.getItem("scheduleColors") || "[]");
    editableCells.forEach(function (cell, i) {
        cell.textContent = data[i] || "";
        cell.dataset.color = colors[i] || "";
        colorCell(cell);
    });
}

document.getElementById("clearBtn").addEventListener("click", function () {
    editableCells.forEach(function (cell) {
        cell.textContent = "";
        cell.dataset.color = "";
        colorCell(cell);
    });
    saveSchedule();
});

// ---------- שפות ----------

const translations = {
    he: {
        title: "הלו\"ז השבועי שלי", clear: "נקה הכל",
        sun: "יום ראשון", mon: "יום שני", tue: "יום שלישי",
        wed: "יום רביעי", thu: "יום חמישי", fri: "יום שישי", sat: "יום שבת",
        study: "לימודים", work: "עבודה", leisure: "פנאי", cancel: "בוטל", showReport: "הצג דיווח", empty: "ריקים", reminder: "בעוד", minutes: "דקות", chooseColor: "בחר צבע"
    },
    en: {
        title: "My Weekly Schedule", clear: "Clear all",
        sun: "Sunday", mon: "Monday", tue: "Tuesday",
        wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday",
        study: "Study", work: "Work", leisure: "Leisure", cancel: "Cancelled", showReport: "show report", empty: "empty", reminder: "In", minutes: "Minutes", chooseColor: "choose color"
    },
    ru: {
        title: "Моё еженедельное расписание",
        clear: "Очистить всё",
        sun: "Воскресенье",
        mon: "Понедельник",
        tue: "Вторник",
        wed: "Среда",
        thu: "Четверг",
        fri: "Пятница",
        sat: "Суббота",
        study: "Учёба",
        work: "Работа",
        leisure: "Отдых",
        cancel: "Отменено",
        showReport: "Показать отчёт",
        empty: "Пусто",
        reminder: "Через",
        minutes: " минут",
        chooseColor: "Выбрать цвет"
    }
};

function translateCells(language) {
    const categories = ["study", "work", "leisure", "cancel"];

    editableCells.forEach(function (cell) {
        const text = cell.textContent.trim().toLowerCase();

        categories.forEach(function (category) {
            Object.keys(translations).forEach(function (lang) {
                if (translations[lang][category].toLowerCase() === text) {
                    cell.textContent = translations[language][category];
                    colorCell(cell);
                }
            });
        });
    });

    saveSchedule();
}

function setLanguage(language) {
    localStorage.setItem("language", language);

    document.documentElement.lang = language;
    document.documentElement.dir = (language === "he") ? "rtl" : "ltr";

    const elements = document.querySelectorAll("[data-i18n]");
    elements.forEach(function (element) {
        const key = element.dataset.i18n;
        element.textContent = translations[language][key];
    });

    translateCells(language);

    document.getElementById("langSelect").value = language;
    if (document.getElementById("showReport").textContent !== "") {
        showReport();
    }
}

document.getElementById("langSelect").addEventListener("change", function (event) {
    setLanguage(event.target.value);
});

function showReport() {
    const language = localStorage.getItem("language") || "he";
    const count = {study: 0, work: 0, leisure: 0, cancel: 0, empty: 0};
    editableCells.forEach(function (cell) {
        const text = cell.textContent.trim().toLowerCase();
        if (text === "") {
            count.empty++;
        } else if (hasWord(text, keywords.cancel)) {
            count.cancel++;
        } else if (hasWord(text, keywords.study)) {
            count.study++;
        } else if (hasWord(text, keywords.work)) {
            count.work++;
        } else if (hasWord(text, keywords.leisure)) {
            count.leisure++;
        }
    });
    document.getElementById("showReport").textContent =
        translations[language].study + ": " + count.study + " | " +
        translations[language].work + ": " + count.work + " | " +
        translations[language].leisure + ": " + count.leisure + " | " +
        translations[language].cancel + ": " + count.cancel + " | " +
        translations[language].empty + ": " + count.empty;
}

document.getElementById("reportBtn").addEventListener("click", showReport);

// ---------- הפעלה כשהדף נטען ----------
loadSchedule();
setLanguage(localStorage.getItem("language") || "he");


let lastAlerted = {
    30: -1, 10: -1
};
const reminderOffsets = [30, 10];
setInterval(function () {
    const now = new Date();
    const minutes = now.getMinutes();
    const day = now.getDay();
    const hour = now.getHours();
    const nextHour = hour + 1;
    const index = (nextHour - 8) * 7 + day;
    if (nextHour < 8 || nextHour > 22) {
        return;
    }
    const text = editableCells[index].textContent.trim();
    reminderOffsets.forEach(function (offset) {
        if (minutes < 60 - offset) {
            return;
        }
        if (text === "") {
            return;
        }
        if (lastAlerted[offset] === nextHour) {
            return;
        } else {
            lastAlerted[offset] = nextHour;
        }
        const language = localStorage.getItem("language") || "he";

        alert(translations[language].reminder + " " + offset + " " + translations[language].minutes + ": " + text);
    });
}, 60000);