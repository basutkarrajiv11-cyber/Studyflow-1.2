
// Display today's date

const today = new Date();

document.getElementById("today").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Load saved assignments

let assignments = JSON.parse(
    localStorage.getItem("studyflowAssignments") || "[]"
);

// Add assignment

function addAssignment() {

    const name = document.getElementById("assignmentName").value.trim();

    const subject = document.getElementById("subjectName").value.trim();

    const deadline = document.getElementById("deadline").value;

    if (!name || !subject || !deadline) {
        alert("Please fill all the fields!");
        return;
    }

    assignments.push({
        id: Date.now(),
        name: name,
        subject: subject,
        deadline: deadline,
        completed: false
    });

    saveAssignments();

    document.getElementById("assignmentName").value = "";
    document.getElementById("subjectName").value = "";
    document.getElementById("deadline").value = "";
}

// Save assignments

function saveAssignments() {

    localStorage.setItem(
        "studyflowAssignments",
        JSON.stringify(assignments)
    );

    displayAssignments();
    updateStatistics();
    displayAssignments();
    updateStatistics();
    displayAnalytics();
}

// Display assignments

function displayAssignments() {

    const list = document.getElementById("assignmentList");

    list.innerHTML = "";

    assignments.forEach((task) => {

        const item = document.createElement("div");

        item.className = "assignment-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const details = document.createElement("div");
        details.className = "assignment-details";

        const title = document.createElement("h3");
        title.textContent = task.name;

        const subject = document.createElement("p");
        subject.textContent = "Subject: " + task.subject;

        const date = document.createElement("p");
        date.textContent = "Deadline: " + task.deadline;

        details.append(title, subject, date);

        const actions = document.createElement("div");
        actions.className = "assignment-actions";

        const complete = document.createElement("button");
        complete.className = "complete-btn";
        complete.textContent = task.completed ? "Undo" : "Complete";
        complete.addEventListener("click", () => {
            toggleAssignment(task.id);
        });

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            deleteAssignment(task.id);
        });

        actions.append(complete, remove);
        item.append(details, actions);

        list.appendChild(item);
    });
}

// Complete or undo assignment

function toggleAssignment(id) {

    assignments = assignments.map(task => {

        if (task.id === id) {

            const completed = !task.completed;

            return {
                ...task,
                completed: completed,
                completedAt: completed
                    ? new Date().toISOString()
                    : null
            };
        }

        return task;
    });

    saveAssignments();
}

// Delete assignment

function deleteAssignment(id) {

    assignments = assignments.filter(
        task => task.id !== id
    );

    saveAssignments();
}

// Update dashboard statistics

function updateStatistics() {

    const total = assignments.length;

    const completed = assignments.filter(
        task => task.completed
    ).length;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("productivity").textContent =
        percentage + "%";
}

// Load saved data when app opens

displayAssignments();
updateStatistics();

// Load saved timetable

let schedules = JSON.parse(
    localStorage.getItem("studyflowSchedules") || "[]"
);

const calendarStartHour = 6;
const calendarEndHour = 22;
const calendarHourHeight = 64;
let calendarViewDate = new Date();

function formatLocalDateInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

document.getElementById("scheduleDate").value =
    formatLocalDateInputValue(new Date());

function getCalendarWeekDates(date) {
    const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const weekday = monday.getDay();
    monday.setDate(monday.getDate() + (weekday === 0 ? -6 : 1 - weekday));

    return Array.from({ length: 7 }, (_, index) => {
        const day = new Date(monday);
        day.setDate(monday.getDate() + index);
        return day;
    });
}

function changeCalendarWeek(offset) {
    calendarViewDate.setDate(calendarViewDate.getDate() + offset * 7);
    displaySchedules();
}

function goToCalendarToday() {
    calendarViewDate = new Date();
    displaySchedules();
}

function showCalendarWeekFromInput() {
    const selectedDate = document.getElementById("scheduleDate").value;
    if (!selectedDate) return;

    calendarViewDate = new Date(selectedDate + "T00:00:00");
    displaySchedules();
}

// Add schedule

function addSchedule() {

    const activity = document.getElementById("activityName").value.trim();

    const date = document.getElementById("scheduleDate").value;

    const start = document.getElementById("startTime").value;

    const end = document.getElementById("endTime").value;

    const type = document.getElementById("activityType").value;

    if (!activity || !date || !start || !end) {
        alert("Please fill all fields!");
        return;
    }

    if (end <= start) {
        alert("End time must be after start time!");
        return;
    }

    schedules.push({
        id: Date.now(),
        activity: activity,
        date: date,
        start: start,
        end: end,
        type: type
    });

    saveSchedules();

    document.getElementById("activityName").value = "";
    document.getElementById("startTime").value = "";
    document.getElementById("endTime").value = "";
}

// Save timetable

function saveSchedules() {

    localStorage.setItem(
        "studyflowSchedules",
        JSON.stringify(schedules)
    );

    displaySchedules();
    displayAnalytics();
}

// Display timetable

