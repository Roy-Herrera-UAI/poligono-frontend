# Polígono - Frontend

Catálogo de modelos 3D. Trabajo final de Metodologías y Desarrollo Web.

Hecho con Vite, React, TypeScript, React Router, Redux Toolkit, React Hook Form, Joi y Three.js.

## Pantallas

- `/`: catálogo público, muestra los modelos activos, con vista 3D y descarga
- `/login` y `/register`: ingreso y registro
- `/admin`: alta, edición, baja lógica y baja física. Cada usuario maneja sus modelos y el admin maneja todos

## Requisitos del trabajo final

| Pedido en la guía | Estado | Cómo se resolvió |
|---|---|---|
| Repositorio en GitHub, segmentado en commits | ✅ | Este repositorio. El del backend es [poligono-backend](https://github.com/Roy-Herrera-UAI/poligono-backend) |
| Frontend hosteado en la nube, con su propia URL | ✅ | Vercel: https://poligono-frontend.vercel.app |
| Comunicación con el backend por HTTP | ✅ | Axios contra la API REST (`src/api/client.ts`) |
| Ruta pública con datos del backend | ✅ | `/` muestra el catálogo de modelos activos |
| Ruta pública de login, con validaciones | ✅ | `/login`, con React Hook Form y Joi. También muestra los errores del backend |
| Registro de usuarios | ✅ | `/register`, con sus validaciones |
| Redirección a la página privada al ingresar | ✅ | Lleva a `/admin` |
| Ruta privada, solo con sesión iniciada | ✅ | `/admin`. Sin sesión redirige a `/login` (`src/components/PrivateRoute.tsx`) |
| CRUD con validaciones en la ruta privada | ✅ | Listado, alta, edición, baja lógica (se puede reactivar) y baja física |
| El CRUD afecta la pantalla pública | ✅ | El catálogo se vuelve a pedir al backend cada vez que se entra |
| Modal de confirmación al eliminar | ✅ | Permite cancelar o confirmar (`src/components/ConfirmModal.tsx`) |
| Manejo de estado global | ✅ | Redux Toolkit, con la sesión y los modelos (`src/store`) |
| Logout con redirección al Home | ✅ | Botón "Salir" de la barra de navegación |
