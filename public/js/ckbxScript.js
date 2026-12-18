//Updates the completed checkbox status
async function updateTaskStatus(event) {

    let checkbox = event.target;
    let taskId = checkbox.value;
    let taskStatus = 0;

    //checks if the assignment is complete
    if (checkbox.checked) {
        taskStatus = 1;
    }

    let params = new URLSearchParams();
    params.append("task_id", taskId);
    params.append("task_status", taskStatus);

    //Calls the local api
    let res = await fetch("/api/assignment/status", {
        method: "POST",
        body: params
    });

    let data = await res.json();

    //Checks if the db has been updated
    if (data.success) {
        console.log("Assignment status updated");

        //selects the assignment id and the checkbox
        let editCompleted = document.querySelector("#editCompleted");
        let editTaskId = document.querySelector("input[name='task_id']");

        if (editCompleted && editTaskId) {

            //checks if both top and bottom checkboxes belong to the same assignment
            if (editTaskId.value == taskId) {
                editCompleted.checked = checkbox.checked;
                editCompleted.defaultChecked = checkbox.checked;
            }
        }
    } else {
        checkbox.checked = !checkbox.checked;
        alert("assignment status not updated");
    }
}
//Event listener for each checkbox
let taskCheckboxes = document.querySelectorAll(".taskCheckbox");

for (let checkbox of taskCheckboxes) {
    checkbox.addEventListener("change", updateTaskStatus);
}
