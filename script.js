const STORAGE_KEY = "taskflow_tasks_v1";
const PROFILE_KEY = "taskflow_profile_v1";
const THEME_KEY = "taskflow_theme_v1";
const $ = id => document.getElementById(id);
let tasks = JSON.parse(
 localStorage.getItem(STORAGE_KEY) || "[]"
);
let profile = JSON.parse(
localStorage.getItem(PROFILE_KEY) ||
    '{"name":"Prince Kumar","email":""}'
);
let calendarDate = new Date();
const todayISO = () => {
const d = new Date();
return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const dateLabel = v => {
    return v
        ? new Date(v + "T00:00:00").toLocaleDateString(
            undefined,
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        )
        : "No date";
};
const overdue = t => {
    return t.status !== "done" &&
        t.dueDate &&
        t.dueDate < todayISO();
};
const safe = s => {
    return String(s || "").replace(
        /[&<>"']/g,
        c => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c])
    );
};
const descriptionText = s => safe(s).replace(/\r\n|\r|\n/g, "<br>");
const statusName = s => {
    return {
        todo: "To Do",
        doing: "In Progress",
        done: "Completed"
    }[s] || "To Do";
};
const save = () => {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
    );
    renderAll();
};
function toast(msg) {
    $("toast").textContent = msg;
    $("toast").classList.add("show");
    setTimeout(() => {
        $("toast").classList.remove("show");
    }, 2200);
}
function navigate(page) {
    document.querySelectorAll(".page").forEach(p => {
        p.classList.toggle(
            "active",
            p.id === "page-" + page
        );
    });
    document.querySelectorAll(".nav-link").forEach(a => {
        a.classList.toggle(
            "active",
            a.dataset.page === page
        );
    });
    $("sidebar").classList.remove("open");
    if (page === "calendar") renderCalendar();
    if (page === "tasks") renderTasks();
    if (page === "kanban") renderKanbanFull();
}
document.querySelectorAll("[data-page]").forEach(a => {
    a.addEventListener("click", e => {
        e.preventDefault();
        navigate(a.dataset.page);
    });
});
document.querySelectorAll("[data-go]").forEach(a => {
    a.addEventListener("click", () => {
        navigate(a.dataset.go);
    });
});

$("mobileMenu").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
});

$("topAvatar").addEventListener("click", () => {
    const settingsOpen = $("page-settings").classList.contains("active");
    navigate(settingsOpen ? "dashboard" : "settings");
});

