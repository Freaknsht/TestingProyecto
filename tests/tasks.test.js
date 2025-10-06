// Pruebas de integración para el backend (Express + PostgreSQL) usando Jest + Supertest

const request = require("supertest");       // supertest nos permite hacer peticiones HTTP a la app sin levantar un servidor real
const { app, pool } = require("../app");   // importamos la app y el pool de conexión (app.js debe exportarlos)

// Agrupamos las pruebas relacionadas al CRUD en un mismo "describe"
describe("CRUD de Tareas - API", () => {

    // beforeEach: se ejecuta antes de CADA test de este bloque
        // Usamos TRUNCATE para dejar la tabla vacía y reiniciar el contador de IDs.
        // Esto garantiza que cada test arranque con la misma base limpia (aislamiento).
    beforeEach(async () => {
        // TRUNCATE borra todo y RESTART IDENTITY reinicia la secuencia de id a 1.
        await pool.query("TRUNCATE tasks RESTART IDENTITY CASCADE");
    });

    // afterAll: se ejecuta una vez al final de todas las pruebas
    // Cerramos la conexión con la DB para que Jest termine correctamente (si no, el proceso queda colgado).
    afterAll(async () => {
        await pool.end();
    });


    // TEST 1: POST /api/tasks
    it("POST /api/tasks debería crear una tarea y devolverla", async () => {
        // Creamos el payload que enviaremos
        const nuevaTarea = { descripcion: "Tarea creada por Jest" };

        // Hacemos POST a /api/tasks con el body
        const res = await request(app).post("/api/tasks").send(nuevaTarea);

        // La implementación actual de app.js responde con res.json(...) (código 200)
        expect(res.statusCode).toBe(200);

        // Verificamos que la respuesta contenga los campos esperados
        expect(res.body).toHaveProperty("id");                  // existe id numérico
        expect(res.body.descripcion).toBe(nuevaTarea.descripcion);
        expect(res.body.estado).toBe("pendiente");              // El estado por defecto es 'pendiente'
    });

    // TEST 2: GET /api/tasks
    it("GET /api/tasks debería devolver array (vacío después del TRUNCATE)", async () => {
        // Hacemos la petición GET a /api/tasks usando la app importada.
        const res = await request(app).get("/api/tasks");

        // Comprobamos que el código HTTP sea 200 (OK).
        expect(res.statusCode).toBe(200);

        // Comprobamos que la respuesta sea un array (aunque inicialmente vacío).
        expect(Array.isArray(res.body)).toBe(true);

        // Como antes de test hicimos TRUNCATE, esperamos longitud 0.
        expect(res.body.length).toBe(0);
    });

    // TEST 3: PUT /api/tasks/:id
    it("PUT /api/tasks/:id debería actualizar el estado a 'completada'", async () => {
        // Primero creamos una tarea (usamos el endpoint POST, así replicamos uso real)
        const creado = await request(app).post("/api/tasks").send({ descripcion: "Tarea a completar" });

        // Guardamos el id devuelto por la creación
        const id = creado.body.id;

        // Hacemos PUT para cambiar estado
        const resPut = await request(app).put(`/api/tasks/${id}`).send({ estado: "completada" });

        // Verificaciones
        expect(resPut.statusCode).toBe(200);          // el endpoint debe ser el Ok (200)
        expect(resPut.body.id).toBe(id);              // el id debe coincidir
        expect(resPut.body.estado).toBe("completada");// el estado debe haber cambiado
    });

    //  TEST 4: DELETE /api/tasks/:id 
    it("DELETE /api/tasks/:id debería borrar la tarea y devolver 204", async () => {
        // Creamos una tarea para luego borrarla
        const creado = await request(app).post("/api/tasks").send({ descripcion: "Tarea a eliminar" });
        const id = creado.body.id;

        // Llamamos al endpoint DELETE
        const resDelete = await request(app).delete(`/api/tasks/${id}`);

        // Al borrar respondes res.sendStatus(204)
        expect(resDelete.statusCode).toBe(204);

        // Comprobamos que la tarea ya no esté en la lista
        const resGet = await request(app).get("/api/tasks");
        // buscar por id: debe ser undefined (osea, no existe)
        expect(resGet.body.find(t => t.id === id)).toBeUndefined();
    });

    // TEST 5: Errores: 
    // crear una tarea sin descripción
    it(" No debería permitir crear una tarea sin descripción", async () => {
        const res = await request(app)
            .post("/api/tasks")
            .send({ descripcion: "" }); // descripción vacía

        // Esperamos 400, pero el código devuelve 200 -> va a FALLAR
        expect(res.statusCode).toBe(400);
    });

    // TEST 6 Errores: 
    // actualizar una tarea inexistente
    it(" Debería devolver 404 al intentar actualizar una tarea inexistente", async () => {
        const res = await request(app)
            .put("/api/tasks/99999")
            .send({ estado: "completada" });

        // Esperamos 404, pero el código devuelve 200 -> va a FALLAR
        expect(res.statusCode).toBe(404);
    });

});