function displaySchedules() {

    const header = document.getElementById("calendarWeekHeader");
    const list = document.getElementById("scheduleList");
    const range = document.getElementById("calendarRange");
    const weekDates = getCalendarWeekDates(calendarViewDate);
    const today = formatLocalDateInputValue(new Date());
    const weekStart = weekDates[0];
    const weekEnd = weekDates[6];
    const dateFormatter = new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short"
    });

    range.textContent = dateFormatter.format(weekStart) + " - " +
        dateFormatter.format(weekEnd);
    header.innerHTML = "";

    const corner = document.createElement("div");
    corner.className = "calendar-corner-heading";
    corner.textContent = "LOCAL TIME";
    header.appendChild(corner);

    weekDates.forEach(date => {
        const dateValue = formatLocalDateInputValue(date);
        const dayHeading = document.createElement("div");
        dayHeading.className = "calendar-day-heading";
        if (dateValue === today) dayHeading.classList.add("is-today");
        dayHeading.setAttribute("aria-label", date.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long"
        }));

        const weekday = document.createElement("span");
        weekday.textContent = date.toLocaleDateString("en-IN", { weekday: "short" });

        const dayNumber = document.createElement("strong");
        dayNumber.textContent = date.getDate();

        dayHeading.append(weekday, dayNumber);
        header.appendChild(dayHeading);
    });

    list.innerHTML = "";

    const calendarHeight = (calendarEndHour - calendarStartHour) * calendarHourHeight;
    const timeAxis = document.createElement("div");
    timeAxis.className = "calendar-time-axis";
    timeAxis.style.height = calendarHeight + "px";

    for (let hour = calendarStartHour; hour < calendarEndHour; hour++) {
        const label = document.createElement("span");
        const displayHour = hour % 12 || 12;
        label.className = "calendar-time-label";
        const labelOffset = hour === calendarStartHour ? 10 : 0;
        label.style.top = ((hour - calendarStartHour) * calendarHourHeight + labelOffset) + "px";
        label.textContent = displayHour + ":00 " + (hour < 12 ? "AM" : "PM");
        timeAxis.appendChild(label);
    }

    list.appendChild(timeAxis);

    weekDates.forEach(date => {
        const dateValue = formatLocalDateInputValue(date);
        const dayColumn = document.createElement("div");
        dayColumn.className = "calendar-day-column";
        dayColumn.style.height = calendarHeight + "px";

        const daySchedules = schedules
            .filter(item => (item.date || today) === dateValue)
            .sort((a, b) => a.start.localeCompare(b.start));

        daySchedules.forEach(item => {
            const [startHour, startMinute] = item.start.split(":").map(Number);
            const [endHour, endMinute] = item.end.split(":").map(Number);
            const startMinutes = startHour * 60 + startMinute;
            const endMinutes = endHour * 60 + endMinute;
            const visibleStart = Math.max(startMinutes, calendarStartHour * 60);
            const visibleEnd = Math.min(endMinutes, calendarEndHour * 60);

            if (visibleEnd <= visibleStart) return;

            const top = ((visibleStart - calendarStartHour * 60) / 60) *
                calendarHourHeight;
            const height = Math.min(
                calendarHeight - top,
                Math.max(42, ((visibleEnd - visibleStart) / 60) * calendarHourHeight)
            );
            const card = document.createElement("article");
            const typeClass = {
                College: "college",
                Study: "study",
                Coding: "coding",
                Project: "project",
                Break: "break"
            }[item.type] || "default";

            card.className = "calendar-event event-" + typeClass;
            if (height < 66) card.classList.add("is-compact");
            card.style.top = top + "px";
            card.style.height = height + "px";

            const title = document.createElement("strong");
            title.className = "calendar-event-title";
            title.textContent = item.activity;

            const time = document.createElement("span");
            time.className = "calendar-event-time";
            time.textContent = item.start + " - " + item.end;

            const type = document.createElement("span");
            type.className = "calendar-event-type";
            type.textContent = item.type;

            const remove = document.createElement("button");
            remove.className = "calendar-event-delete";
            remove.type = "button";
            remove.setAttribute("aria-label", "Delete " + item.activity);
            remove.textContent = "×";
            remove.addEventListener("click", () => {
                schedules = schedules.filter(schedule => schedule.id !== item.id);
                saveSchedules();
            });

            card.append(title, time, type, remove);
            dayColumn.appendChild(card);
        });

        if (dateValue === today) {
            const now = new Date();
            const currentMinutes = now.getHours() * 60 + now.getMinutes();
            const dayStartMinutes = calendarStartHour * 60;
            const dayEndMinutes = calendarEndHour * 60;

            if (currentMinutes >= dayStartMinutes && currentMinutes <= dayEndMinutes) {
                const nowLine = document.createElement("div");
                nowLine.className = "calendar-now-line";
                nowLine.style.top = ((currentMinutes - dayStartMinutes) / 60) *
                    calendarHourHeight + "px";

                const nowLabel = document.createElement("span");
                nowLabel.textContent = now.toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true
                });
                nowLine.appendChild(nowLabel);
                dayColumn.appendChild(nowLine);
            }
        }

        list.appendChild(dayColumn);
    });
}

// Load saved timetable

displaySchedules();

// Load coding sessions

let codingSessions = JSON.parse(
    localStorage.getItem("studyflowCoding") || "[]"
);

// Add coding session

