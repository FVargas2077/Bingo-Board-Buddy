# Bingo Board Buddy

¡Bienvenido a Bingo Board Buddy! Tu compañero digital todo en uno para gestionar juegos de bingo de manera fácil, rápida y divertida. Esta aplicación web está diseñada tanto para organizadores de eventos como para noches de juego casuales.

## Características Principales

- **Generación de Cartones**: Crea hasta 40 cartones de bingo únicos con un solo clic. También puedes añadir cartones manualmente especificando cada número.
- **Importación y Exportación**: ¿Tienes tus propios cartones? Impórtalos desde un archivo JSON. ¿Quieres guardar tu juego actual? Expórtalo para usarlo más tarde.
- **Panel de Números Cantados**: Lleva un registro visual de todos los números que han sido cantados con un panel interactivo.
- **Patrones de Victoria Flexibles**:
    - **Estándar**: Gana con líneas horizontales, verticales o diagonales.
    - **Formas**: Juega con patrones complejos como `E`, `I`, `S`.
    - **Cartón Lleno**: El clásico "blackout".
    - **Personalizado**: ¡Crea tu propio patrón de victoria! Dibuja la forma que quieras y el sistema la usará para encontrar al ganador.
- **Detección Automática de Ganadores**: El sistema te alerta en tiempo real cuando un cartón resulta ganador.
- **Panel de "Casi Ganadores"**: Aumenta la emoción mostrando los 3 cartones que están más cerca de ganar.
- **Búsqueda Integrada**: Encuentra rápidamente un cartón específico buscando por su ID.
- **Diseño Responsivo y Modo Oscuro**: Disfruta de una experiencia de usuario cómoda en cualquier dispositivo, ya sea de día o de noche.

## Casos de Uso

- **Noches de Juego Familiares**: Organiza una partida de bingo sin la necesidad de imprimir cartones ni usar fichas.
- **Eventos Comunitarios**: Perfecto para bingos en escuelas, iglesias o centros comunitarios. Gestiona múltiples jugadores de forma sencilla.
- **Recaudación de Fondos**: Facilita la logística de eventos de bingo para recaudar fondos, permitiéndote concentrarte en los participantes.
- **Transmisiones en Vivo**: ¿Haces streams? Usa Bingo Board Buddy como una herramienta interactiva para jugar con tu audiencia.

## Instalación y Uso Local

Para ejecutar esta aplicación en tu propia computadora, sigue estos sencillos pasos:

1.  **Clona o descarga el repositorio**
    Si tienes Git, puedes clonar el repositorio. Si no, simplemente descarga el código fuente como un archivo ZIP.

2.  **Abre una terminal**
    Navega hasta la carpeta principal del proyecto donde se encuentra el archivo `package.json`.

3.  **Instala las dependencias**
    Ejecuta el siguiente comando. Esto descargará todas las librerías necesarias para que la aplicación funcione.
    ```bash
    npm install
    ```

4.  **Inicia la aplicación**
    Una vez instaladas las dependencias, inicia el servidor de desarrollo local con este comando:
    ```bash
    npm run dev
    ```

5.  **¡A Jugar!**
    Abre tu navegador web y ve a la dirección que aparece en la terminal (generalmente `http://localhost:9002`). La aplicación estará funcionando y lista para usarse, incluso si no tienes conexión a internet.

---

Desarrollado con Next.js, React y Tailwind CSS. ¡Disfruta del juego!
