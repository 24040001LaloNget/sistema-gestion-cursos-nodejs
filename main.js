(async function () {
  const grid = document.getElementById("gridCursos");
  if (!grid) return;

  const res = await fetch("/api/cursos");
  const data = await res.json();

  const cursos = data.cursos || [];
  document.getElementById("contador").textContent = `${cursos.length} curso(s)`;

  grid.innerHTML = cursos.map(c => `
    <div class="col-md-6 col-lg-4">
      <div class="card h-100 shadow-sm rounded-4 card-hover">
        <div class="card-body">
          <div class="badge bg-dark mb-2">${c.materia}</div>
          <h3 class="h5 fw-bold">${c.nombre}</h3>
          <p class="text-muted small">${c.descripcion}</p>
          <div class="d-flex justify-content-between small">
            <span><b>Maestro:</b> ${c.maestro}</span>
            <span><b>$</b>${Number(c.precio).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  `).join("");
})();