
function changeMonth(delta) {
calendarDate.setMonth(
calendarDate.getMonth() + delta
);
renderCalendar();
}
$("prevMonth").addEventListener("click", () => {
changeMonth(-1);
});
$("nextMonth").addEventListener("click", () => {
changeMonth(1);
});
$("todayMonth").addEventListener("click", () => {
calendarDate = new Date();
renderCalendar();
});
$("prevMonthFull").addEventListener("click", () => {
changeMonth(-1);
});

$("nextMonthFull").addEventListener("click", () => {
changeMonth(1);
});

$("todayMonthFull").addEventListener("click", () => {

calendarDate = new Date();
renderCalendar();

});

//  PROFILE SETTINGS

// Apply User Profile
function applyProfile() {

const name = profile.name || "Your name";

const initial =
        name.trim().charAt(0).toUpperCase() || "U";


    // Update Profile Name
    $("sideName").textContent = name;

    $("topName").textContent = name;
    $("welcomeName").textContent = name;

    // Update Profile Avatar
    $("sideAvatar").textContent = initial;
    $("topAvatar").textContent = initial;

    // Fill Profile Form
    $("profileName").value = profile.name || "";
    $("profileEmail").value = profile.email || "";
}
$("profileForm").addEventListener("submit", e => {
 e.preventDefault();
     profile = {

        name: $("profileName").value.trim(),

        email: $("profileEmail").value.trim()

    };
    localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify(profile)
    );
    applyProfile();
    toast("Profile saved");
});
function setTheme(t) {

    document.body.classList.toggle(
        "dark",
        t === "dark"
    );
    localStorage.setItem(THEME_KEY, t);
    document.querySelectorAll(".theme-choice").forEach(b => {

        b.classList.toggle(
            "selected",
            b.dataset.theme === t
        );
    });
}
document.querySelectorAll(".theme-choice").forEach(b => {

    b.addEventListener("click", () => {
        setTheme(b.dataset.theme);
    });

});
$("themeQuick").addEventListener("click", () => {

    setTheme(
        document.body.classList.contains("dark")
            ? "light"
            : "dark"
    );
});
$("clearTasks").addEventListener("click", () => {

    if (confirm("Delete all tasks? This cannot be undone.")) {
        tasks = [];
        save();
        toast("All tasks deleted");
    }
});
function renderAll() {
    renderDashboard();
    renderTasks();
    renderKanban();
    renderKanbanFull();
    renderCalendar();
}
$("quickTaskDue").value = todayISO();
applyProfile();
setTheme(
    localStorage.getItem(THEME_KEY) || "light"
);
renderAll();