# Análisis Técnico Completo del Proyecto - Easy Organizer (GoldVersion)

## 1. Visión General del Proyecto
**Easy Organizer (GoldVersion)** es una aplicación de escritorio de alto rendimiento desarrollada en **Tauri v2** (Backend en **Rust** y Frontend Web en **React + TailwindCSS**). La interfaz de usuario utiliza el sistema de diseño **Obsidian Flow** (Fondo `#0B0F17`, Superficie `#111827`, Esmeralda `#10B981`, Cyan `#06B6D4` y navegación lateral por Sidebar).

Su propósito principal es la clasificación y organización inteligente de archivos, detección de duplicados en 3 fases con borrado seguro a la Papelera de Reciclaje, sistema de Undo transaccional por lotes, simulación previa (Dry Run), enrutamiento dinámico a bibliotecas del sistema Windows y gestión multilingüe (i18n).

---

## 2. Arquitectura del Proyecto (Tauri v2: Rust + React)

El proyecto está consolidado de manera 100% nativa bajo la arquitectura Tauri v2:

### A. Backend Nativo en Rust (`src-tauri/`)
- **`Cargo.toml`**: Configuración del paquete y lista de crates de producción (`serde`, `tokio`, `walkdir`, `rayon`, `md-5`, `trash`, `notify`, `winreg`, `aes-gcm`, `sysinfo`, `reqwest`, `chrono`).
- **`tauri.conf.json`**: Configuración de ventana nativa, permisos IPC y bundle distribuible.
- **`src/lib.rs`**: Punto de entrada de la librería backend que registra 13 handlers IPC con `tauri::generate_handler!`.
- **`src/core_utilities.rs`**: Resolución de rutas del sistema Windows (`Documentos`, `Imágenes`, `Vídeos`, `Música`, `Descargas`) vía Registro (`winreg`), persistencia JSON (`config.json`, `transactions.json`, `history.json`) y nombres únicos.
- **`src/file_organizer.rs`**: Algoritmo de clasificación por reglas de patrones (`factura`, `invoice`, `recibo`, `screenshot`) y extensión, modo de simulación previa (*Dry Run*), ejecutor de movimientos atómicos y motor de reversión (*Undo*).
- **`src/duplicates.rs`**: Detector de duplicados en 3 Fases (`walkdir` -> Partial Hash 4KB -> Full MD5 en paralelo con `rayon`) y borrado seguro a la Papelera de Reciclaje (`trash`).
- **`src/data_security.rs`**: Cifrado AES-256-GCM con PBKDF2HMAC y lectura del GUID único de máquina (`MachineGuid`).
- **`src/auth_api.rs`**: Cliente HTTP asíncrono para validación de licencias (`reqwest`).
- **`src/startup_handler.rs`**: Integración con el Registro de Inicio Automático de Windows (`winreg`).
- **`src/commands.rs`**: Implementación de las 13 funciones `#[tauri::command]` expuestas hacia el Frontend.

### B. Frontend Web (`src/`, `package.json`, `vite.config.ts`, `tailwind.config.js`)
- **`src/i18n/index.ts`**: Carga y gestión dinámica de internacionalización (`lang_es.json`, `lang_en.json`, `lang_de.json`, `lang_fr.json`, `lang_pt.json`).
- **`src/services/tauriBridge.ts`**: Servicio TypeScript fuertemente tipado para invocar comandos de Rust mediante `@tauri-apps/api/core`.
- **Componentes Visuales (Obsidian Flow)**:
  - `src/App.tsx`: Contenedor principal y navegación lateral por Sidebar.
  - `src/components/DashboardView.tsx`: Panel principal con zona Drag & Drop, previsualización (*Dry Run*) y ejecución.
  - `src/components/DuplicatesView.tsx`: Escaneo en 3 fases y borrado seguro a la Papelera.
  - `src/components/RulesView.tsx`: Editor visual de reglas inteligentes y extensiones.
  - `src/components/HistoryView.tsx`: Historial de transacciones y botón de Undo atómico por lote.
  - `src/components/SettingsView.tsx`: Preferencias de sistema, modo de destino y visor de HWID.
  - `src/components/SplashScreen.tsx`: Pantalla de inicio animada con secuencia de arranque Obsidian Flow y barra de progreso.
  - `src/components/Toast.tsx`: Notificaciones flotantes animadas.

