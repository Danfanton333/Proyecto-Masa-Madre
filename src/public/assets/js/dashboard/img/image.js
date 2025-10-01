document.addEventListener("DOMContentLoaded", () => {
  const imageTableBody = document.getElementById("imageTableBody");
  const imageForm = document.getElementById("imageForm");
  const moduleSelect = document.getElementById("moduleSelect");

  async function fetchImages() {
    try {
      const res = await fetch(`${HOST}${URL_IMAGE}`);
      
      if (!res.ok) {
        throw new Error('Error al cargar las imágenes');
      }
      
      const images = await res.json();

      imageTableBody.innerHTML = "";
      images.forEach((img, index) => {
        const row = document.createElement("tr");
        // Asegura que la ruta sea absoluta
        const imgSrc = img.Img_route.startsWith('http') ? img.Img_route : `${HOST}${img.Img_route}`;
        row.innerHTML = `
          <td>${index + 1}</td>
          <td>${img.Img_name}</td>
          <td>
            <img src="${imgSrc}" alt="${img.Img_name}" style="max-height: 80px;" onerror="this.onerror=null; this.src='${HOST}/assets/img/default-image.jpg';">
          </td>
          <td>${img.Module_name || 'Sin módulo'}</td>
          <td>
            <button class="btn-action btn-action-view show-btn" data-id="${img.Img_id}"><i class="fas fa-eye"></i></button>
            <button class="btn-action btn-action-edit edit-btn" data-id="${img.Img_id}"><i class="fas fa-edit"></i></button>
            <button class="btn-action btn-action-delete delete-btn" data-id="${img.Img_id}"><i class="fas fa-trash"></i></button>
          </td>
        `;
        imageTableBody.appendChild(row);
      });

      bindImageActions();
    } catch (error) {
      console.error('Error al cargar imágenes:', error);
      alert('Error al cargar las imágenes: ' + error.message);
    }
  }

  function bindImageActions() {
    document.querySelectorAll(".show-btn").forEach((btn) => {
      btn.addEventListener("click", handleShowImage);
    });
    document.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", handleEditImage);
    });
    document.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", handleDeleteImage);
    });
  }

  imageForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
      // Crear FormData manualmente para evitar duplicados
      const formData = new FormData();
      const imageId = document.getElementById("imageId").value;
      const imageName = document.getElementById("imageName").value;
      const fileInput = document.getElementById("imageFile");
      
      formData.append("imageName", imageName);
      
      if (fileInput.files && fileInput.files.length > 0) {
        formData.append("file", fileInput.files[0]);
      }

      const moduleFk = document.getElementById("moduleSelect").value;
      formData.append("moduleFk", moduleFk);

      // Validar que se haya seleccionado un archivo al crear
      if (!imageId && (!fileInput.files || fileInput.files.length === 0)) {
        alert("Por favor selecciona un archivo para subir.");
        return;
      }

      const url = imageId
        ? `${HOST}${URL_IMAGE}/${imageId}`
        : `${HOST}${URL_IMAGE}`;

      const method = imageId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: formData,
      });

      if (res.ok) {
        alert(imageId ? "Imagen actualizada correctamente." : "Imagen subida correctamente.");
        imageForm.reset();
        document.getElementById("imageId").value = "";
        document.getElementById("imageModalLabel").textContent = "Subir Imagen";
        const modal = bootstrap.Modal.getInstance(document.getElementById("imageModal"));
        modal.hide();
        fetchImages();
      } else {
        const data = await res.json();
        alert("Error al subir/actualizar la imagen: " + (data.message || data.error));
      }
    } catch (error) {
      console.error('Error en el formulario:', error);
      alert("Error al procesar la imagen: " + error.message);
    }
  });

  async function handleShowImage(e) {
    const id = e.target.closest("button").getAttribute("data-id");
    const res = await fetch(`${HOST}${URL_IMAGE}/${id}`);
    
    if (!res.ok) {
      alert("Error al obtener los detalles de la imagen");
      return;
    }
    
    const img = await res.json();
    alert(`Detalles:\nID: ${img.Img_id}\nNombre: ${img.Img_name}\nRuta: ${img.Img_route}\nMódulo: ${img.Module_name || 'Sin módulo'}`);
  }

  async function handleEditImage(e) {
    const id = e.target.closest("button").getAttribute("data-id");
    const res = await fetch(`${HOST}${URL_IMAGE}/${id}`);
    
    if (!res.ok) {
      alert("Error al obtener los datos de la imagen");
      return;
    }
    
    const img = await res.json();

    document.getElementById("imageId").value = img.Img_id;
    document.getElementById("imageName").value = img.Img_name;
    
    // Establecer el módulo seleccionado si existe
    if (img.Module_fk) {
      document.getElementById("moduleSelect").value = img.Module_fk;
    }
    
    document.getElementById("imageModalLabel").textContent = "Editar Imagen";
    const modal = new bootstrap.Modal(document.getElementById("imageModal"));
    modal.show();
  }

  async function handleDeleteImage(e) {
    const id = e.target.closest("button").getAttribute("data-id");
    if (!confirm("¿Estás seguro de eliminar esta imagen?")) return;
    
    const res = await fetch(`${HOST}${URL_IMAGE}/${id}`, { method: "DELETE" });
    
    if (res.ok) {
      alert("Imagen eliminada correctamente.");
      fetchImages();
    } else {
      const error = await res.json();
      alert("Error al eliminar la imagen: " + (error.message || error.error));
    }
  }

  async function loadModules() {
        try {
            const response = await fetch(`${HOST}${URL_MODULE}`);
            if (!response.ok) throw new Error("Error al cargar módulos");

            const modules = await response.json();
            moduleSelect.innerHTML = '<option value="">Seleccione un módulo</option>';

            modules.forEach(module => {
                const option = document.createElement("option");
                option.value = module.Module_id;
                option.textContent = module.Module_name;
                moduleSelect.appendChild(option);
            });
        } catch (error) {
            alert("Error al cargar módulos: " + error.message);
        }
    }
  fetchImages();
  loadModules();
});
