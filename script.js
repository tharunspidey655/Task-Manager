
// STUDENT TASK MANAGER

// 1. GET HTML ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const dateInput = document.getElementById("dateInput");

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const filterButtons = document.querySelectorAll(".filter-btn");


// 2. LOAD TASKS FROM LOCAL STORAGE

let tasks = [];

try {
    const savedTasks = localStorage.getItem("studentTasks");
    tasks = savedTasks ? JSON.parse(savedTasks) : [];

    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch (error) {
    tasks = [];
}


// 3. CURRENT FILTER

let currentFilter = "all";


// 4. SAVE TASKS

function saveTasks() {
    localStorage.setItem("studentTasks", JSON.stringify(tasks));
}


// 5. ADD NEW TASK

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskName = taskInput.value.trim();
    const category = categoryInput.value;
    const dueDate = dateInput.value;

    if (taskName === "" || dueDate === "") {
        alert("Please enter all task details!");
        return;
    }

    const newTask = {
        id: (window.crypto && crypto.randomUUID)
            ? crypto.randomUUID()
            : Date.now().toString() + Math.random().toString(16).slice(2),
        name: taskName,
        category: category,
        date: dueDate,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskForm.reset();

    displayTasks();
});


// 6. DISPLAY TASKS

function displayTasks() {

    taskList.replaceChildren();

    const searchText = searchInput.value.toLowerCase().trim();

    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch =
            task.name.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "completed" && task.completed) ||
            (currentFilter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;

    });

    if (filteredTasks.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No tasks found. Add a new task!";
        taskList.appendChild(emptyMessage);

    }

    filteredTasks.forEach(function(task) {

        // Create task container

        const taskDiv = document.createElement("div");

        taskDiv.className = "task-item";

        if (task.completed) {
            taskDiv.classList.add("completed");
        }

        // Task information

        const infoDiv = document.createElement("div");
        infoDiv.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + task.category;

        const date = document.createElement("p");
        date.textContent = "Due Date: " + task.date;

        const status = document.createElement("p");
        status.textContent = task.completed
            ? "Status: Completed"
            : "Status: Pending";

        infoDiv.append(title, category, date, status);

        // Action buttons

        const actionsDiv = document.createElement("div");
        actionsDiv.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";

        completeButton.textContent = task.completed
            ? "Undo"
            : "Complete";

        completeButton.addEventListener("click", function() {
            toggleTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        actionsDiv.append(completeButton, deleteButton);

        taskDiv.append(infoDiv, actionsDiv);

        taskList.appendChild(taskDiv);

    });

    updateDashboard();
    updateCharts();

}

// 13. TASK ANALYTICS CHARTS

let statusChart;
let categoryChart;

function updateCharts() {

    // Calculate completed and pending tasks

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = tasks.length - completed;


    // Calculate category totals

    const categories = [
        "Assignment",
        "Exam",
        "Project",
        "Personal"
    ];

    const categoryCounts = categories.map(category => {

        return tasks.filter(
            task => task.category === category
        ).length;

    });


    // STATUS DOUGHNUT CHART

    if (statusChart) {
        statusChart.destroy();
    }

    statusChart = new Chart(
        document.getElementById("statusChart"),
        {
            type: "doughnut",

            data: {
                labels: ["Completed", "Pending"],

                datasets: [{
                    data: [completed, pending],

                    backgroundColor: [
                        "#16a34a",
                        "#2563eb"
                    ],

                    borderWidth: 2
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: true,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );


    // CATEGORY BAR CHART

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(
        document.getElementById("categoryChart"),
        {
            type: "bar",

            data: {
                labels: categories,

                datasets: [{
                    label: "Number of Tasks",

                    data: categoryCounts,

                    backgroundColor: [
                        "#2563eb",
                        "#0ea5e9",
                        "#6366f1",
                        "#14b8a6"
                    ],

                    borderRadius: 6
                }]
            },

            options: {
                responsive: true,

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                },

                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        }
    );

}



// 7. COMPLETE OR UNDO TASK

function toggleTask(id) {

    tasks = tasks.map(function(task) {

        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;

    });

    saveTasks();
    displayTasks();

}


// 8. DELETE TASK

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    displayTasks();

}


// 9. UPDATE DASHBOARD

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;

    pendingTasks.textContent = pending;

    completedTasks.textContent = completed;

    progressFill.style.width = percentage + "%";

    progressText.textContent = percentage + "% Completed";

}


// 10. SEARCH TASKS

searchInput.addEventListener("input", function() {
    displayTasks();
});


// 11. FILTER TASKS

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        displayTasks();

    });

});


// 12. INITIAL DISPLAY

displayTasks();
