document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.curso-card');
    const detallePopup = document.getElementById('curso-detalle');
    const closeBtn = document.querySelector('.close-btn');
    const detalleTitulo = document.getElementById('detalle-titulo');
    const detalleDescripcion = document.getElementById('detalle-descripcion');
    const detalleEnlace = document.getElementById('detalle-enlace');

    function mostrarDetalle(event) {
        const card = event.currentTarget;

        const titulo = card.getAttribute('data-titulo');
        const descripcion = card.getAttribute('data-descripcion');
        const enlace = card.getAttribute('data-enlace');

        detalleTitulo.textContent = titulo;
        detalleDescripcion.textContent = descripcion;
        detalleEnlace.href = enlace;

        detallePopup.style.display = 'flex'; 
        document.body.style.overflow = 'hidden'; 
    }

    function cerrarDetalle() {
        detallePopup.style.display = 'none';
        document.body.style.overflow = 'unset'; 
    }

    cards.forEach(card => {
        card.addEventListener('click', mostrarDetalle);
    });

    closeBtn.addEventListener('click', cerrarDetalle);
    
    window.addEventListener('click', (event) => {
        if (event.target == detallePopup) {
            cerrarDetalle();
        }
    });
});