function addCodingSession() {

    const language = document.getElementById("language").value;

    const topic = document.getElementById("codingTopic").value.trim();

    const minutes = Number(
        document.getElementById("codingMinutes").value
    );

    if (!topic || !Number.isFinite(minutes) ||
        !Number.isInteger(minutes) || minutes <= 0) {

        alert("Enter a topic and a valid duration in whole minutes!");
        return;
    }

    codingSessions.push({
        id: Date.now(),
        language: language,
        topic: topic,
        minutes: minutes,
        date: new Date().toISOString(),
        completed: false,
        completedAt: null
    });

    saveCodingSessions();

    document.getElementById("codingTopic").value = "";
    document.getElementById("codingMinutes").value = "";
}

// Save coding sessions

function saveCodingSessions() {

    localStorage.setItem(
        "studyflowCoding",
        JSON.stringify(codingSessions)
    );

    displayCodingSessions();
    displayAnalytics();
}

// Display coding sessions with Complete / Undo actions

function displayCodingSessions() {

    const list = document.getElementById("codingList");
    list.innerHTML = "";

    codingSessions.forEach(session => {

        // Support older saved sessions that do not yet have a completed field
        if (typeof session.completed !== "boolean") {
            session.completed = false;
        }

        const item = document.createElement("div");
        item.className = "coding-item";

        if (session.completed) {
            item.classList.add("completed");
        }

        const details = document.createElement("div");
        details.className = "coding-details";

        const title = document.createElement("h3");
        title.textContent = session.language;

        const topic = document.createElement("p");
        topic.textContent = "Topic: " + session.topic;

        const duration = document.createElement("p");
        duration.textContent = "Duration: " + session.minutes + " minutes";

        const status = document.createElement("span");
        status.className = "coding-status";
        status.textContent = session.completed ? "✓ Completed" : "● Pending";

        details.append(title, topic, duration, status);

        const actions = document.createElement("div");
        actions.className = "coding-actions";

        const complete = document.createElement("button");
        complete.className = "coding-complete-btn";
        complete.textContent = session.completed ? "Undo" : "Complete";
        complete.addEventListener("click", () => {
            toggleCodingSession(session.id);
        });

        const remove = document.createElement("button");
        remove.className = "coding-delete-btn";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            deleteCodingSession(session.id);
        });

        actions.append(complete, remove);
        item.append(details, actions);
        list.appendChild(item);
    });

    // Calculate total coding time (all recorded sessions)
    const totalMinutes = codingSessions.reduce(
        (total, session) => total + session.minutes,
        0
    );

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    document.getElementById("totalCodingTime").textContent =
        hours + " hours " + minutes + " minutes";
}

// Mark a coding task complete or undo it
function toggleCodingSession(id) {

    codingSessions = codingSessions.map(session => {

        if (session.id === id) {
            const completed = !session.completed;

            return {
                ...session,
                completed: completed,
                completedAt: completed ? new Date().toISOString() : null
            };
        }

        return session;
    });

    saveCodingSessions();
}

// Delete a coding task
function deleteCodingSession(id) {

    codingSessions = codingSessions.filter(
        session => session.id !== id
    );

    saveCodingSessions();
}

// Load saved sessions

displayCodingSessions();

// Pomodoro Timer

let timerModes = {
    focus: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
};

// Save Custom Timer Settings

function saveTimerSettings() {

    const focus = Number(
        document.getElementById("focusDuration").value
    );

    const shortBreak = Number(
        document.getElementById("shortDuration").value
    );

    const longBreak = Number(
        document.getElementById("longDuration").value
    );

    // Validate durations
    if (
        !Number.isInteger(focus) || focus <= 0 ||
        !Number.isInteger(shortBreak) || shortBreak <= 0 ||
        !Number.isInteger(longBreak) || longBreak <= 0
    ) {
        alert("Please enter valid durations in whole minutes!");
        return;
    }

    // Update timer settings
    timerModes.focus = focus * 60;
    timerModes.short = shortBreak * 60;
    timerModes.long = longBreak * 60;

    // Save settings permanently
    localStorage.setItem(
        "studyflowTimerSettings",
        JSON.stringify(timerModes)
    );

    // Update display if timer is not running
    if (!isRunning) {
        timerSeconds = timerModes[currentMode];
        updateTimerDisplay();
    }

    document.getElementById("timerStatus").textContent =
        "Timer Settings Saved Successfully!";

    toggleTimerSettings();
    alert("Your Pomodoro settings have been saved!");
}

function toggleTimerSettings() {
    const settingsPanel = document.getElementById("timerSettings");
    const settingsButton = document.querySelector(".timer-settings-toggle");

    settingsPanel.hidden = !settingsPanel.hidden;
    settingsButton.setAttribute("aria-expanded", String(!settingsPanel.hidden));
}

let currentMode = "focus";
let timerSeconds = timerModes.focus;
let timerInterval = null;
let isRunning = false;

let completedSessions = Number(
    localStorage.getItem("studyflowCompletedSessions") || 0
);

// Store completed focus sessions so the weekly focus graph uses real Pomodoro data.
let focusSessionHistory = JSON.parse(
    localStorage.getItem("studyflowFocusHistory") || "[]"
);

let unlockedRewardBadges = JSON.parse(
    localStorage.getItem("studyflowRewardBadges") || "[]"
);
if (!Array.isArray(unlockedRewardBadges)) {
    unlockedRewardBadges = [];
}

// Display timer

function updateTimerDisplay() {

    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    document.getElementById("timerDisplay").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

    document.getElementById("sessionCount").textContent =
        completedSessions;

    updateTimerVisuals();
}

