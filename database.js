const DB_NAME = 'gestorcontrasenas';
const DB_VERSION = 1;

function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('registros')) {
        const store = db.createObjectStore('registros', { keyPath: 'id', autoIncrement: true });
        store.createIndex('nombre', 'nombre', { unique: false });
        store.createIndex('fecha', 'fecha', { unique: false });
      }
    };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror = e => reject(e.target.error);
  });
}

async function guardarRegistro(datos) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('registros', 'readwrite');
    const store = tx.objectStore('registros');
    const registro = { ...datos, fecha: new Date().toISOString() };
    const req = store.add(registro);
    req.onsuccess = () => resolve(req.result);
    req.onerror = e => reject(e.target.error);
  });
}

async function obtenerRegistros() {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('registros', 'readonly');
    const store = tx.objectStore('registros');
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = e => reject(e.target.error);
  });
}

async function actualizarRegistro(id, datos) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('registros', 'readwrite');
    const store = tx.objectStore('registros');
    const req = store.put({ ...datos, id, fecha: new Date().toISOString() });
    req.onsuccess = () => resolve(req.result);
    req.onerror = e => reject(e.target.error);
  });
}

async function eliminarRegistro(id) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('registros', 'readwrite');
    const store = tx.objectStore('registros');
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = e => reject(e.target.error);
  });
}

async function buscarRegistroPorNombre(nombre) {
  const registros = await obtenerRegistros();
  return registros.filter(r => r.nombre.toLowerCase().includes(nombre.toLowerCase()));
}

async function obtenerRegistroPorId(id) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('registros', 'readonly');
    const store = tx.objectStore('registros');
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = e => reject(e.target.error);
  });
}
