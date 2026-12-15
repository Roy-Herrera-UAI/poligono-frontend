# Polígono - Frontend

Catálogo de modelos 3D. Trabajo final de Metodologías y Desarrollo Web.

Hecho con Vite, React, TypeScript, React Router, Redux Toolkit, React Hook Form, Joi y Three.js.

## Cómo correrlo

1. Levantar el backend
2. `npm install`
3. Copiar `.env.example` como `.env`
4. `npm run dev`

## Modelos 3D

Se suben en `.fbx` o `.glb`, de hasta 100 MB. Los polígonos se cuentan leyendo el archivo (en triángulos) y la imagen es opcional: si no hay, se usa una captura del modelo en su pose original. Para que se vean las texturas tienen que estar incluidas en el archivo.

Si el archivo trae animaciones, el visor permite elegir cuál reproducir y pausarla.

## Pantallas

- `/`: catálogo público, muestra los modelos activos, con vista 3D y descarga
- `/login` y `/register`: ingreso y registro
- `/admin`: alta, edición, baja lógica y baja física. Cada usuario maneja sus modelos y el admin maneja todos
