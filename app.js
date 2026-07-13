document.addEventListener('click', () => {
  document.querySelectorAll('.has-submenu.open').forEach(el => el.classList.remove('open'));
}, { capture: true });

document.querySelectorAll('.menu a').forEach(link => {
  link.addEventListener('click', e => {
    e.stopPropagation();
    const li = link.parentElement;

    if (li.classList.contains('has-submenu')) {
      e.preventDefault();
      li.classList.toggle('open');
      return;
    }

    e.preventDefault();

    if (link.dataset.section === 'salir') {
      window.close();
      setTimeout(() => { window.location.href = 'about:blank'; }, 500);
      return;
    }

    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    const section = document.getElementById(link.dataset.section);
    if (section) section.classList.add('active');

    if (section && !section.querySelector('.btn-regresar')) {
      const btn = document.createElement('button');
      btn.className = 'btn-regresar';
      btn.innerHTML = '⬅️ Regresar';
      btn.addEventListener('click', () => {
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
      });
      section.prepend(btn);
    }

    if (link.dataset.section === 'reporte-completo') {
      cargarReporteCompleto();
    }
  });
});

document.querySelectorAll('.btn-eye').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    if (target.type === 'password') {
      target.type = 'text';
      btn.textContent = '🔒';
    } else {
      target.type = 'password';
      btn.textContent = '👁️';
    }
  });
});

document.getElementById('form-crear').addEventListener('submit', async e => {
  e.preventDefault();
  const nombre = document.getElementById('crear-nombre').value.trim();
  const usuario = document.getElementById('crear-usuario').value.trim();
  const clave = document.getElementById('crear-clave').value.trim();
  const nota = document.getElementById('crear-nota').value.trim();
  const msg = document.getElementById('crear-msg');

  if (!nombre || !usuario || !clave) {
    msg.textContent = 'Nombre, usuario y clave son obligatorios.';
    msg.style.color = '#de350b';
    return;
  }

  await guardarRegistro({ nombre, usuario, clave, nota });
  msg.textContent = '✅ Registro guardado correctamente.';
  msg.style.color = '#00875a';
  e.target.reset();
});

document.getElementById('btn-modificar-buscar').addEventListener('click', async () => {
  const nombre = document.getElementById('modificar-buscar').value.trim();
  const msg = document.getElementById('modificar-buscar-msg');
  const form = document.getElementById('form-modificar');

  if (!nombre) {
    msg.textContent = 'Ingresa un nombre para buscar.';
    msg.style.color = '#de350b';
    return;
  }

  const resultados = await buscarRegistroPorNombre(nombre);
  if (resultados.length === 0) {
    msg.textContent = 'No se encontraron registros.';
    msg.style.color = '#de350b';
    form.classList.add('hidden');
    return;
  }

  if (resultados.length > 1) {
    msg.textContent = `Se encontraron ${resultados.length} registros. Selecciona el primero.`;
    msg.style.color = '#e67e22';
  } else {
    msg.textContent = '';
  }

  const r = resultados[0];
  document.getElementById('modificar-id').value = r.id;
  document.getElementById('modificar-nombre').value = r.nombre;
  document.getElementById('modificar-usuario').value = r.usuario;
  document.getElementById('modificar-clave').value = r.clave;
  document.getElementById('modificar-nota').value = r.nota || '';
  form.classList.remove('hidden');
});

document.getElementById('form-modificar').addEventListener('submit', async e => {
  e.preventDefault();
  const id = Number(document.getElementById('modificar-id').value);
  const nombre = document.getElementById('modificar-nombre').value.trim();
  const usuario = document.getElementById('modificar-usuario').value.trim();
  const clave = document.getElementById('modificar-clave').value.trim();
  const nota = document.getElementById('modificar-nota').value.trim();
  const msg = document.getElementById('modificar-msg');

  if (!nombre || !usuario || !clave) {
    msg.textContent = 'Nombre, usuario y clave son obligatorios.';
    msg.style.color = '#de350b';
    return;
  }

  await actualizarRegistro(id, { nombre, usuario, clave, nota });
  msg.textContent = '✅ Registro actualizado correctamente.';
  msg.style.color = '#00875a';
});

