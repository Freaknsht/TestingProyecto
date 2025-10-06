const url = "http://localhost:3000/api/tasks";
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

// Mostrar tareas
export const mostrar = (tasks) => {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const row = `
      <tr>
        <td>${index + 1}</td>   <!-- número de fila, no el id real, para mostrar el id aca: <td>${task.id}</td> -->
        <td>${task.descripcion}</td>
        <td>${task.estado}</td>
        <td>
          <button class="btn btn-success btnCompletar" data-id="${task.id}">Completar</button>
          <button class="btn btn-danger btnEliminar" data-id="${task.id}">Eliminar</button>
        </td>
      </tr>
    `;
    taskList.innerHTML += row;
  });
};

// Obtener tareas
fetch(url)
  .then(res => res.json())
  .then(data => mostrar(data))
  .catch(err => console.log(err));

// Crear nueva tarea
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const nuevaTarea = { descripcion: document.getElementById("descripcion").value };

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(nuevaTarea)
  })
  .then(res => res.json())
  .then(data => {
          const row = `
            <tr>
              <td>${data.id}</td>
              <td>${data.descripcion}</td>
              <td>${data.estado}</td>
              <td>
                <button class="btn btn-success btnCompletar" data-id="${data.id}">Completar</button>
                <button class="btn btn-danger btnEliminar" data-id="${data.id}">Eliminar</button>
              </td>
            </tr>
          `;
          taskList.innerHTML += row;  // agrega abajo, no reemplaza
          taskForm.reset();
      });
});

// Delegación de eventos (completar/eliminar)
taskList.addEventListener("click", (e) => {
  const id = e.target.dataset.id;
  if (e.target.classList.contains("btnCompletar")) {
    fetch(`${url}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "completada" })
    }).then(() => location.reload());
  }

  if (e.target.classList.contains("btnEliminar")) {
    fetch(`${url}/${id}`, { method: "DELETE" })
      .then(res => {
        if (res.ok) {
          e.target.closest("tr").remove(); // borra del DOM
        } else {
          alert("No se pudo eliminar la tarea");
        }
      });
  }
});