---

## 3. Stack Tecnológico

| Componente | Tecnología | Función Principal |
| :--- | :--- | :--- |
| **Backend Core** | Rust 2021 | Motor nativo de sistema de archivos, cifrado y concurrencia |
| **Framework App** | Tauri v2 | Enlace IPC ligero y empaquetado nativo de escritorio |
| **Frontend UI** | React 18 + TypeScript | Interfaz reactiva declarativa de alto rendimiento |
| **Estilos & UI** | TailwindCSS | Sistema de diseño **Obsidian Flow** |
| **Bundler Frontend** | Vite 5 | Compilación y bundling ultrarrápido (`tsc && vite build`) |
| **Concurrencia** | `rayon` + `tokio` | Hashing MD5 paralelo en hilos y tareas asíncronas |
| **Borrado Seguro** | `trash` (Rust Crate) | Envío de archivos duplicados a la Papelera de Reciclaje de Windows |
| **Integración SO** | `winreg` (Rust Crate) | Consulta de Registro de Windows (Rutas de Shell, HWID, Autostart) |

---

## 4. Estado de Integridad del Proyecto

1. **Purga Legacy 100% Completada**: Se han eliminado todos los módulos obsoletos de Python (`*.py`, `*.pyw`, `__pycache__`, `ui/`, `themes/`, `build_output/`).
2. **Arquitectura Consolidada**: El proyecto contiene únicamente la estructura nativa y oficial de Tauri v2.
3. **Frontend Bundle OK**: El bundling de producción en `dist/` se genera limpiamente (`tsc && vite build`).
4. **FASE 1 COMPLETADA**: Detección automática en el Dashboard de las 6 carpetas nativas de Windows, botones individuales de "Organizar" por carpeta y botón prominente masivo "⚡ Organizar Todas las Carpetas".
5. **FASE 2 COMPLETADA**: Rediseño visual masivo estilo Obsidian Flow Premium (`backdrop-blur-2xl`, tarjetas vítreas esmeriladas, bordes con resplandor neón esmeralda y cyan).
6. **FASE 3 COMPLETADA**: Integración de `framer-motion` para animaciones fluidas de inicio (SplashScreen), transiciones suaves de deslizamiento entre pestañas y micro-interacciones.
7. **REDISEÑO UX SIMPLIFICADO & MINI-TUTORIALES**:
   - Reubicación del banner de seguridad desde la zona central a la barra superior (**Header**) como un **Badge Interactivo Resplandeciente** (`🛡️ Garantía de Seguridad`) que activa el componente modal [InfoModal.tsx](file:///d:/DESAROLLO/EASY_ORGANIZER/src/components/InfoModal.tsx).
   - Incorporación de **Info-Chips Contextuales** (Mini-Tutoriales) en Dashboard, Duplicados e Historial para orientar al usuario en cada acción de forma limpia y elegante sin ocupar espacio excesivo.
8. **ESCANEO Y PROTECCIÓN DE SUBCARPETAS (Raíz Exclusiva)**:
   - Se ajustó el motor en Rust (`file_organizer.rs` con `min_depth(1).max_depth(1)`) para clasificar **única y exclusivamente los archivos sueltos en la raíz** de cada carpeta (`Descargas`, `Documentos`, `Escritorio`, `Imágenes`, `Vídeos`, `Música`).
   - **Subcarpetas protegidas 100%**: Si el usuario tiene carpetas creadas previamente (ej: `"xxx"`), la aplicación **NUNCA entra en ellas ni las modifica**, respetando la estructura del usuario.
9. **Binario Nativo .exe OK**: Compilados exitosamente en `release`:
   - Standalone: `src-tauri/target/release/easy-organizer.exe`
   - Instalador NSIS Setup: `src-tauri/target/release/bundle/nsis/EasyOrganizer_2.0.0_x64-setup.exe`
   - Instalador MSI: `src-tauri/target/release/bundle/msi/EasyOrganizer_2.0.0_x64_en-US.msi`
10. **FASE 4 COMPLETADA (Rediseño Estilo Linear / Raycast Studio & Mejoras de UX)**:
    - **Estética de Lujo Studio**: Eliminación de saturaciones y bordes de neón estridentes. Paleta carbón y titanio mate (`#090B10`, `#0E121A`), bordes sutiles ultra-finos (`border-white/[0.08]`) y tipografía nítida con renderizado antialiased.
    - **Header & Sidebar Compactos**: Reducción ergonómica del Header a 56px (`h-14`) con breadcrumbs integrados. Sidebar con insignias de atajos de teclado del 1 al 5.
    - **Navegación por Atajos de Teclado**: Soporte global para alternar entre las 5 vistas usando las teclas numéricas `1` a `5`.
    - **Explorador Nativo de Carpetas**: Incorporación del comando `pick_folder_cmd` y botón nativo "Examinar..." con selector nativo de Windows tanto en Dashboard como en Duplicados.
    - **Chips de Acceso Rápido en Duplicados**: Selección inmediata con 1 clic de Descargas, Documentos, Escritorio, Imágenes, Vídeos y Música.
    - **Previsualización Interactiva (Dry Run)**: Tabla densa con filtros de categorías, detalle de origen/destino y eliminación del efecto secundario que creaba carpetas vacías antes de confirmar.
    - **SplashScreen y Modales Refinados**: Animación de inicio minimalista y de alta gama sin saturación visual.
11. **FASE 5 COMPLETADA (Monitoreo Inteligente en Tiempo Real, Detección de Duplicados Idénticos y Reglas Avanzadas)**:
    - **Monitoreo en 2 Fases (Barrido Inicial + Ingestión Continua)**: Al encender el interruptor general, el monitor realiza un barrido inicial seguro sobre las 6 carpetas principales (`Descargas`, `Documentos`, `Escritorio`, `Imágenes`, `Vídeos`, `Música`). A partir de ese momento, la escucha en segundo plano se enfoca de forma continua y exclusiva en `Descargas` (el punto de entrada activo), evitando bucles de re-escaneo sobre las bibliotecas de destino.
    - **Ventana de Estabilización de 15 Segundos**: Tanto el ciclo del monitor como la verificación `is_file_safe_to_move` operan con un margen de reposo de 15 segundos sobre la última modificación del archivo, garantizando que descargas pesadas o buffers de navegadores finalicen completamente antes de cualquier movimiento.
    - **Gestión Inteligente de Duplicados Idénticos (Sin Sufijos Redundantes)**: Comparación trifactorial de nombre de archivo + extensión + tamaño exacto en bytes (`s_meta.len() == t_meta.len()`). Si el archivo entrante ya existe en el destino con idéntico tamaño, se clasifica como duplicado idéntico (`is_duplicate: true`) y se envía a la Papelera de Reciclaje de Windows mediante `trash::delete`, evitando copias duplicadas del tipo `archivo_1_1(1).ext`. Si el tamaño difiere, se preserva con la convención estándar `Nombre (1).ext`.
    - **Reglas con Múltiples Palabras Clave y Selector de Carpetas**: El editor de reglas soporta palabras clave separadas por comas (ej. `tarea, examen, universidad`) y cuenta con selector nativo de carpetas (`pick_folder_cmd`) para asignar carpetas personalizadas en cualquier ruta del disco.
    - **Notificaciones Agrupadas Inteligentes (Batching)**: La emisión de eventos `"monitor-activity"` y la ejecución manual diferencian automáticamente entre 1 archivo movido (mostrando nombre específico y destino) y múltiples archivos movidos (mostrando resumen consolidado), evitando saturar al usuario con decenas de toasts simultáneos.
