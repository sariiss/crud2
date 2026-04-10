import { app } from './firebaseConfig.js';
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, where }
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const db = getFirestore(app);
const auth = getAuth(app);

function obtenerConsultaTareas(userId) {
  return query(collection(db, "CBA_Tareas"), where("userId", "==", userId));
}

function obtenerUsuarioActual() {
  const user = auth.currentUser;

  if (!user) {
    alert("Tu sesion no esta lista todavia. Intenta de nuevo en un momento.");
    return null;
  }

  return user;
}

export function iniciarDashboard() {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.href = "index.html";
      return;
    }

    obtenerTareas();
  });
}

export async function crearTarea() {
  const titulo = document.getElementById("titulo").value;
  const estado = document.getElementById("estado").value;
  const user = obtenerUsuarioActual();

  if (!titulo) {
    alert("Escribe una tarea");
    return;
  }

  if (!user) {
    return;
  }

  try {
    await addDoc(collection(db, "CBA_Tareas"), {
      titulo: titulo,
      estado: estado,
      userId: user.uid
    });
  } catch (error) {
    alert("No se pudo guardar la tarea: " + error.message);
    return;
  }

  document.getElementById("titulo").value = "";

  obtenerTareas();
}

export async function obtenerTareas() {
  const user = obtenerUsuarioActual();

  if (!user) {
    return;
  }

  let querySnapshot;

  try {
    querySnapshot = await getDocs(obtenerConsultaTareas(user.uid));
  } catch (error) {
    alert("No se pudieron cargar las tareas: " + error.message);
    return;
  }

  const lista = document.getElementById("listaTareas");
  lista.innerHTML = "";

  const tareas = [];

  querySnapshot.forEach((docu) => {
    const tarea = docu.data();
    tareas.push(tarea);

    lista.innerHTML += `
      <li>
        ${tarea.titulo} - ${tarea.estado}
        <button onclick="eliminarTarea('${docu.id}')">Eliminar</button>
      </li>
    `;
  });

  actualizarContador(tareas);
}

export async function eliminarTarea(id) {
  try {
    await deleteDoc(doc(db, "CBA_Tareas", id));
  } catch (error) {
    alert("No se pudo eliminar la tarea: " + error.message);
    return;
  }

  obtenerTareas();
}

export async function filtrarTareas() {
  const filtro = document.getElementById("filtro").value;
  const user = obtenerUsuarioActual();

  if (!user) {
    return;
  }

  let querySnapshot;

  try {
    querySnapshot = await getDocs(obtenerConsultaTareas(user.uid));
  } catch (error) {
    alert("No se pudieron filtrar las tareas: " + error.message);
    return;
  }

  const lista = document.getElementById("listaTareas");
  lista.innerHTML = "";

  const tareas = [];

  querySnapshot.forEach((docu) => {
    const tarea = docu.data();

    if (filtro === "todas" || tarea.estado === filtro) {
      tareas.push(tarea);

      lista.innerHTML += `
        <li>
          ${tarea.titulo} - ${tarea.estado}
          <button onclick="eliminarTarea('${docu.id}')">Eliminar</button>
        </li>
      `;
    }
  });

  actualizarContador(tareas);
}

function actualizarContador(tareas) {
  const total = tareas.length;
  const completadas = tareas.filter(t => t.estado === "completada").length;

  document.getElementById("contador").innerText =
    `Total: ${total} | Completadas: ${completadas}`;
}
