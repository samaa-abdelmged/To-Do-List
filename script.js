let nameTask = document.getElementById("nameTask");
let AddList = document.getElementById("AddList");
let listDiv = document.getElementById("list");

window.onload = () => nameTask.focus();

AddList.addEventListener('click', function () {
    if (nameTask.value.trim() === "") {
        alert("Enter text!");
        return;
    }

    let taskContainer = document.createElement("div");
    taskContainer.className = "task enter";

    let item = document.createElement("h3");
    item.textContent = nameTask.value;

    let deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";

    taskContainer.appendChild(item);
    taskContainer.appendChild(deleteBtn);
    listDiv.appendChild(taskContainer);

    // toggle done
    item.addEventListener("click", () => {
        taskContainer.classList.toggle("done");
    });

    // delete with animation
    deleteBtn.addEventListener("click", () => {
        const userConfirmed = confirm("Are you sure you want to delete this item?");
        if (!userConfirmed) {
            return;
        }
        taskContainer.classList.add("removing");
        setTimeout(() => taskContainer.remove(), 300);
    });

    nameTask.value = "";
    nameTask.focus();
});