$("topName").addEventListener("click", () => {
    navigate("settings");
});
$("sideProfile").addEventListener("click", () => {
    navigate("settings");
});
$("sideProfile").addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        navigate("settings");
    }
});
$("sidebarToggle").addEventListener("click", () => {
    if (window.matchMedia("(max-width: 850px)").matches) {
        $("sidebar").classList.remove("open");
        return;
    }
    const shell = document.querySelector(".app-shell");
    const collapsed = shell.classList.toggle("sidebar-collapsed");
    const button = $("sidebarToggle");
    button.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
    button.setAttribute("title", collapsed ? "Expand sidebar" : "Collapse sidebar");
});
$("todayLabel").textContent = new Date().toLocaleDateString(
    undefined,
    {
        weekday: "short",
        day: "numeric",
        month: "short"
    }
);
function openModal(task = null, status = "todo") {
    $("taskForm").reset();
    $("taskId").value = task?.id || "";
    $("modalTitle").textContent = task
        ? "Edit task"
        : "Create a task";
    $("taskName").value = task?.name || "";
    $("taskDescription").value =
    task?.description || "";
    $("taskDue").value =
    task?.dueDate || todayISO();
    $("taskPriority").value =
    task?.priority || "Medium";
    $("taskStatus").value =
        task?.status || status;
    $("taskModal").classList.add("open");
    $("taskModal").setAttribute(
        "aria-hidden",
        "false"
    );
    $("taskName").focus();
}
function closeModal() {
    $("taskModal").classList.remove("open");
    $("taskModal").setAttribute(
        "aria-hidden",
        "true"
    );
}
["closeModal", "cancelModal"].forEach(id => {
    $(id).addEventListener("click", closeModal);
});
$("taskModal").addEventListener("click", e => {

    if (e.target === $("taskModal")) {
        closeModal();
    }
});
["addTaskBtn", "kanbanAdd", "calendarAdd"].forEach(id => {
    $(id).addEventListener("click", () => {
        openModal();
    });
});
$("taskForm").addEventListener("submit", e => {
e.preventDefault();
    const id = $("taskId").value ||
        (
            crypto.randomUUID
                ? crypto.randomUUID()
                : String(Date.now())
        );
    const old = tasks.find(t => t.id === id);
    const t = {
        id,
         name: $("taskName").value.trim(),
        description:
        $("taskDescription").value.trim(),
        dueDate:
        $("taskDue").value,
        priority: $("taskPriority").value,
        status: $("taskStatus").value,
         createdAt:
        old?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    if (old) {
        tasks = tasks.map(x => {
            return x.id === id ? t : x;
        });
    }
    else {
    tasks.unshift(t);
    }
    closeModal();
    save();
    toast(
        old
            ? "Task updated"
            : "Task added successfully"
    );
});
$("quickTaskForm").addEventListener("submit", e => {
    e.preventDefault();
    const t = {
         id: crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now()),

        name: $("quickTaskName").value.trim(),
        description:
        $("quickTaskDescription").value.trim(),
        dueDate: $("quickTaskDue").value,
        priority: $("quickTaskPriority").value,
        status: "todo",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    if (!t.name) return;
    tasks.unshift(t);
    $("quickTaskForm").reset();
    $("quickTaskDescription").value = "";
    $("quickTaskDue").value = todayISO();
    save();

    toast("New task added");
});
document.querySelectorAll("[data-quick-status]").forEach(b => {

    b.addEventListener("click", () => {
    openModal(null, b.dataset.quickStatus);
    });

});
function editTask(id) {

    const t = tasks.find(x => x.id === id);
    if (t) {
        openModal(t);
    }
}
function deleteTask(id) {

    if (!confirm("Delete this task?")) {
        return;
    }
    tasks = tasks.filter(t => t.id !== id);
    save();
    toast("Task deleted");
}
function setStatus(id, status) {

    tasks = tasks.map(t => {
        return t.id === id
            ? {
                ...t,
                status,
                updatedAt: new Date().toISOString()
            }
            : t;
        });
    save();
    toast("Task status updated");
}
function actions(t) {

    return `
        <button
            class="action-btn"
            title="Edit"
            onclick="editTask('${t.id}')">
            ✎
        </button>

        <button
            class="action-btn delete"
            title="Delete"
            aria-label="Delete task"
            onclick="deleteTask('${t.id}')">
            🗑
        </button>
    `;
}
function renderDashboard() {
    const total = tasks.length;
    const done = tasks.filter(
    t => t.status === "done"
    ).length;
    const pending = total - done;
    const late = tasks.filter(overdue).length;
    const rate = total
        ? Math.round(done / total * 100)
        : 0;
    $("totalStat").textContent = total;
    $("completedStat").textContent = done;
    $("pendingStat").textContent = pending;
    $("overdueStat").textContent = late;
    $("totalStatMirror").textContent = total;
    $("completionPercent").textContent = rate + "%";
    $("donut").style.background =
    `conic-gradient(#10a975 ${rate}%, #e5e4f5 ${rate}% 100%)`;
    $("legendCompleted").textContent = done;
    $("completionMessage").textContent = total
    ? `${done} of ${total} tasks completed.`
    : "Your progress will appear here.";
    $("navTaskCount").textContent = total;
    const recent = [...tasks]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5);

    if ($("recentViewMore") && $("recentViewMoreCount")) {
        const remaining = total - recent.length;
        $("recentViewMore").hidden = remaining <= 0;
        $("recentViewMoreCount").textContent = remaining;
    }
    $("recentTasks").innerHTML = recent.length
    ? recent.map(t => `
        <div class="recent-item">
        <input
                    class="recent-check"
                    type="checkbox"
                    ${t.status === "done" ? "checked" : ""}
                    onchange="setStatus('${t.id}',this.checked?'done':'todo')">
                <div>
                    <div
                        class="task-title"
                        style="${t.status === "done" ? "text-decoration:line-through;color:var(--muted)" : ""}">
                        ${safe(t.name)}
                    </div>
                    <div class="task-sub">
                        ${descriptionText(t.description)}
                    </div>
                    </div>
                <span class="priority ${t.priority}">
                    ${t.status === "done" ? "Completed" : t.priority}
                </span>
                <span class="task-date">
                ▦ ${dateLabel(t.dueDate)}
                </span>

                ${actions(t)}
                </div>
             `).join("")

        : `<div class="empty-state">
            No tasks yet. Add your first task!
           </div>`;
        }
