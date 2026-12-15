console.log("js is connected");

//Detects ckbox completion status
function updateTaskStatus() {
    let taskId = this.value;
    let taskStatus;

    if (this.checked) {
        taskStatus = 1;
    } else {
        taskStatus = 0;
    }

    console.log("Task ID:", taskId);
    console.log("Task Status:", taskStatus);
}

//Adds the event listener to each assignment ckbox
let checkboxes = document.querySelectorAll(".taskCheckbox");

for (let checkbox of checkboxes) {
    checkbox.addEventListener("change", updateTaskStatus);
}