document.getElementById('btn-modificar-cancelar').addEventListener('click', () => {
  document.getElementById('form-modificar').classList.add('hidden');
  document.getElementById('modificar-buscar-msg').textContent = '';
  document.getElementById('modificar-msg').textContent = '';
  document.getElementById('form-modificar').reset();
});

document.getElementById('btn-eliminar-buscar').addEventListener('click', async () => {
  const nombre = document.getElementById('eliminar-buscar').value.trim();
  const msg = document.getElementById('eliminar-buscar-msg');
  const resultado = document.getElementById('eliminar-resultado');

  if (!nombre) {
    msg.textContent = 'Ingresa un nombre para buscar.';
    msg.style.color = '#de350b';
    return;
  }

  const registros = await buscarRegistroPorNombre(nombre);
  if (registros.length === 0) {
    msg.textContent = 'No se encontraron registros.';
    msg.style.color = '#de350b';
    resultado.classList.add('hidden');
    return;
  }

  const r = registros[0];
  msg.textContent = registros.length > 1 ? `Se encontraron ${registros.length}. Se muestra el primero.` : '';
  msg.style.color = '#e67e22';

  document.getElementById('elim-nombre').textContent = r.nombre;
  document.getElementById('elim-usuario').textContent = r.usuario;
  document.getElementById('elim-nota').textContent = r.nota || '-';
  document.getElementById('eliminar-resultado').dataset.id = r.id;
  resultado.classList.remove('hidden');
  document.getElementById('eliminar-msg').textContent = '';
});

document.getElementById('btn-eliminar-confirmar').addEventListener('click', async () => {
  const id = Number(document.getElementById('eliminar-resultado').dataset.id);
  const msg = document.getElementById('eliminar-msg');

  await eliminarRegistro(id);
  msg.textContent = '✅ Registro eliminado correctamente.';
  msg.style.color = '#00875a';
  document.getElementById('eliminar-resultado').classList.add('hidden');
  document.getElementById('eliminar-buscar').value = '';
  document.getElementById('eliminar-buscar-msg').textContent = '';
});

document.getElementById('btn-eliminar-cancelar').addEventListener('click', () => {
  document.getElementById('eliminar-resultado').classList.add('hidden');
  document.getElementById('eliminar-buscar-msg').textContent = '';
  document.getElementById('eliminar-msg').textContent = '';
  document.getElementById('eliminar-buscar').value = '';
});

document.getElementById('btn-reporte-buscar').addEventListener('click', async () => {
  const nombre = document.getElementById('reporte-buscar').value.trim();
  const msg = document.getElementById('reporte-buscar-msg');
  const resultado = document.getElementById('reporte-individual-resultado');

  if (!nombre) {
    msg.textContent = 'Ingresa un nombre para buscar.';
    msg.style.color = '#de350b';
    return;
  }

  const registros = await buscarRegistroPorNombre(nombre);
  if (registros.length === 0) {
    msg.textContent = 'No se encontraron registros.';
    msg.style.color = '#de350b';
    resultado.classList.add('hidden');
    return;
  }

  const r = registros[0];
  msg.textContent = registros.length > 1 ? `Se encontraron ${registros.length}. Se muestra el primero.` : '';
  msg.style.color = '#e67e22';

  document.getElementById('rep-nombre').textContent = r.nombre;
  document.getElementById('rep-usuario').textContent = r.usuario;
  document.getElementById('rep-clave').textContent = r.clave;
  document.getElementById('rep-nota').textContent = r.nota || '-';
  document.getElementById('rep-fecha').textContent = new Date(r.fecha).toLocaleString('es-ES');
  resultado.classList.remove('hidden');
});

