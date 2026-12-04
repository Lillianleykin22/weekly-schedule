const cells = document.querySelectorAll("td");

const keywords = {
    cancel: ["בוטל", "נדחה", "cancel", "postpone", "отмен", "перенес"],
    study:  ["לימודים", "study", "studies", "учеб", "учёб"],
    work:   ["עבודה", "work", "работ"],
    leisure:["פנאי", "leisure", "free time", "свободное время", "отдых"]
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
        cell.style.backgroundColor = "red";
        cell.style.textDecoration = "line-through";
    } else if (hasWord(text, keywords.study)) {
        cell.style.backgroundColor = "lightblue";
    } else if (hasWord(text, keywords.work)) {
        cell.style.backgroundColor = "lightgreen";
    } else if (hasWord(text, keywords.leisure)) {
        cell.style.backgroundColor = "lightcoral";
    }
}

const editableCells = [];
cells.forEach(function (cell) {
    if (cell.cellIndex !== 0) {
        cell.contentEditable = "true";
        editableCells.push(cell);

        cell.addEventListener("blur", function () {
            colorCell(cell);
            saveSchedule();
        });
    }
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
}

function loadSchedule() {
    const saved = localStorage.getItem("schedule");
    const savedWeek = localStorage.getItem("weekId");

    if (saved === null || savedWeek !== getWeekId()) {
        saveSchedule();
        return;
    }

    const data = JSON.parse(saved);
    editableCells.forEach(function (cell, i) {
        cell.textContent = data[i] || "";
        colorCell(cell);
    });
}

document.getElementById("clearBtn").addEventListener("click", function () {
    editableCells.forEach(function (cell) {
        cell.textContent = "";
        colorCell(cell);
    });
    saveSchedule();
});

// ---------- שפות ----------
const translations = {
    he: {
        title: "הלו\"ז השבועי שלי", clear: "נקה הכל",
        sun: "יום ראשון", mon: "יום שני", tue: "יום שלישי",
        wed: "יום רביעי", thu: "יום חמישי", fri: "יום שישי", sat: "יום שבת"
    },
    en: {
        title: "My Weekly Schedule", clear: "Clear all",
        sun: "Sunday", mon: "Monday", tue: "Tuesday",
        wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday"
    },
    ru: {
        title: "Моё еженедельное расписание", clear: "Очистить всё",
        sun: "Воскресенье", mon: "Понедельник", tue: "Вторник",
        wed: "Среда", thu: "Четверг", fri: "Пятница", sat: "Суббота"
    }
};

function setLanguage(language) {
    // 1. שומרים את הבחירה
    localStorage.setItem("language", language);

    // 2. משנים שפה וכיוון של הדף
    document.documentElement.lang = language;
    document.documentElement.dir = (language === "he") ? "rtl" : "ltr";

    // 3. מחליפים את כל הטקסטים שמסומנים ב-data-i18n
    const elements = document.querySelectorAll("[data-i18n]");
    elements.forEach(function (element) {
        const key = element.dataset.i18n;
        element.textContent = translations[language][key];
    });

    // 4. מעדכנים גם את התפריט עצמו
    document.getElementById("langSelect").value = language;
}

// כשהמשתמש בוחר שפה בתפריט
document.getElementById("langSelect").addEventListener("change", function (event) {
    setLanguage(event.target.value);
});

// ---------- הפעלה כשהדף נטען ----------
loadSchedule();
setLanguage(localStorage.getItem("language") || "he");