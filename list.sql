/*CREATE DATABASE todolist;

\c todolist;

*/

DROP TABLE IF EXISTS tasks;

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  descripcion VARCHAR(100) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
);