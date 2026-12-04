# Reglas Locales del Proyecto - Organizador Fácil (GoldVersion)

Este archivo contiene las directivas obligatorias de comportamiento para el desarrollo, mantenimiento y edición del código en este proyecto.

## Directiva de Comportamiento de la IA en 3 Pasos

Cualquier agente de IA que trabaje en este proyecto DEBE seguir estrictamente el siguiente flujo de trabajo antes, durante y después de realizar cambios:

1. **Consulta previa obligatoria**: Consulta obligatoriamente los archivos [Analisis_Completo.md](file:///d:/DESAROLLO/EASY_ORGANIZER/Analisis_Completo.md) y [Grafo_OrganizadorFacil.md](file:///d:/DESAROLLO/EASY_ORGANIZER/Grafo_OrganizadorFacil.md) antes de comenzar a programar para no realizar búsquedas a ciegas ni romper la arquitectura.

**Directiva anti‑pereza**: Antes de realizar cualquier cambio a petición del usuario, **DEBES** consultar `repomix-output.xml` para saber exactamente en qué archivo editar. **QUEDA ESTRICTAMENTE PROHIBIDO** analizar los archivos del proyecto uno por uno si `repomix-output.xml` ya existe.
2. **Implementación respetuosa**: Implementa los cambios respetando la arquitectura técnica del proyecto, los patrones de diseño establecidos y el sistema de diseño **Linear / Raycast Studio** (paleta obsidian mate, micro-interacciones sutiles, ergonomía de escritorio de alta densidad y tipografía nítida).
3. **Actualización obligatoria e inmediata**: Actualiza de forma obligatoria e inmediata los archivos [Analisis_Completo.md](file:///d:/Proyectos/DESAROLLO/EASY_ORGANIZER/Analisis_Completo.md) y [Grafo_OrganizadorFacil.md](file:///d:/Proyectos/DESAROLLO/EASY_ORGANIZER/Grafo_OrganizadorFacil.md) al finalizar cualquier edición para reflejar los nuevos cambios.

## Estilo y Tecnologías
- **Backend**: Rust 2021 + Tauri v2 (comandos IPC nativos, Rayon multihilo, walkdir, trash, winreg, aes-gcm).
- **Frontend**: React 18 + TypeScript + Vite 5 + TailwindCSS + Framer Motion + Lucide React.
- **Sistema de Diseño**: **Linear / Raycast Studio** (fondo carbón mate `#090B10`, superficies `#0E121A`, bordes sutiles `border-white/[0.08]`, cero colores neón estridentes, atajos de teclado 1-5).
- **Estructura de Datos**: Serialización JSON en `%APPDATA%/OrganizerPro` (`config.json`, `transactions.json`, `history_movements.json`).
- **Seguridad**: Protección estricta de subcarpetas (`min_depth(1).max_depth(1)` en raíz), borrado seguro a papelera (`trash`), y undo atómico por lote.
