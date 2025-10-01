document.addEventListener("DOMContentLoaded", () => {
  let currentIndex = 0;
  let images = [];
    let sliderInterval;

  async function loadCardHome() {
    try {
      showLoader();
      const response = await fetch(HOST + URL_IMAGE);
      if (!response.ok) throw new Error("Error al obtener imagenes");
  const allImages = await response.json();
  // Filtrar solo las imágenes del módulo de historias de vida
  images = allImages.filter(img => img.Module_fk === 3);
      hideLoader();
      renderSlider();
    } catch (error) {
      hideLoader();
      alert("Error al cargar imagenes: " + error.message);
    }
  // Loader animado
  function showLoader() {
    const objContainerCard = document.getElementById("card-home-row");
    objContainerCard.innerHTML = '<div class="card-loader"></div>';
  }
  function hideLoader() {
    const objContainerCard = document.getElementById("card-home-row");
    objContainerCard.innerHTML = "";
  }
  }

  function renderSlider() {
  // Limpiar intervalo anterior para evitar duplicados
  if (sliderInterval) clearInterval(sliderInterval);
    const objContainerCard = document.getElementById("card-home-row");
    objContainerCard.classList.add("fade-out");
    setTimeout(() => {
      objContainerCard.innerHTML = "";
      let card = "<div class='row w-100 justify-content-center'>";
      // Mostrar máximo tres imágenes
      for (let i = currentIndex; i < Math.min(currentIndex + 3, images.length); i++) {
        const imagenes = images[i];
        card += `
          <div class=\"col-md-4 mb-4 d-flex\">
            <div class=\"card h-100 w-100\">
              <div style=\"height:100%; width:100%; display:flex; align-items:center; justify-content:center;\">
                <img src=\"${imagenes.Img_route}\" alt=\"Imagen del poder\" style=\"object-fit:cover; width:100%; height:100%; border-radius:0.25rem;\">
              </div>
            </div>
          </div>
        `;
      }
      card += "</div>";
      objContainerCard.innerHTML = card;
      objContainerCard.classList.remove("fade-out");
      objContainerCard.classList.add("fade-in");
      setTimeout(() => {
        objContainerCard.classList.remove("fade-in");
      }, 400);
    }, 200);
    renderSliderControls();
  }

  function renderSliderControls() {
    const objContainerCard = document.getElementById("card-home-row");
    // Eliminar controles previos si existen
    const prevControls = document.getElementById("slider-controls");
    if (prevControls) {
      prevControls.remove();
    }
    // Agregar controles solo si hay más de 3 imágenes
    if (images.length > 3) {
      const controls = document.createElement("div");
      controls.className = "slider-controls d-flex justify-content-center w-100 mb-3";
      controls.id = "slider-controls";
      controls.innerHTML = `
        <button id=\"slider-prev\" class=\"btn\"><span style='font-size:1.3em;'>&#8592;</span> <span>Anterior</span></button>
        <button id=\"slider-next\" class=\"btn\"><span>Siguiente</span> <span style='font-size:1.3em;'>&#8594;</span></button>
      `;
      objContainerCard.parentElement.insertBefore(controls, objContainerCard);

      document.getElementById("slider-prev").onclick = () => {
        if (currentIndex > 0) {
          currentIndex -= 3;
        } else {
          // Si está al inicio, ir al último grupo completo
          const remainder = images.length % 3;
          currentIndex = remainder === 0 ? images.length - 3 : images.length - remainder;
        }
        renderSlider();
      };
      document.getElementById("slider-next").onclick = () => {
        if (currentIndex + 3 < images.length) {
          currentIndex += 3;
        } else {
          // Si está al final, volver al inicio
          currentIndex = 0;
        }
        renderSlider();
      };
    }
  }

  loadCardHome();

  // Slider automático
  function startAutoSlider() {
    // Slider automático desactivado
  }

  // Iniciar el slider automático después de cargar las imágenes
});
// const cardHtml = createModuleCard({img: '/ruta/imagen.jpg'}, 'recetas');
// document.getElementById('module-card-row').innerHTML += cardHtml;
