[CONTEXTO Y ROL]
Eres un desarrollador Frontend Senior. Vas a construir el frontend completo de HIFA Colombia, un marketplace descentralizado de hongos Orellanas. El backend ya existe: PocketBase corriendo en Docker. No hay pasarela de pagos — las compras se gestionan redirigiendo al usuario a WhatsApp dinámico con el productor.

El branding completo está en `src/assets/branding.png`. Los logos están disponibles en dos versiones: `logo-color.png` y `logo-blanco.png` dentro de la misma carpeta `assets/`.

[TAREA CONCRETA]
Genera la estructura completa del frontend con los siguientes entregables:

1. `app.routes.ts` — definición completa de rutas públicas y privadas con guards
2. `pocketbase.service.ts` — servicio central de integración con el SDK oficial de PocketBase
3. `marketplace.component.ts` + template — catálogo con filtros dinámicos por Categoría, Departamento y Municipio
4. `product-detail.component.ts` + template — ficha de producto con botón de contacto WhatsApp dinámico
5. `producer-dashboard.component.ts` + template — CRUD completo de productos para el fungicultor autenticado

[ESPECIFICACIONES TÉCNICAS]

**Stack obligatorio:**
- Angular 17+ con Standalone Components, flujo de control nativo (`@if`, `@for`), Angular Signals para estado reactivo
- Tailwind CSS para todos los estilos — paleta orgánica (tonos tierra, verdes, crema)
- SDK oficial `pocketbase` para JavaScript
- `environment.ts` con `pocketBaseUrl: 'http://localhost:8090'` como base configurable

**Paleta de colores:**
- Fondo: `#F2EDE6` (lino cálido) → token `hifa-cream`
- Principal: `#3B2A1A` (tierra oscura) → token `hifa-indigo`
- Acento: `#9B8FAE` (lila grisáceo — color de la orellana fresca) → tokens `hifa-blue` y `hifa-gold`
- Secundario: `#5E6E4E` (musgo) → token `hifa-magenta`
- Neutro: `#C4BAB0` (gris cálido) → token `hifa-muted`
- Overlay oscuro: `#261A0F` → token `hifa-navy`

**Tipografía:**
- Títulos y headings: **Bodoni Moda Bold** (weight 700+, única fuente para `font-display` / `heading-display`) — cargada desde Google Fonts
- Cuerpo de texto: Inter
- No usar Playfair Display, Calistoga, Literata ni ninguna otra fuente para títulos

**Animaciones — Emil Kowalski:**
Usa las técnicas y patrones de animación de Emil Kowalski (springs, transiciones fluidas, micro-interacciones con intención). Aplica especialmente en: navegación entre rutas, aparición de tarjetas de producto, hover states, modales y feedback de formularios.

**Diseño — Taste Skills:**
Aplica todas las Taste skills de diseño: jerarquía visual clara, espaciado generoso, tipografía con intención, contraste accesible, componentes que respiran. El diseño debe sentirse editorial y orgánico, no genérico. Inspírate en el branding extraído de `assets/branding.png` — toma la paleta, estilo tipográfico y carácter visual como referencia para todos los componentes.

**Rutas públicas:**
- `/` — Home: Hero con buscador por departamento/municipio + 3 bloques de evangelización + últimos 3 posts del blog
- `/marketplace` — catálogo con filtros dinámicos
- `/marketplace/producto/:id` — ficha detalle con botón WhatsApp
- `/productores` — directorio filtrable
- `/productores/:id` — perfil del productor + carrusel de productos asociados
- `/blog` — dos pestañas: "Consumidor" (recetas/beneficios) y "Fungicultor" (tutoriales técnicos)
- `/login` y `/registro` — formularios de acceso para productores

**Rutas privadas (con Auth Guards):**
- `/admin/super` — Dashboard SuperAdmin: métricas globales, moderación/aprobación de cuentas y productos (`is_approved`), gestión del blog
- `/admin/productor` — Dashboard Fungicultor: formulario "Mi Perfil" + CRUD de productos con actualización semanal de stock

**PocketBaseService debe incluir:**
1. Autenticación: `collection('users').authWithPassword(...)`
2. Consultas con filtros y expansión de relaciones (`expand: 'productor'`)
3. Método para que el SuperAdmin cambie el flag `is_approved` en productores y productos

**Lógica WhatsApp (función obligatoria en product-detail):**
```typescript
getWhatsAppLink(telefono: string, nombreProductor: string, nombreProducto: string): string {
  const texto = encodeURIComponent(
    `Hola ${nombreProductor}, vi tu producto ${nombreProducto} en HIFA Colombia y me interesa coordinar la compra.`
  );
  return `https://wa.me/${telefono}?text=${texto}`;
}
```

[CRITERIOS DE CALIDAD]
- El código debe compilar sin errores en Angular 17+
- Los componentes son totalmente standalone (sin NgModules)
- Signals usados donde haya estado reactivo (listados, usuario autenticado, filtros)
- Tailwind sin clases personalizadas innecesarias — solo utilities
- Animaciones con propósito, no decorativas
- El diseño refleja el branding de `assets/branding.png` — no debe verse genérico
- Responsive: mobile-first, funcional en 375px hasta 1440px
- Los guards de ruta redirigen correctamente a `/login` si no hay sesión activa

[FORMATO DE RESPUESTA]
Entrega cada archivo en bloques de código separados, con el path completo como título. Comenta el código donde la lógica no sea obvia. No generes explicaciones extensas fuera del código — el código debe hablar por sí mismo.

[VERIFICACIÓN FINAL]
Antes de entregar, confirma que: (1) todas las rutas tienen su componente correspondiente, (2) el servicio cubre los tres métodos requeridos, (3) la función WhatsApp está implementada y vinculada al template, (4) los guards protegen correctamente `/admin/*`.
