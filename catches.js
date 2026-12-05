/* CATCH JOURNAL ELEMENTS */
const catchForm = document.getElementById("catchform");
const journalEntries = document.getElementById("journal-entries");
const catchStatus = document.getElementById("catch-status");
const dateInput = document.getElementById("catchdate");
const storageKey = "hookedinCatchReports";
/* SET CURRENT DATE */
const today = new Date();
const localDate = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");
dateInput.max = localDate;
dateInput.value = localDate;
/* LOAD SAVED REPORTS */
let catches = [];
try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) {
        catches = saved;
    }
} catch (error) {
    catchStatus.textContent = "Unable to load saved catch reports.";
}
/* SAVE REPORTS */
function saveCatches(reports) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(reports));
        return true;
    } catch (error) {
        catchStatus.textContent = "Unable to save reports. Check your browser storage settings.";
        return false;
    }
}
/* CREATE HTML ELEMENTS SAFELY */
function createElement(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
}
/* CREATE CATCH DETAILS */
function createDetail(label, value) {
    const paragraph = document.createElement("p");
    const heading = document.createElement("strong");
    heading.textContent = label + ": ";
    paragraph.appendChild(heading);
    paragraph.appendChild(document.createTextNode(value || "Not provided"));
    return paragraph;
}
/* DISPLAY JOURNAL ENTRIES */
function displayCatches() {
    journalEntries.replaceChildren();
    if (catches.length === 0) {
        const empty = createElement(
            "p", "",
            "No catch reports yet. Submit your first catch to start your fishing journal!"
        );
        empty.id = "empty-journal";
        journalEntries.appendChild(empty);
        return;
    }
    catches.forEach(report => {
        const article = createElement("article", "journal-entry");
        const date = new Date(report.catchdate + "T12:00:00");
        /* DATE BLOCK */
        const dateBlock = createElement("div", "journal-date");
        dateBlock.appendChild(createElement("span", "",
            date.toLocaleDateString("en-US", { month: "short" }).toUpperCase()));
        dateBlock.appendChild(createElement("strong", "",
            String(date.getDate()).padStart(2, "0")));
        dateBlock.appendChild(createElement("span", "",
            date.getFullYear()));
        /* JOURNAL CONTENT */
        const content = createElement("div", "journal-content");
        content.appendChild(createElement("h3", "", report.species));
        content.appendChild(createElement("p", "journal-author",
            report.angler + " | " + report.location));
        /* CATCH INFORMATION */
        const details = createElement("div", "journal-details");
        details.appendChild(createDetail("Weight",
            report.weight ? report.weight + " lbs" : ""));
        details.appendChild(createDetail("Length",
            report.length ? report.length + " inches" : ""));
        details.appendChild(createDetail("Bait", report.bait));
        details.appendChild(createDetail("Method", report.method));
        content.appendChild(details);
        if (report.watertype) {
            content.appendChild(createDetail("Water Type", report.watertype));
        }
        if (report.description) {
            content.appendChild(createElement("p", "", report.description));
        }
        /* DELETE REPORT BUTTON */
        const deleteButton = createElement("button", "delete-catch",
            "Delete Report");
        deleteButton.type = "button";
        deleteButton.addEventListener("click", () => {
            deleteCatch(report.id);
        });
        content.appendChild(deleteButton);
        article.appendChild(dateBlock);
        article.appendChild(content);
        journalEntries.appendChild(article);
    });
}
/* SUBMIT NEW CATCH */
catchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const formData = new FormData(catchForm);
    const report = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        angler: formData.get("angler").trim(),
        species: formData.get("species"),
        location: formData.get("location").trim(),
        weight: formData.get("weight"),
        length: formData.get("length"),
        catchdate: formData.get("catchdate"),
        bait: formData.get("bait").trim(),
        method: formData.get("method"),
        watertype: formData.get("watertype"),
        description: formData.get("description").trim()
    };
    if (!report.angler || !report.location || !report.species ||
        !report.catchdate) {
        catchStatus.textContent = "Please complete all required fields.";
        return;
    }
    if (report.catchdate > localDate) {
        catchStatus.textContent = "The catch date cannot be in the future.";
        return;
    }
    const updatedCatches = [report, ...catches];
    if (!saveCatches(updatedCatches)) return;
    catches = updatedCatches;
    displayCatches();
    catchForm.reset();
    dateInput.value = localDate;
    catchStatus.textContent = "Your catch report has been successfully saved!";
    document.getElementById("catchjournal").scrollIntoView({
        behavior: "smooth"
    });
});
/* DELETE SAVED CATCH */
function deleteCatch(id) {
    if (!confirm("Are you sure you want to delete this catch report?")) {
        return;
    }
    const updatedCatches = catches.filter(report => report.id !== id);
    if (!saveCatches(updatedCatches)) return;
    catches = updatedCatches;
    displayCatches();
    catchStatus.textContent = "Catch report deleted.";
}
/* RESET FORM */
catchForm.addEventListener("reset", function() {
    catchStatus.textContent = "";
    setTimeout(() => {
        dateInput.value = localDate;
    }, 0);
});
/* DISPLAY SAVED REPORTS WHEN PAGE LOADS */
displayCatches();