function renderTasks() {
    const q = $("searchInput").value.toLowerCase();
    const st = $("statusFilter").value;
    const pr = $("priorityFilter").value;
    const sort = $("sortFilter").value;
    let list = tasks.filter(t => {
        return (t.name + " " + t.description)
            .toLowerCase()
            .includes(q);
        });
    if (st === "pending") {
        list = list.filter(t => t.status !== "done");
    }
    if (st === "completed") {
        list = list.filter(t => t.status === "done");
    }
    if (st === "overdue") {
        list = list.filter(overdue);
    }
    if (pr !== "all") {
        list = list.filter(t => t.priority === pr);
    }
    list.sort((a, b) => {

        if (sort === "oldest") {
            return a.createdAt.localeCompare(b.createdAt);
        }
        if (sort === "due") {
            return (a.dueDate || "9999")
                .localeCompare(b.dueDate || "9999");
        }
        return b.createdAt.localeCompare(a.createdAt);
    });
    $("allTasks").innerHTML = list.length

        ? list.map(t => `
            <div class="task-row">
            <div class="task-title">
                    <input
                        class="check-task"
                        type="checkbox"
                        ${t.status === "done" ? "checked" : ""}
                        onchange="setStatus('${t.id}',this.checked?'done':'todo')">

                    ${safe(t.name)}
                </div>
                <span class="task-date">

                    ${dateLabel(t.dueDate)}
                    ${overdue(t)
                    ? '<b style="color:#e33">Overdue</b>'
                    : ""
                    }
                </span>
                <span>
                <i class="priority ${t.priority}">
                 ${t.priority}
                </i>
                </span>
                <span>
                <i class="status ${t.status}">
                ${statusName(t.status)}
                </i>
                </span>
                <div class="actions">
                ${actions(t)}
                </div>
            </div>
        `).join("")

        : `<div class="empty-state">
            No tasks match your filters.
           </div>`;
}
["searchInput", "statusFilter", "priorityFilter", "sortFilter"]
    .forEach(id => {

        $(id).addEventListener(
            id === "searchInput" ? "input" : "change",
            renderTasks
        );
    });
