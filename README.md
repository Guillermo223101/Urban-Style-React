# UrbanStyle — Frontend

Proyecto académico de **Desarrollo FullStack II (DSY1104), DUOC UC**. UrbanStyle es una tienda web de ropa urbana, zapatillas y accesorios. En la tercera evaluación se integró el sitio React con una API desarrollada en Spring Boot y una base de datos MongoDB Atlas.

## Tecnologías

React 19, Vite 8, React Router DOM 7, Bootstrap 5, JavaScript, HTML y CSS. Se utiliza `fetch` para consultar la API REST. El carrito se conserva en `localStorage` con la clave `carritoUrbanStyle`; los datos de sesión se manejan desde el contexto de autenticación con `sessionStorage` y token JWT.

El proyecto incluye pruebas automatizadas mediante **Jasmine, Karma, React Testing Library y mocks**, además de un informe de cobertura generado con Istanbul.

## Funcionalidades desarrolladas

- Inicio con carrusel, categorías, productos destacados y noticias.
- Catálogo conectado a MongoDB por medio de Spring Boot; se verificó la carga de los 20 productos originales, sus imágenes, precios y filtros por categoría.
- Detalle de producto, selección de talla y carrito con modificación de cantidades y cálculo del total.
- Registro de usuarios y login real mediante endpoints del backend.
- Roles **CLIENTE, VENDEDOR y ADMIN**, rutas protegidas y redirección al iniciar sesión.
- CLIENTE: consulta el catálogo y registra pedidos desde el carrito; la confirmación muestra el identificador, estado y total del pedido.
- VENDEDOR: consulta inventario y pedidos con fecha, estado, total y detalle de productos.
- ADMIN: crea, modifica y elimina productos desde el panel administrativo. Las operaciones se realizan mediante API protegida.
- Blog y noticias de la tienda.

**Alcance:** al confirmar un pedido se registra una orden en MongoDB con estado `PENDIENTE`. No se realiza un pago real ni se incorpora una pasarela de cobro.

## Rutas principales

| Ruta | Uso |
| --- | --- |
| `/` | Inicio |
| `/productos` | Catálogo conectado al backend |
| `/productos?categoria=poleras` | Ejemplo de filtro por categoría |
| `/productos/:id` | Detalle del producto |
| `/blogPage` | Noticias |
| `/registro` | Registro de usuario |
| `/login` | Inicio de sesión |
| `/admin` | Panel protegido para ADMIN |
| `/vendedor` | Panel protegido para VENDEDOR |

## Ejecutar el proyecto

1. Levantar primero el backend [UrbanStyleBackend](https://github.com/Guillermo223101/UrbanStyleBackend), con MongoDB Atlas y las variables de entorno configuradas.
2. Clonar este repositorio y entrar a la carpeta **`UrbanStyle/` que contiene `package.json`**. El repositorio tiene una carpeta exterior adicional.
3. Instalar dependencias e iniciar Vite:

   ```bash
   npm install
   npm run dev
   ```

4. Abrir la dirección mostrada por Vite, normalmente `http://localhost:5173`.

En el entorno de desarrollo, los servicios React consumen la API en `http://localhost:8080`. Si cambia ese puerto u origen, deben actualizarse las direcciones en `src/services/`.

## Pruebas y compilación

```bash
npm test
npm run build
```

**Última ejecución verificada, 27 de noviembre de 2026:** **14 de 14 pruebas exitosas** con Chrome Headless (Jasmine/Karma). Se probaron componentes, validaciones y el servicio de pedidos usando respuestas simuladas de `fetch`.

Cobertura del código instrumentado:

| Indicador | Resultado |
| --- | ---: |
| Sentencias | 54,38 % (31/57) |
| Ramas | 50 % (20/40) |
| Funciones | 61,53 % (8/13) |
| Líneas | 54,54 % (30/55) |

Esta cobertura corresponde a los archivos incluidos en la configuración de Istanbul; **no representa toda la aplicación**.

## Organización

```text
UrbanStyle/                  # Carpeta interior con package.json
  src/
    assets/                 # Imágenes y recursos
    components/             # Componentes reutilizables
    context/                # Estado de autenticación
    data/                   # Datos editoriales y adaptación de imágenes
    pages/                  # Inicio, Productos, Login, Registro, Admin y Vendedor
    services/               # Llamadas HTTP a Spring Boot
    test/                   # Pruebas Jasmine/Karma
    utils/                  # Validaciones
    App.jsx                 # Rutas y carrito
  karma.conf.cjs
  package.json
```

## Repositorios y entrega

- Frontend: https://github.com/Guillermo223101/Urban-Style-React — rama principal `main`.
- Backend: https://github.com/Guillermo223101/UrbanStyleBackend — rama principal `main`.

El desarrollo de la Evaluación 3 también se conserva en la rama histórica `evaluacion-3` del frontend.

**Nota:** aplicación académica ejecutada en un entorno local. La autenticación y los roles se verifican en el backend; ocultar enlaces en React no reemplaza la autorización de Spring Security.

# UrbanStyle — Aplicación React

Este directorio contiene la aplicación React de UrbanStyle y su archivo `package.json`.

La documentación general del proyecto, incluidos los pasos de instalación, las rutas y las pruebas, se encuentra en el [README principal del repositorio](../README.md).

Para trabajar localmente:

```bash
npm install
npm run dev
```

Para comprobar la versión actual:

```bash
npm test
npm run build
```

El frontend se comunica con el backend [UrbanStyleBackend](https://github.com/Guillermo223101/UrbanStyleBackend) mediante solicitudes REST.