function updateTimerVisuals() {
    const container = document.querySelector(".timer-container");
    const timerRing = document.getElementById("timerRing");
    const duration = timerModes[currentMode];
    const progress = Math.max(0, Math.min(1, timerSeconds / duration));

    container.dataset.mode = currentMode;
    container.dataset.state = isRunning ? "running" : "paused";
    timerRing.style.setProperty("--timer-progress", (progress * 360) + "deg");

    document.querySelectorAll(".timer-mode").forEach(button => {
        const isActive = button.dataset.mode === currentMode;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
}

// Select timer mode

function setTimerMode(mode) {

    clearInterval(timerInterval);

    isRunning = false;
    currentMode = mode;
    timerSeconds = timerModes[mode];

    document.getElementById("timerStatus").textContent =
        mode === "focus" ? "Ready to Focus?" :
        mode === "short" ? "Time for a Short Break!" :
        "Time for a Long Break!";

    updateTimerDisplay();
}
// Load previously saved timer settings

const savedTimerSettings = JSON.parse(
    localStorage.getItem("studyflowTimerSettings") || "null"
);
if (savedTimerSettings) {
    timerModes = {
        focus: savedTimerSettings.focus,
        short: savedTimerSettings.short,
        long: savedTimerSettings.long
    };

    document.getElementById("focusDuration").value =
        timerModes.focus / 60;

    document.getElementById("shortDuration").value =
        timerModes.short / 60;

    document.getElementById("longDuration").value =
        timerModes.long / 60;
}

// Start timer

function startTimer() {

    if (isRunning) return;

    if (timerSeconds <= 0) {
        timerSeconds = timerModes[currentMode];
        updateTimerDisplay();
    }

    isRunning = true;

    document.getElementById("timerStatus").textContent =
        "Pause";
    updateTimerVisuals();

    timerInterval = setInterval(() => {

        timerSeconds--;

        updateTimerDisplay();

        if (timerSeconds <= 0) {
            finishTimer();
        }

    }, 1000);
}

// Pause timer

function pauseTimer() {

    clearInterval(timerInterval);
    isRunning = false;

    document.getElementById("timerStatus").textContent =
        "Paused";
    updateTimerVisuals();
}

// Reset timer

function resetTimer() {

    clearInterval(timerInterval);
    isRunning = false;

    timerSeconds = timerModes[currentMode];

    document.getElementById("timerStatus").textContent =
        "Timer Reset";

    updateTimerDisplay();
}

// Finish timer

function finishTimer() {

    clearInterval(timerInterval);
    isRunning = false;

    if (currentMode === "focus") {

        completedSessions++;

        localStorage.setItem(
            "studyflowCompletedSessions",
            completedSessions
        );

        const focusMinutes = Math.round(timerModes.focus / 60);
        focusSessionHistory.push({
            id: Date.now(),
            minutes: focusMinutes,
            completedAt: new Date().toISOString()
        });
        localStorage.setItem(
            "studyflowFocusHistory",
            JSON.stringify(focusSessionHistory)
        );

        // Every fourth focus session gets a long break

        if (completedSessions % 4 === 0) {
            setTimerMode("long");
        } else {
            setTimerMode("short");
        }

        alert("Focus session completed! Time for a break.");

    } else {

        setTimerMode("focus");

        alert("Break completed! Ready for another focus session?");
    }

    updateTimerDisplay();
    displayAnalytics();
}

// Initial display

updateTimerDisplay();

// PROGRESS ANALYTICS

function getRewardDateKey(value) {
    if (!value) return "";

    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "";

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function updateRewardDashboard() {
    const completedAssignments = assignments.filter(task => task.completed);
    const completedCoding = codingSessions.filter(session => session.completed);
    const completedTasks = completedAssignments.length + completedCoding.length;
    const focusCount = Math.max(focusSessionHistory.length, completedSessions);

    const activityDates = new Set([
        ...completedAssignments.map(task => getRewardDateKey(task.completedAt)),
        ...completedCoding.map(session =>
            getRewardDateKey(session.completedAt || session.date)
        ),
        ...focusSessionHistory.map(session =>
            getRewardDateKey(session.completedAt)
        )
    ].filter(Boolean));

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let streakDate = new Date(today);
    if (!activityDates.has(getRewardDateKey(streakDate))) {
        streakDate.setDate(streakDate.getDate() - 1);
    }

    let streak = 0;
    while (activityDates.has(getRewardDateKey(streakDate))) {
        streak++;
        streakDate.setDate(streakDate.getDate() - 1);
    }

    const badgeDefinitions = [
        { id: "first-task", icon: "✦", name: "First Win", detail: "Complete your first task", earned: completedTasks >= 1 },
        { id: "ten-tasks", icon: "◆", name: "Task Builder", detail: "Complete 10 assignments or coding tasks", earned: completedTasks >= 10 },
        { id: "first-focus", icon: "◉", name: "Focus Starter", detail: "Finish your first focus session", earned: focusCount >= 1 },
        { id: "ten-focus", icon: "✧", name: "Deep Focus", detail: "Finish 10 focus sessions", earned: focusCount >= 10 },
        { id: "three-day-streak", icon: "⚡", name: "On a Roll", detail: "Build a 3-day activity streak", earned: streak >= 3 },
        { id: "seven-day-streak", icon: "★", name: "Week Warrior", detail: "Build a 7-day activity streak", earned: streak >= 7 }
    ];

    const previouslyUnlocked = new Set(unlockedRewardBadges);
    const newlyUnlocked = badgeDefinitions.filter(
        badge => badge.earned && !previouslyUnlocked.has(badge.id)
    );

    newlyUnlocked.forEach(badge => previouslyUnlocked.add(badge.id));
    unlockedRewardBadges = Array.from(previouslyUnlocked);
    if (newlyUnlocked.length > 0) {
        localStorage.setItem(
            "studyflowRewardBadges",
            JSON.stringify(unlockedRewardBadges)
        );
    }

    const unlockedCount = badgeDefinitions.filter(
        badge => previouslyUnlocked.has(badge.id)
    ).length;
    const totalPoints = completedAssignments.length * 10 +
        completedCoding.length * 15 +
        focusCount * 25 +
        unlockedCount * 25;
    const level = Math.floor(totalPoints / 100) + 1;
    const levelProgress = totalPoints % 100;

    document.getElementById("rewardPoints").textContent = totalPoints;
    document.getElementById("rewardLevel").textContent = "Level " + level;
    document.getElementById("rewardStreak").textContent =
        streak + (streak === 1 ? " day" : " days");
    document.getElementById("rewardTaskCount").textContent = completedTasks;
    document.getElementById("rewardFocusCount").textContent = focusCount;
    document.getElementById("rewardBadgeCount").textContent =
        unlockedCount + " / " + badgeDefinitions.length + " unlocked";
    document.getElementById("rewardLevelProgress").style.width =
        levelProgress + "%";
    document.querySelector(".reward-level-track").setAttribute(
        "aria-valuenow",
        String(levelProgress)
    );
    document.getElementById("rewardLevelText").textContent =
        levelProgress + " / 100 XP to Level " + (level + 1);

    const badgeList = document.getElementById("rewardBadges");
    badgeList.innerHTML = "";
    badgeDefinitions.forEach(badge => {
        const isUnlocked = previouslyUnlocked.has(badge.id);
        const card = document.createElement("article");
        card.className = "reward-badge " +
            (isUnlocked ? "is-unlocked" : "is-locked");
        card.setAttribute(
            "aria-label",
            badge.name + (isUnlocked ? ", unlocked" : ", locked. " + badge.detail)
        );

        const icon = document.createElement("span");
        icon.className = "reward-badge-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = badge.icon;

        const name = document.createElement("strong");
        name.textContent = badge.name;

        const detail = document.createElement("small");
        detail.textContent = isUnlocked ? "Unlocked" : badge.detail;

        card.append(icon, name, detail);
        badgeList.appendChild(card);
    });

    const notice = document.getElementById("rewardNotice");
    if (newlyUnlocked.length > 0) {
        notice.textContent = "Badge unlocked: " +
            newlyUnlocked.map(badge => badge.name).join(", ") +
            ". Each badge adds 25 bonus XP!";
    } else if (streak > 0) {
        notice.textContent = "You're on a " + streak +
            "-day streak. Keep it going!";
    } else {
        notice.textContent =
            "Earn 10 XP per assignment, 15 per coding task, and 25 per focus session.";
    }
}

function resetEverything() {
    const confirmed = window.confirm(
        "Reset all StudyFlow data in this browser? This will permanently delete your tasks, schedules, coding sessions, focus history, timer settings, and rewards."
    );
    if (!confirmed) return;

    if (timerInterval !== null) {
        clearInterval(timerInterval);
    }

    const studyflowStorageKeys = [
        "studyflowAssignments",
        "studyflowSchedules",
        "studyflowCoding",
        "studyflowCompletedSessions",
        "studyflowFocusHistory",
        "studyflowTimerSettings",
        "studyflowRewardBadges"
    ];

    try {
        studyflowStorageKeys.forEach(key => localStorage.removeItem(key));
    } catch (error) {
        console.error("Could not clear StudyFlow data from local storage.", error);
        alert("StudyFlow could not reset because your browser blocked access to saved data.");
        return;
    }

    window.location.reload();
}

function displayAnalytics() {

    // Combined progress across assignments and coding practice tasks
    const allTrackedTasks = [...assignments, ...codingSessions];
    const overallCompleted = allTrackedTasks.filter(task => task.completed).length;
    const overallTotal = allTrackedTasks.length;
    const overallRate = overallTotal === 0
        ? 0
        : Math.round((overallCompleted / overallTotal) * 100);

    document.getElementById("analyticsOverallTotal").textContent = overallTotal;
    document.getElementById("analyticsOverallCompleted").textContent = overallCompleted;
    document.getElementById("analyticsOverallRate").textContent = overallRate + "%";
    document.getElementById("overallProgress").style.width = overallRate + "%";
    document.getElementById("overallProgressText").textContent =
        overallRate + "% of all tracked tasks completed";

    // Assignment statistics

    const total = assignments.length;

    const completed = assignments.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("analyticsTotal").textContent = total;

    document.getElementById("analyticsCompleted").textContent = completed;

    document.getElementById("analyticsPending").textContent = pending;

    document.getElementById("assignmentProgress").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% Completed";
        
    // Coding statistics

    const totalMinutes = codingSessions.reduce(
        (sum, session) => sum + session.minutes,
        0
    );

    document.getElementById("analyticsCoding").textContent =
        (totalMinutes / 60).toFixed(1) + "h";


    // Timetable statistics

    document.getElementById("analyticsActivities").textContent =
        schedules.length;


    // Focus sessions

    document.getElementById("analyticsSessions").textContent =
        completedSessions;


    // Language distribution

    const languageTotals = {};

    codingSessions.forEach(session => {

        languageTotals[session.language] =
            (languageTotals[session.language] || 0) +
            session.minutes;

    });

    const languageList =
        document.getElementById("languageAnalytics");

    languageList.innerHTML = "";

    const languages = Object.entries(languageTotals);

    const maxMinutes = Math.max(
        1,
        ...languages.map(item => item[1])
    );

    languages.forEach(([language, minutes]) => {

        const percentage =
            (minutes / maxMinutes) * 100;

        const row = document.createElement("div");

        row.className = "language-row";

        const label = document.createElement("p");

        label.textContent =
            language + " - " + minutes + " minutes";

        const bar = document.createElement("div");

        bar.className = "language-bar";

        const fill = document.createElement("div");

        fill.className = "language-fill";

        fill.style.width = percentage + "%";

        bar.appendChild(fill);

        row.append(label, bar);

        languageList.appendChild(row);

    });

    displayWeeklyChart();
    displayWeeklyFocusChart();
    updateRewardDashboard();
}
let weeklyChartView = "stacked";
const DAILY_TASK_GOAL = 2;

document.querySelectorAll(".chart-tab").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".chart-tab").forEach(tab => {
            const isActive = tab === btn;
            tab.classList.toggle("active", isActive);
            tab.setAttribute("aria-pressed", String(isActive));
        });
        weeklyChartView = btn.dataset.view;
        displayWeeklyChart();
    });
});

