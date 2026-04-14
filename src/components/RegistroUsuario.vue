<template>
    <div class="fondo">
        <div class="inicio-sesion">
            <h2>Crear Cuenta en Musicfy</h2>
            <form @submit.prevent="handleRegister">
                <div class="form-group">
                    <label for="username">Nombre de Usuario:</label>
                    <input type="text" id="username" v-model="username" required />
                </div>

                <div class="form-group">
                    <label for="email">Correo Electrónico:</label>
                    <input type="email" id="email" v-model="email" required />
                </div>

                <div class="form-group">
                    <label for="password">Contraseña:</label>
                    <input type="password" id="password" v-model="password" required />
                </div>

                <div class="form-group">
                    <label for="confirmPassword">Confirmar Contraseña:</label>
                    <input type="password" id="confirmPassword" v-model="confirmPassword" required />
                </div>

                <button type="submit">Crear Cuenta</button>
            </form>

            <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
            <p>¿Ya tienes cuenta? <router-link to="/login">Inicia Sesión</router-link></p>
        </div>

        <footer class="pie-pagina">
            <p>&copy; 2025 Producciones ChickenPepe´s. Todos los derechos reservados.</p>
        </footer>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const username = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const errorMessage = ref('');
const loading = ref(false);

function isValidEmail(value) {
    if (!value || typeof value !== 'string') return false;
    const atIndex = value.indexOf('@');
    if (atIndex < 1) return false;
    const domain = value.slice(atIndex + 1);
    const dotIndex = domain.indexOf('.');
    if (dotIndex < 1 || dotIndex === domain.length - 1) return false;
    return true;
}

const handleRegister = async () => {
    try {
        errorMessage.value = '';

        if (!isValidEmail(email.value)) {
            errorMessage.value = 'Correo inválido. Debe contener un @ y un dominio válido.';
            return;
        }

        if (!username.value || username.value.trim().length === 0) {
            errorMessage.value = 'El nombre de usuario es obligatorio.';
            return;
        }

        if (!password.value) {
            errorMessage.value = 'La contraseña es obligatoria.';
            return;
        }

        if (password.value !== confirmPassword.value) {
            errorMessage.value = 'Las contraseñas no coinciden.';
            return;
        }

        loading.value = true;

        const payload = {
            email: email.value,
            display_name: username.value,
            password: password.value,
        };

        const resp = await fetch('/api/saveProfile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        loading.value = false;

        if (!resp.ok) {
            const err = await resp.json().catch(() => ({}));
            throw new Error(err.message || `Error ${resp.status}`);
        }

        const result = await resp.json();
        if (result.status === 'success') {
            router.push('/login');
            return;
        }

        throw new Error(result.message || 'Error al crear el usuario');
    } catch (err) {
        console.error('Registro error:', err);
        loading.value = false;
        errorMessage.value = err.message || String(err);
    }
};
</script>

<style scoped>
body {
    background-color: var(--background-base);
    color: var(--text-base);
    overflow: hidden;
}

.fondo {
    min-height: 100vh;
    width: 100%;
    background-image: linear-gradient(to bottom, rgb(42, 42, 42), #703700 100%);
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
    text-shadow: 0 0 5px rgba(255, 255, 255, 0.6), 0 0 10px rgba(255, 255, 255, 0.4), 0 0 20px rgba(255, 255, 255, 0.2);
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