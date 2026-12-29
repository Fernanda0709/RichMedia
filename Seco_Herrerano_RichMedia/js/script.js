/*enlace CTA*/
const CTA_URL = "https://www.instagram.com/secoherrerano/?hl=es-la";

const MENSAJES = [
    "Arrastra el Seco Herrerano al vaso",
    "Ahora la crema de coco",
    "Agrega el jugo de piña",
    "Ponle hielo",
    "Decora tu cóctel",
    "¡Tu Seco Colada está lista!"
];

$(function () {
    const $stage = $("#stage");
    const $zona = $("#zona");
    let escala = 1;
    let paso = 0;        // ingredientes ya incorporados
    let arrastre = null; // ingrediente que se estan moviendo

    /* ---------- Escalado ---------- */
    function escalar() {
        escala = Math.min(window.innerWidth / 640, window.innerHeight / 960);
        $stage.css("transform", "translate(-50%, -50%) scale(" + escala + ")");
    }
    $(window).on("resize", escalar);
    escalar();

    /* ---------- Arrastrar y soltar (mouse y touch) ---------- */
    $(".ingrediente").on("pointerdown", function (e) {
        if (arrastre || e.button > 0) return;
        e.preventDefault();
        this.setPointerCapture(e.pointerId);
        arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY };
        $(this).removeClass("volver error").addClass("arrastrando");
        $zona.addClass("disponible");
    });

    $(".ingrediente").on("pointermove", function (e) {
        if (!arrastre || e.pointerId !== arrastre.id) return;
        const dx = (e.clientX - arrastre.x) / escala;
        const dy = (e.clientY - arrastre.y) / escala;
        $(this).css("transform", "translate(" + dx + "px," + dy + "px)");
        $zona.toggleClass("encima", dentroDeZona(e));
    });

    $(".ingrediente").on("pointerup pointercancel", function (e) {
        if (!arrastre || e.pointerId !== arrastre.id) return;
        const $item = $(this);
        const soltado = e.type === "pointerup" && dentroDeZona(e);
        arrastre = null;
        $item.removeClass("arrastrando");
        $zona.removeClass("disponible encima");

        if (soltado && esCorrecto($item)) {
            incorporar($item);
            return;
        }
        regresar($item);
        if (soltado) avisarOrden($item);
    });

    function dentroDeZona(e) {
        const r = $zona[0].getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right &&
            e.clientY >= r.top && e.clientY <= r.bottom;
    }

    function regresar($item) {
        $item.addClass("volver").css("transform", "");
    }

    /* ---------- validacion del orden ---------- */
    function esCorrecto($item) {
        return Number($item.data("paso")) === paso + 1;
    }

    function avisarOrden($item) {
        $("#mensaje").text("Aún no. " + MENSAJES[paso]);
        setTimeout(function () { $item.removeClass("volver").addClass("error"); }, 350);
    }

    /* ---------- actualizacion del vaso ---------- */
    function incorporar($item) {
        paso++;
        $item.removeClass("siguiente").addClass("usado");
        $(".capa").removeClass("activa").eq(paso).addClass("activa");
        animarVaso();
        guiar();
        if (paso === 5) finalizar();
    }

    function guiar() {
        $("#mensaje").text(MENSAJES[paso]);
        $(".ingrediente[data-paso='" + (paso + 1) + "']").addClass("siguiente");
    }

    /* ---------- animaciones ---------- */
    function animarVaso() {
        const $vaso = $("#vaso").removeClass("rebote");
        void $vaso[0].offsetWidth; // reinicia la animación
        $vaso.addClass("rebote");
    }

    function celebrar() {
        const colores = ["#d9102a", "#ffd23f", "#2f8f46", "#ffffff", "#f28c28"];
        for (let i = 0; i < 70; i++) {
            $("<i>").css({
                left: Math.random() * 100 + "%",
                background: colores[i % colores.length],
                animationDelay: Math.random() * 0.8 + "s"
            }).appendTo("#confeti");
        }
        setTimeout(function () { $("#confeti").empty(); }, 3600);
    }

    /* ---------- Final y CTA ---------- */
    function finalizar() {
        $stage.addClass("final");
        celebrar();
        setTimeout(function () { $("#cta").prop("hidden", false); }, 2400);
    }

    $("#cta").on("click", function () {
        window.open(CTA_URL, "_blank", "noopener,noreferrer");
    });

    guiar();
});