function showWeeklyTooltip(event, dayObj) {
    const tooltip = document.getElementById("weeklyTooltip");
    const stage = document.querySelector(".weekly-graph-stage");
    if (!tooltip || !stage) return;

    const stageRect = stage.getBoundingClientRect();
    const x = event.clientX - stageRect.left;
    const y = event.clientY - stageRect.top;

    tooltip.innerHTML = `
        <strong>${dayObj.fullLabel}</strong>
        <div><span>Assignments</span><b>${dayObj.assignments}</b></div>
        <div><span>Coding Tasks</span><b>${dayObj.coding}</b></div>
        <div><span>Coding Time</span><b>${dayObj.minutes} min</b></div>
        <div><span>Total</span><b>${dayObj.total}</b></div>
    `;
    tooltip.style.left = Math.max(85, Math.min(stageRect.width - 85, x)) + "px";
    tooltip.style.top = Math.max(70, y) + "px";
    tooltip.hidden = false;
}

function hideWeeklyTooltip() {
    const tooltip = document.getElementById("weeklyTooltip");
    if (tooltip) tooltip.hidden = true;
}

function createSmoothLinePath(points) {
    if (points.length === 0) return "";

    let path = `M${points[0].x},${points[0].y}`;
    for (let index = 0; index < points.length - 1; index++) {
        const previous = points[Math.max(0, index - 1)];
        const current = points[index];
        const next = points[index + 1];
        const following = points[Math.min(points.length - 1, index + 2)];
        const controlOneX = current.x + (next.x - previous.x) / 6;
        const controlOneY = current.y + (next.y - previous.y) / 6;
        const controlTwoX = next.x - (following.x - current.x) / 6;
        const controlTwoY = next.y - (following.y - current.y) / 6;

        path += ` C${controlOneX},${controlOneY} ${controlTwoX},${controlTwoY} ${next.x},${next.y}`;
    }

    return path;
}

