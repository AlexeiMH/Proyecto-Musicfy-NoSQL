import { createRouter, createWebHistory } from "vue-router";

import InicioSesion from '@/components/InicioSesion.vue';
import InicioGeneral from '@/components/InicioGeneral.vue'; // Corregido: IncioGeneral -> InicioGeneral
import RegistroUsuario from '@/components/RegistroUsuario.vue';
import EditarPerfil from '@/components/EditarPerfil.vue';

import Pruebas from '@/components/Pruebas.vue';
import borrador from '@/components/borrador.vue';


const routes = [
  {
    path: "/login",
    name: "login",
    component: InicioSesion,
  },
  {
    path: "/",
    name: "InicioGeneral",
    component: InicioGeneral,
  },
  {
    path: "/registro",
    name: "RegistroUsuario",
    component: RegistroUsuario,
  },
  {
    path: "/editarperfil",
    name: "EditarPerfil",
    component: EditarPerfil,
  },
  {
    path: "/pruebas",
    name: "Pruebas",
    component: Pruebas,
  },
  {
    path: "/borrador",
    name: "Borrador",
    component: borrador,
  },
];

// --- ¡Esta es la parte que faltaba! ---
const router = createRouter({
  history: createWebHistory(), // o solo createWebHistory()
  routes,
});
// ------------------------------------

export default router;