$("globalSearch").addEventListener("input", e => {

    $("searchInput").value = e.target.value;
     navigate("tasks");
    renderTasks();
});
function kanbanMarkup(items, preview = false) {
    const visibleItems = preview ? items.slice(0, 2) : items;
    return visibleItems.length
     ? visibleItems.map(t => `
         <article class="kanban-card">
         <h4>
        ${safe(t.name)}
        </h4>
        <p>
        ${descriptionText(t.description || "No description")}
        </p>
        <div class="kanban-meta">
        <span class="priority ${t.priority}">
        ${t.priority}
         </span>
           <small>
           ${dateLabel(t.dueDate)}
                </small>
                </div>
                <div class="kanban-controls">
                <select
                aria-label="Change status"
                onchange="setStatus('${t.id}',this.value)">
                <option value="todo"
                ${t.status === "todo" ? "selected" : ""}>
                    To Do
                    </option>
                    <option value="doing"
                        ${t.status === "doing" ? "selected" : ""}>
                        In Progress
                        </option>
                        <option value="done"
                            ${t.status === "done" ? "selected" : ""}>
                            Completed
                        </option>
                    </select>
                    <button
                        class="action-btn"
                        onclick="editTask('${t.id}')">
                        ✎
                    </button>
                    <button
                        class="action-btn delete"
                        title="Delete"
                        aria-label="Delete task"
                        onclick="deleteTask('${t.id}')">
                        🗑
                    </button>
                </div>
            </article>

            `).join("") + (preview && items.length > 2 ? `
                <button class="kanban-view-more" onclick="navigate('kanban')">
                    View More (${items.length - 2})
                </button>
            ` : "")
        : `<div class="empty-state">No tasks</div>`;
}
function renderKanbanFull() {
    [
        ["todo", "todoCardsFull", "todoCountFull"],
        ["doing", "doingCardsFull", "doingCountFull"],
        ["done", "doneCardsFull", "doneCountFull"]

    ].forEach(([s, c, n]) => {
        $(c).innerHTML = kanbanMarkup(
            tasks.filter(t => t.status === s)
        );
        $(n).textContent = tasks.filter(
            t => t.status === s
        ).length;
    });
}
function renderKanban() {
    [
        ["todo", "todoCards", "todoCount"],
        ["doing", "doingCards", "doingCount"],
        ["done", "doneCards", "doneCount"]
    ].forEach(([s, c, n]) => {
     $(c).innerHTML = kanbanMarkup(
            tasks.filter(t => t.status === s),
            true
        );

        $(n).textContent = tasks.filter(
            t => t.status === s
        ).length;
    });
}
function drawCalendar(gridId, titleId, full = false) {
    const y = calendarDate.getFullYear();
    const m = calendarDate.getMonth();
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);
    $(titleId).textContent =
        calendarDate.toLocaleDateString(
            undefined,
            {
                month: "long",
                year: "numeric"
            }
        );
    const names = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];
    let html = names.map(n => `
        <div class="calendar-day-name">
            ${n}
        </div>
    `).join("");

    const start = first.getDay();
    const prev = new Date(y, m, 0).getDate();
    for (let i = 0; i < 42; i++) {

        let d, dt, muted = false;
        if (i < start) {
            d = prev - start + i + 1;
            dt = new Date(y, m - 1, d);
            muted = true;
        }
        else if (i >= start + last.getDate()) {
            d = i - start - last.getDate() + 1;
            dt = new Date(y, m + 1, d);
            muted = true;
        }
        else {
            d = i - start + 1;
             dt = new Date(y, m, d);
            }
        const iso =
            `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
            const ev = tasks.filter(t => t.dueDate === iso);
        html += `
            <div class="calendar-cell
                ${muted ? "muted-day" : ""}
                ${iso === todayISO() ? "today" : ""}
                ${ev.length ? "has-event" : ""}">
                <span>${d}</span>
                ${full
                    ? ev.slice(0, 2).map(t => `
                        <span class="calendar-event">
                            ${safe(t.name)}
                        </span>
                    `).join("")
                    : ""
                }
                </div> 
                `;
            }
    $(gridId).innerHTML = html;
}
function renderCalendar() {
     drawCalendar(
        "calendarGrid",
        "monthTitle",
        false
    );
    drawCalendar(
        "calendarGridFull",
        "monthTitleFull",
        true
    );
    const upcoming = tasks
        .filter(t => t.dueDate)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
      // Display Upcoming Tasks
    $("calendarAgenda").innerHTML = upcoming.length
        ? upcoming.map(t => `
            <div class="agenda-item">
             <span>
             ${safe(t.name)}
             <i class="status ${t.status}">
                ${statusName(t.status)}
                    </i>
                    </span>
                    <small>
                    ${dateLabel(t.dueDate)}
                </small>
                </div>
        `).join("")

        : `<div class="empty-state">
            No scheduled tasks.
           </div>`;
        }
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
$("todayMonthFull").addEventListener("click", () => 
{
    calendarDate = new Date();
    renderCalendar();
});
function applyProfile() {
const name = profile.name || "Your name";
const initial =
        name.trim().charAt(0).toUpperCase() || "U";
    $("sideName").textContent = name;
    $("topName").textContent = name;
    $("welcomeName").textContent = name;
    $("sideAvatar").textContent = initial;
    $("topAvatar").textContent = initial;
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