function displayWeeklyChart() {
    const chart = document.getElementById("weeklyChart");
    if (!chart) return;
    chart.innerHTML = "";
    hideWeeklyTooltip();

    const today = new Date();
    const weekData = [];

    const dateKey = date => {
        const local = new Date(date);
        return [
            local.getFullYear(),
            String(local.getMonth() + 1).padStart(2, "0"),
            String(local.getDate()).padStart(2, "0")
        ].join("-");
    };

    // Build last 7 calendar days including today
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setHours(0, 0, 0, 0);
        date.setDate(today.getDate() - i);
        const key = dateKey(date);

        const dayAssignments = assignments.filter(task =>
            task.completed && task.completedAt && dateKey(task.completedAt) === key
        ).length;

        const dayCodingList = codingSessions.filter(session => {
            const stamp = session.completedAt || (session.completed && session.date);
            return session.completed && stamp && dateKey(stamp) === key;
        });

        const dayCoding = dayCodingList.length;
        const dayMinutes = dayCodingList.reduce((sum, s) => sum + (s.minutes || 0), 0);

        weekData.push({
            day: date.toLocaleDateString("en-IN", { weekday: "short" }),
            fullLabel: date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
            isToday: i === 0,
            assignments: dayAssignments,
            coding: dayCoding,
            minutes: dayMinutes,
            total: dayAssignments + dayCoding
        });
    }

    const maxScale = Math.max(DAILY_TASK_GOAL + 1, ...weekData.map(d => d.total));
    const goalBottomPercent = Math.min(92, (DAILY_TASK_GOAL / maxScale) * 100);

    // Update KPI cards
    const weeklyTotal = weekData.reduce((sum, d) => sum + d.total, 0);
    const bestCount = Math.max(...weekData.map(d => d.total));
    const bestDays = weekData.filter(d => d.total === bestCount && bestCount > 0);

    let streak = 0;
    for (let i = weekData.length - 1; i >= 0; i--) {
        if (weekData[i].total > 0) streak++;
        else break;
    }

    const kpiTotal = document.getElementById("kpiWeekTotal");
    const kpiAvg = document.getElementById("kpiDailyAvg");
    const kpiBest = document.getElementById("kpiBestDay");
    const kpiStreak = document.getElementById("kpiStreak");

    if (kpiTotal) kpiTotal.textContent = weeklyTotal;
    if (kpiAvg) kpiAvg.textContent = (weeklyTotal / 7).toFixed(1);
    if (kpiBest) kpiBest.textContent = bestCount > 0 ? bestDays[0].day + " (" + bestCount + ")" : "—";
    if (kpiStreak) kpiStreak.textContent = streak + "d";

    if (weeklyChartView === "stacked") {
        // Dashed daily goal line
        const goalLine = document.createElement("div");
        goalLine.className = "goal-line";
        goalLine.style.bottom = `calc(36px + ${goalBottomPercent * 0.72}%)`;
        goalLine.innerHTML = `<span>Goal: ${DAILY_TASK_GOAL}</span>`;
        chart.appendChild(goalLine);

        weekData.forEach(item => {
            const column = document.createElement("div");
            column.className = "day-column" + (item.isToday ? " is-today" : "");

            const number = document.createElement("small");
            number.textContent = item.total;

            const track = document.createElement("div");
            track.className = "day-track stacked";

            const codingSeg = document.createElement("div");
            codingSeg.className = "bar-segment coding";
            codingSeg.style.height = (item.coding / maxScale * 100) + "%";

            const assignSeg = document.createElement("div");
            assignSeg.className = "bar-segment assign";
            assignSeg.style.height = (item.assignments / maxScale * 100) + "%";

            track.append(codingSeg, assignSeg);
            track.addEventListener("mousemove", e => showWeeklyTooltip(e, item));
            track.addEventListener("mouseleave", hideWeeklyTooltip);
            track.addEventListener("click", e => showWeeklyTooltip(e, item));

            const label = document.createElement("span");
            label.textContent = item.isToday ? "Today" : item.day;

            column.append(number, track, label);
            chart.appendChild(column);
        });

        const svgNS = "http://www.w3.org/2000/svg";
        const chartWidth = 600;
        const chartHeight = 245;
        const xPadding = 38;
        const lineTop = 34;
        const lineBottom = 194;
        const points = weekData.map((item, index) => ({
            ...item,
            x: xPadding + ((chartWidth - xPadding * 2) / (weekData.length - 1)) * index,
            y: lineBottom - (item.total / maxScale) * (lineBottom - lineTop)
        }));
        const linePath = createSmoothLinePath(points);
        const areaPath = linePath +
            ` L${points[points.length - 1].x},${lineBottom}` +
            ` L${points[0].x},${lineBottom} Z`;
        const goalY = lineBottom - (DAILY_TASK_GOAL / maxScale) * (lineBottom - lineTop);
        const overlay = document.createElementNS(svgNS, "svg");
        overlay.setAttribute("viewBox", `0 0 ${chartWidth} ${chartHeight}`);
        overlay.setAttribute("preserveAspectRatio", "none");
        overlay.setAttribute("class", "weekly-trend-overlay");
        overlay.innerHTML = `
            <defs>
                <linearGradient id="weeklyTrendStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#f6a05d"/>
                    <stop offset="100%" stop-color="#fb7196"/>
                </linearGradient>
                <linearGradient id="weeklyTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#fb7196" stop-opacity=".2"/>
                    <stop offset="100%" stop-color="#fb7196" stop-opacity="0"/>
                </linearGradient>
                <filter id="weeklyTrendGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
            </defs>
            <line x1="${xPadding}" y1="${goalY}" x2="${chartWidth - xPadding}" y2="${goalY}"
                  stroke="#68d9c2" stroke-width="1" stroke-dasharray="4 6" opacity=".52"/>
            <path d="${areaPath}" fill="url(#weeklyTrendFill)"/>
            <path d="${linePath}" fill="none" stroke="url(#weeklyTrendStroke)"
                  stroke-width="3" stroke-linecap="round" filter="url(#weeklyTrendGlow)"/>
            ${points.map(point =>
                `<circle cx="${point.x}" cy="${point.y}" r="2.8" fill="#ff9b82" stroke="#171a2a" stroke-width="2"/>`
            ).join("")}
        `;
        chart.appendChild(overlay);
    } else {
        // Smooth SVG Area / Trend Chart
        const w = 600, h = 190, padX = 28, padTop = 20, padBottom = 30;
        const innerW = w - padX * 2;
        const innerH = h - padTop - padBottom;

        const pts = weekData.map((d, i) => ({
            ...d,
            x: padX + (innerW / (weekData.length - 1)) * i,
            y: padTop + innerH - (d.total / maxScale) * innerH
        }));

        const goalY = padTop + innerH - (DAILY_TASK_GOAL / maxScale) * innerH;
        const linePath = createSmoothLinePath(pts);
        const areaPath = `${linePath} L${pts[pts.length - 1].x},${padTop + innerH} L${pts[0].x},${padTop + innerH} Z`;

        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        svg.setAttribute("class", "trend-svg");
        svg.innerHTML = `
            <defs>
                <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#fb7196" stop-opacity="0.32"/>
                    <stop offset="100%" stop-color="#f6a05d" stop-opacity="0.02"/>
                </linearGradient>
                <linearGradient id="trendStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#f6a05d"/>
                    <stop offset="100%" stop-color="#fb7196"/>
                </linearGradient>
                <filter id="trendGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
            </defs>
            <line x1="${padX}" y1="${goalY}" x2="${w - padX}" y2="${goalY}"
                  stroke="#39c98a" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.75"/>
            <path d="${areaPath}" fill="url(#trendFill)"/>
            <path d="${linePath}" fill="none" stroke="url(#trendStroke)" stroke-width="3"
                  stroke-linecap="round" stroke-linejoin="round" filter="url(#trendGlow)"/>
        `;

        pts.forEach(p => {
            const label = document.createElementNS(svgNS, "text");
            label.setAttribute("x", p.x);
            label.setAttribute("y", h - 8);
            label.setAttribute("text-anchor", "middle");
            label.setAttribute("fill", p.isToday ? "#c0b4ff" : "#a6abc0");
            label.setAttribute("font-size", "12");
            label.textContent = p.isToday ? "Today" : p.day;
            svg.appendChild(label);

            const circle = document.createElementNS(svgNS, "circle");
            circle.setAttribute("cx", p.x);
            circle.setAttribute("cy", p.y);
            circle.setAttribute("r", "5");
            circle.setAttribute("fill", "#55c7ee");
            circle.setAttribute("stroke", "#141724");
            circle.setAttribute("stroke-width", "2");
            circle.setAttribute("class", "trend-dot");
            circle.addEventListener("mousemove", e => showWeeklyTooltip(e, p));
            circle.addEventListener("mouseleave", hideWeeklyTooltip);
            circle.addEventListener("click", e => showWeeklyTooltip(e, p));
            svg.appendChild(circle);
        });

        chart.appendChild(svg);
    }

    const summary = document.getElementById("weeklySummary");
    if (summary) {
        summary.textContent = weeklyTotal === 0
            ? "No completed tasks recorded in the last 7 days yet. Complete an assignment or coding task to start your chart."
            : `${weeklyTotal} tasks completed in the last 7 days. Most productive: ${bestDays.map(d => d.day).join(", ")} (${bestCount}).`;
    }
}

