const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Conexión a PostgreSQL
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "todolist",
  password: "Chornia2!", 
  port: 5432
});

// Obtener todas las tareas
app.get("/api/tasks", async (req, res) => {
  try {
    const result = await pool.query("SELECT id, descripcion, estado FROM tasks ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear tarea
app.post("/api/tasks", async (req, res) => {
  const { descripcion } = req.body;

  //Correcion de test error 5
  if (!descripcion || descripcion.trim() === "") {
    return res.status(400).json({ error: "La descripción es obligatoria" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO tasks (descripcion, estado) VALUES ($1, 'pendiente') RETURNING *",
      [descripcion]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Actualizar estado (completar/eliminar)
app.put("/api/tasks/:id", async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;
  try {
    const result = await pool.query(
      "UPDATE tasks SET estado=$1 WHERE id=$2 RETURNING *",
      [estado, id]
    );
    //Correcion de test error 6
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar tarea
app.delete("/api/tasks/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM tasks WHERE id = $1 RETURNING *", [id]);
    if (result.rowCount === 0) {
      return res.status(404).send("Tarea no encontrada");
    }
    res.sendStatus(204);
  } catch (err) {
    res.status(500).send(err.message);
  }
});


module.exports = { app, pool };

// solo levantamos el server si se ejecuta directamente
if (require.main === module) {
  app.listen(3000, () => console.log("Servidor en puerto 3000"));
}

