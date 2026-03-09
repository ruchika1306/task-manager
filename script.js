let tasks = JSON.parse(localStorage.getItem("tasks")) || {
todo:[],
progress:[],
done:[]
};

let currentColumn=null;

function save(){
localStorage.setItem("tasks",JSON.stringify(tasks));
}

function openModal(column){
currentColumn=column;
document.getElementById("taskModal").style.display="flex";
}

function closeModal(){
document.getElementById("taskModal").style.display="none";
}

function addTask(){

let text=document.getElementById("taskText").value;
let date=document.getElementById("taskDate").value;
let priority=document.getElementById("taskPriority").value;

if(!text) return;

tasks[currentColumn].push({
text:text,
date:date,
priority:priority
});

document.getElementById("taskText").value="";
document.getElementById("taskDate").value="";

closeModal();

save();
render();
}

function deleteTask(column,index){

if(!confirm("Delete this task?")) return;

tasks[column].splice(index,1);

save();
render();
}

function editTask(column,index){

let task=tasks[column][index];

let newText=prompt("Edit task",task.text);
if(!newText) return;

let newDate=prompt("Edit due date (YYYY-MM-DD)",task.date);
let newPriority=prompt("Priority: low / medium / high",task.priority);

tasks[column][index]={
text:newText,
date:newDate,
priority:newPriority
};

save();
render();
}

function completeTask(column,index){

if(column==="done") return;

let task=tasks[column][index];

tasks[column].splice(index,1);

tasks.done.push(task);

save();
render();
}

function render(){

document.querySelectorAll(".task-list").forEach(list=>{
list.innerHTML="";
});

for(let column in tasks){

tasks[column].forEach((task,index)=>{

let div=document.createElement("div");

div.className="task";
div.draggable=true;

div.innerHTML=`

<div class="task-header">

${column !== "done" ? `<input type="checkbox" onchange="completeTask('${column}',${index})">` : ""}

<strong>${task.text}</strong>

<span class="priority ${task.priority}">
${task.priority}
</span>

</div>

<small>Due: ${task.date || "No date"}</small>

<div class="task-actions">

<button onclick="editTask('${column}',${index})">✏️</button>

<button onclick="deleteTask('${column}',${index})">🗑</button>

</div>

`;

div.addEventListener("dragstart",e=>{
e.dataTransfer.setData("text",JSON.stringify({column,index}));
});

document
.querySelector(`[data-column="${column}"] .task-list`)
.appendChild(div);

});

}

updateProgress();
}

document.querySelectorAll(".task-list").forEach(list=>{

list.addEventListener("dragover",e=>e.preventDefault());

list.addEventListener("drop",e=>{

let data=JSON.parse(e.dataTransfer.getData("text"));

let task=tasks[data.column][data.index];

tasks[data.column].splice(data.index,1);

let newColumn=list.parentElement.dataset.column;

tasks[newColumn].push(task);

save();
render();

});

});

function updateProgress(){

let total=
tasks.todo.length+
tasks.progress.length+
tasks.done.length;

let completed=tasks.done.length;

let percent= total===0 ? 0 : Math.round((completed/total)*100);

let circle=document.getElementById("progressCircle");

let offset=238-(238*percent)/100;

circle.style.strokeDashoffset=offset;

document.getElementById("progressText").innerText=percent+"%";

}

render();