// Display analytics when app opens

displayAnalytics();

const menuToggle = document.querySelector(".menu-toggle");
const sidebar = document.querySelector(".sidebar");

menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
    sidebar.classList.toggle("menu-open", !isExpanded);
});

document.querySelectorAll(".sidebar-menu a").forEach(link => {
    link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open menu");
        sidebar.classList.remove("menu-open");
    });
});

// WEEKLY FOCUS-TIME OVERVIEW (Pomodoro history)
function displayWeeklyFocusChart() {
    const chart = document.getElementById("weeklyFocusChart");
    const totalElement = document.getElementById("weeklyFocusTotal");
    const noteElement = document.getElementById("weeklyFocusNote");
    if (!chart || !totalElement) return;

    chart.innerHTML = "";

    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(today.getDate() - today.getDay());

    const dateKey = date => {
        const d = new Date(date);
        return [
            d.getFullYear(),
            String(d.getMonth() + 1).padStart(2, "0"),
            String(d.getDate()).padStart(2, "0")
        ].join("-");
    };

    const weekData = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const key = dateKey(date);

        const minutes = focusSessionHistory
            .filter(session => session.completedAt && dateKey(session.completedAt) === key)
            .reduce((sum, session) => sum + (Number(session.minutes) || 0), 0);

        weekData.push({
            day: date.toLocaleDateString("en-IN", { weekday: "short" }),
            minutes,
            isToday: key === dateKey(today),
            isFuture: date > today
        });
    }

    const totalMinutes = weekData.reduce((sum, day) => sum + day.minutes, 0);
    const totalHours = totalMinutes / 60;
    totalElement.textContent = totalHours.toFixed(1) + "h";

    const maxMinutes = Math.max(60, ...weekData.map(day => day.minutes));

    weekData.forEach((day, index) => {
        const column = document.createElement("div");
        column.className = "focus-day-column" + (day.isToday ? " is-today" : "");

        const barValue = document.createElement("small");
        barValue.textContent = day.minutes > 0
            ? (day.minutes / 60).toFixed(day.minutes % 60 === 0 ? 0 : 1) + "h"
            : "";

        const track = document.createElement("div");
        track.className = "focus-day-track";
        track.title = day.day + ": " + day.minutes + " minutes";

        const bar = document.createElement("div");
        bar.className = "focus-day-bar " + (index % 2 === 0 ? "lime" : "orange");
        bar.style.height = day.minutes > 0
            ? Math.max(5, (day.minutes / maxMinutes) * 100) + "%"
            : "0%";

        track.appendChild(bar);

        const label = document.createElement("span");
        label.textContent = day.isToday ? "Today" : day.day;

        column.append(barValue, track, label);
        chart.appendChild(column);
    });

    if (noteElement) {
        noteElement.textContent = totalMinutes === 0
            ? "No completed focus sessions this week yet. Finish a Pomodoro session to see your activity here."
            : totalMinutes + " minutes of focus completed this week.";
    }
}

// Render the focus-time chart when the page first loads.
displayWeeklyFocusChart();

