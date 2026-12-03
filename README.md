# AeroRamp 3D — Simulador Operacional

Prototipo interactivo 3D desarrollado en JavaScript con **p5.js** y **WebGL** para la supervisión espacial de equipos de apoyo terrestre (GSE) alrededor de un Airbus A320neo en plataforma aeroportuaria. Permite detectar en tiempo real invasiones al Área de Restricción de Equipos (ERA) sin depender de ejecutables locales.

## Estructura del Repositorio

    AeroRamp-3D/
    ├── index.html      # Contenedor HTML5, carga de p5.js v1.9.0 y capas DOM (#hud, #panel-inspector)
    ├── sketch.js       # Motor gráfico WebGL, cinemática vectorial, colisión elíptica y mallas procedurales
    └── README.md       # Documentación técnica y manual rápido de ejecución

## Requisitos y Ejecución

* **Navegadores compatibles:** Google Chrome, Microsoft Edge o Mozilla Firefox con soporte WebGL habilitado.
* **Dependencias:** `p5.js v1.9.0` cargada vía CDN en `index.html` (no requiere instalación de paquetes ni servidores locales).
* **Ejecución local:** Clonar el repositorio (`git clone https://github.com/NeoJAF/AeroRamp-3D.git`) y abrir `index.html` directamente en el navegador.

## Controles de Interacción

| Entrada | Acción en el simulador |
| :--- | :--- |
| **Clic izquierdo sobre equipo** | Selecciona la unidad GSE mediante proyección matricial 3D a 2D |
| **Teclas `1` a `4`** | Alterna el control entre Tractor, Faja, Escalera y Planta GPU |
| **Flechas direccionales** | Desplaza el vehículo activo sobre su eje local (`+Z` frontal) |
| **Teclas `Q` / `E`** | Rota el vehículo activo sobre su eje vertical (`Y`) |
| **Clic izquierdo + arrastrar** | Orbita la cámara 360° alrededor de la aeronave |
| **Rueda / Clic derecho + arrastrar** | Controla el zoom y desplazamiento lateral de cámara |
| **Tecla `R`** | Restablece la posición panorámica inicial de la cámara |

## Arquitectura Gráfica Implementada

1. **Modelado Procedural Jerárquico:** Construcción de la aeronave y cuatro vehículos GSE mediante primitivas paramétricas y transformaciones encadenadas (`push()` / `pop()`), incorporando generadores propios (`cilindroTruncado` y `dibujarSuperficieAlar`).
2. **Detección Analítica de Colisiones (`evaluarColisionERA`):** Evaluación en tiempo constante $O(1)$ mediante la ecuación canónica de la elipse ($\frac{x^2}{9.8^2} + \frac{z^2}{17.5^2} \le 1$) para disparar alertas visuales en el anillo perimetral y el HUD.
3. **Selección por Raycasting Matricial (`registrarProyeccion2D`):** Transformación manual de coordenadas locales a espacio de pantalla multiplicando `_renderer.uMVMatrix` por `_renderer.uPMatrix` y normalizando a coordenadas NDC.

## Autor y Contexto Académico

* **Estudiante:** Josmet Josokishy Atalaya Fajardo
* **Curso:** Computación Gráfica y Visual (COMP1401A) — Universidad Privada del Norte (UPN), 2026# AeroRamp-3D