async function cargarReporteCompleto() {
  const registros = await obtenerRegistros();
  const tbody = document.getElementById('reporte-table-body');
  const vacio = document.getElementById('reporte-vacio');

  tbody.innerHTML = '';

  if (registros.length === 0) {
    vacio.classList.remove('hidden');
    return;
  }

  vacio.classList.add('hidden');

  registros.sort((a, b) => a.nombre.localeCompare(b.nombre));

  registros.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.nombre}</td>
      <td>${r.usuario}</td>
      <td>${r.clave}</td>
      <td>${r.nota || '-'}</td>
      <td>${new Date(r.fecha).toLocaleDateString('es-ES')}</td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById('btn-reporte-exportar').addEventListener('click', async () => {
  const registros = await obtenerRegistros();
  if (registros.length === 0) return;

  registros.sort((a, b) => a.nombre.localeCompare(b.nombre));

  let texto = '=== REPORTE COMPLETO DE CONTRASEÑAS ===\n';
  texto += `Fecha: ${new Date().toLocaleString('es-ES')}\n`;
  texto += '========================================\n\n';

  registros.forEach((r, i) => {
    texto += `--- Registro #${i + 1} ---\n`;
    texto += `Nombre: ${r.nombre}\n`;
    texto += `Usuario: ${r.usuario}\n`;
    texto += `Clave: ${r.clave}\n`;
    texto += `Nota: ${r.nota || 'N/A'}\n`;
    texto += `Fecha: ${new Date(r.fecha).toLocaleString('es-ES')}\n\n`;
  });

  texto += `Total de registros: ${registros.length}\n`;
  texto += '========================================\n';

  const blob = new Blob([texto], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reporte_contraseñas_${new Date().toISOString().slice(0,10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('btn-reporte-pdf').addEventListener('click', async () => {
  const registros = await obtenerRegistros();
  if (registros.length === 0) return;

  registros.sort((a, b) => a.nombre.localeCompare(b.nombre));

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.text('REPORTE DE CONTRASEÑAS', 105, 15, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text(`Fecha: ${new Date().toLocaleString('es-ES')}`, 105, 22, { align: 'center' });

  let y = 32;

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Nombre', 14, y);
  doc.text('Usuario', 80, y);
  doc.text('Clave', 120, y);
  doc.text('Nota', 155, y);

  y += 2;
  doc.setDrawColor(0);
  doc.line(14, y, 196, y);
  y += 6;

  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);

  registros.forEach((r, i) => {
    if (y > 275) {
      doc.addPage();
      y = 20;
    }

    doc.text(r.nombre.substring(0, 30), 14, y);
    doc.text(r.usuario.substring(0, 18), 80, y);
    doc.text(r.clave.substring(0, 15), 120, y);
    doc.text((r.nota || '-').substring(0, 20), 155, y);
    y += 7;
  });

  y += 4;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(10);
  doc.text(`Total: ${registros.length} registros`, 14, y);

  doc.save(`reporte_contraseñas_${new Date().toISOString().slice(0,10)}.pdf`);
});

document.getElementById('btn-reporte-print').addEventListener('click', async () => {
  const registros = await obtenerRegistros();
  if (registros.length === 0) return;

  registros.sort((a, b) => a.nombre.localeCompare(b.nombre));

  let tabla = '';
  registros.forEach(r => {
    tabla += `<tr>
      <td>${r.nombre}</td>
      <td>${r.usuario}</td>
      <td>${r.clave}</td>
      <td>${r.nota || '-'}</td>
      <td>${new Date(r.fecha).toLocaleDateString('es-ES')}</td>
    </tr>`;
  });

  const ventana = window.open('', '_blank');
  ventana.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Reporte de Contraseñas</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; font-size: 18px; margin-bottom: 4px; }
        p { text-align: center; font-size: 12px; color: #666; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #333; padding: 8px 10px; text-align: left; }
        th { background: #f0f0f0; font-weight: bold; }
        @media print {
          body { padding: 0; }
        }
      </style>
    </head>
    <body>
      <h1>REPORTE DE CONTRASEÑAS</h1>
      <p>Fecha: ${new Date().toLocaleString('es-ES')} | Total: ${registros.length} registros</p>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Usuario</th>
            <th>Clave</th>
            <th>Nota</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>${tabla}</tbody>
      </table>
      <script>window.onload = function() { window.print(); }<\/script>
    </body>
    </html>
  `);
  ventana.document.close();
});
