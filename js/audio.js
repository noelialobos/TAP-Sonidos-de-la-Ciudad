/* Reproductor de música ambiente (solo Inicio) */

function toggleMusic() {

    const audio = document.getElementById("musica");
    const icono = document.getElementById("iconoSonido");

    if (!audio || !icono) return;

    audio.volume = 0.15;

    if (audio.paused) {
        audio.play();
        icono.classList.add("animar");
    } else {
        audio.pause();
        icono.classList.remove("animar");
    }
}
