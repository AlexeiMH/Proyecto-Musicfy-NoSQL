<template>
    <div class="fondo">
        <div class="inicio-sesion">
            <h2>Inicia Sesión en Musicfy</h2>
            <form @submit.prevent="handleLogin">
                <div class="form-group">
                    <label for="email">Email:</label>
                    <input type="text" id="email" v-model="email" required />
                </div>
                <div class="form-group">
                    <label for="password">Contraseña:</label>
                    <input type="password" id="password" v-model="password" required />
                </div>
                <button type="submit">Ingresar</button>
            </form>
            <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

            <p>
                ¿No tienes cuenta? <router-link to="/registro">Regístrate</router-link>
            </p>
        </div>

        <footer class="pie-pagina">
            <p>&copy; 2025 Producciones ChickenPepe´s. Todos los derechos reservados.</p>
        </footer>

    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
// Usaremos fetch directo al endpoint /api/login en lugar de importar getProfiles

// Instancia del router para redirigir al usuario
const router = useRouter();

// Estado reactivo
const email = ref('');
const password = ref('');
const errorMessage = ref('');

// Método de login
const handleLogin = async () => {
    try {
        errorMessage.value = '';

        const payload = { email: email.value, password: password.value };

        const resp = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const data = await resp.json();

        if (!resp.ok) {
            errorMessage.value = data.message || 'Error en el login';
            return;
        }

        // data.userProfile debe contener el usuario con _id
        const user = data.userProfile;
        if (!user || !user._id) {
            errorMessage.value = 'Respuesta inválida del servidor';
            return;
        }

        // Guardar _id del usuario en localStorage para persistencia entre vistas
        try {
            localStorage.setItem('musicfy_user_id', user._id);
            console.log('Usuario guardado en localStorage:', user._id);
        } catch (storErr) {
            console.warn('No se pudo guardar en localStorage:', storErr);
        }

        router.push('/');

    } catch (error) {
        console.error('Error en el inicio de sesión:', error);
        errorMessage.value = 'Error al conectar con el servidor. Por favor, inténtalo de nuevo.';
    }
};
</script>

<style scoped>
/* Tus estilos permanecen exactamente iguales */
body {
    background-color: var(--background-base);
    color: var(--text-base);
    overflow: hidden;
}

.fondo {
    min-height: 100vh;
    width: 100%;
    background-image: linear-gradient(to bottom,
            rgb(42, 42, 42),
            #703700 100%);
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: 'Franklin Gothic', sans-serif;
}

.inicio-sesion {
    max-width: 400px;
    width: 90%;
    margin: 0 auto;
    padding: 20px;
    border: 1px solid #f4f3f3;
    border-radius: 12px;
    background-color: rgba(0, 0, 0, 0.8);
    color: whitesmoke;
    text-align: center;
}

h2 {
    margin-bottom: 20px;
    font-weight: bold;
    text-shadow:
        0 0 5px rgba(255, 255, 255, 0.6),
        0 0 10px rgba(255, 255, 255, 0.4),
        0 0 20px rgba(255, 255, 255, 0.2);
}

.form-group {
    margin-bottom: 20px;
    text-align: center;
}

.form-group label {
    display: block;
    margin-bottom: 8px;
    text-transform: uppercase;
    font-size: 14px;
    color: #ffffff;
}

.form-group input {
    width: 100%;
    padding: 12px;
    background-color: #1e1e1e;
    border: 2px solid #b8860b;
    border-radius: 8px;
    color: #ffffff;
    box-sizing: border-box;
    text-align: center;
}

button {
    width: 100%;
    padding: 12px;
    background-color: #b8860b;
    color: white;
    border: none;
    border-radius: 18px;
    cursor: pointer;
    text-transform: uppercase;
    font-weight: bold;
}

button:hover {
    background-color: #daa520;
}

.error {
    color: red;
    margin-top: 15px;
}

.pie-pagina {
    background-color: #1e1e1e;
    color: #ffffff;
    text-align: center;
    padding: 12px 0;
    position: fixed;
    bottom: 0;
    width: 100%;
}
</style>