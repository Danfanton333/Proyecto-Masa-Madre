document.addEventListener("DOMContentLoaded", () => {
    const moduleTableBody = document.querySelector("#moduleTable tbody");
    const moduleModal = document.getElementById("moduleModal");
    const moduleForm = document.getElementById("moduleForm");
    const moduleIdInput = document.getElementById("moduleId");
    const moduleNameInput = document.getElementById("moduleName");
    const moduleModalLabel = document.getElementById("moduleModalLabel");
    const openModalBtn = document.querySelector('[data-bs-target="#moduleModal"]');

    async function loadModules() {
        try {
            const response = await fetch(HOST + URL_MODULE);
            if (!response.ok) throw new Error("Error al obtener los módulos");

            const modules = await response.json();
            moduleTableBody.innerHTML = "";

            modules.forEach(module => {
                const row = `
                    <tr>
                        <td>${module.Module_id}</td>
                        <td>${module.Module_name}</td>
                        <td>
                            <button class="btn-action btn-action-view btn-show" data-id="${module.Module_id}"><i class="fas fa-eye"></i></button>
                            <button class="btn-action btn-action-edit btn-edit" data-id="${module.Module_id}" data-bs-toggle="modal" data-bs-target="#moduleModal"><i class="fas fa-edit"></i></button>
                            <button class="btn-action btn-action-delete btn-delete" data-id="${module.Module_id}"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>
                `;
                moduleTableBody.insertAdjacentHTML("beforeend", row);
            });
            document.querySelectorAll(".btn-show").forEach(btn => btn.addEventListener("click", handleShowModule));
            document.querySelectorAll(".btn-edit").forEach(btn => btn.addEventListener("click", handleEditModule));
            document.querySelectorAll(".btn-delete").forEach(btn => btn.addEventListener("click", handleDeleteModule));
        } catch (error) {
            alert("Error al cargar módulos: " + error.message);
        }
    }

    async function handleShowModule(e) {
        const id = e.target.closest("button").dataset.id;
        try {
            const response = await fetch(`${HOST}${URL_MODULE}${id}`);
            if (!response.ok) throw new Error("Error al obtener módulo");

            const module = await response.json();
            alert(`ID: ${module.Module_id}\nNombre del Módulo: ${module.Module_name}`);
        } catch (error) {
            alert("Error al mostrar módulo: " + error.message);
        }
    }

    async function handleEditModule(e) {
        const id = e.target.closest("button").dataset.id;
        try {
            const response = await fetch(`${HOST}${URL_MODULE}${id}`);
            if (!response.ok) throw new Error("Error al obtener módulo");

            const module = await response.json();

            moduleModalLabel.textContent = "Editar Módulo";
            moduleIdInput.value = module.Module_id;
            moduleNameInput.value = module.Module_name;
        } catch (error) {
            alert("Error al cargar módulo: " + error.message);
        }
    }

    async function handleDeleteModule(e) {
        const id = e.target.closest("button").dataset.id;
        if (!confirm("¿Estás seguro de eliminar este módulo?")) return;

        try {
            const response = await fetch(`${HOST}${URL_MODULE}${id}`, { method: "DELETE" });
            if (!response.ok) throw new Error("Error al eliminar módulo");

            loadModules();
        } catch (error) {
            alert("Error al eliminar módulo: " + error.message);
        }
    }

    openModalBtn.addEventListener("click", () => {
        moduleModalLabel.textContent = "Agregar Módulo";
        moduleForm.reset();
        moduleIdInput.value = "";
    });

    moduleForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = moduleIdInput.value;
        const name = moduleNameInput.value.trim();
        
        const method = id ? "PUT" : "POST";
        const url = id ? `${HOST}${URL_MODULE}${id}` : `${HOST}${URL_MODULE}`;

        try {
            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    Module_name: name,
                })
            });

            if (!response.ok) throw new Error("Error al guardar módulo");

            bootstrap.Modal.getInstance(moduleModal).hide();
            loadModules();
        } catch (error) {
            alert("Error al guardar módulo: " + error.message);
        }
    });
    
    loadModules();
});
