const fmt = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
let toastTimer;

$(function () {
    const $nav = $("#navMenu"), $burger = $("#hamburger"), $links = $(".nav-link"), $themeBtn = $("#themeToggle");
    const closeMenu = () => { $nav.removeClass("active"); $burger.removeClass("active").attr("aria-expanded", "false"); };

    // Oq / Qora rejim (Light / Dark Mode)
    const applyTheme = (dark) => {
        $("body").toggleClass("dark-mode", dark);
        $themeBtn.attr("aria-label", dark ? "Oq rejimni yoqish" : "Qora rejimni yoqish")
            .find("i").attr("class", dark ? "fa-solid fa-sun" : "fa-solid fa-moon");
    };
    try { applyTheme(localStorage.getItem("kuaf_theme") === "dark"); } catch (_) {}
    $themeBtn.on("click", () => {
        const dark = !$("body").hasClass("dark-mode");
        applyTheme(dark);
        try { localStorage.setItem("kuaf_theme", dark ? "dark" : "light"); } catch (_) {}
        showToast(dark ? "Qora rejim yoqildi" : "Oq rejim yoqildi");
    });

    // Header, tepaga qaytish va mobil menyu
    $(window).on("scroll", () => {
        const y = $(window).scrollTop();
        $("#header").toggleClass("scrolled", y > 20);
        $("#scrollTopBtn").toggleClass("visible", y > 400);
    }).trigger("scroll");

    $("#scrollTopBtn").on("click", () => $("html, body").animate({ scrollTop: 0 }, 500));
    $burger.on("click", (e) => {
        e.stopPropagation();
        const open = $nav.toggleClass("active").hasClass("active");
        $burger.toggleClass("active", open).attr("aria-expanded", String(open));
    });
    $links.on("click", closeMenu);
    $(document).on("click", (e) => { if (!$(e.target).closest("#navMenu, #hamburger").length) closeMenu(); });

    // Scrollspy va Statistika hisoblagichi
    if ("IntersectionObserver" in window) {
        const navObs = new IntersectionObserver((entries) => entries.forEach((e) => {
            if (e.isIntersecting) $links.each(function () { $(this).toggleClass("active", $(this).attr("href") === `#${e.target.id}`); });
        }), { rootMargin: "-35% 0px -55% 0px" });
        $("section[id], footer[id]").each((_, el) => navObs.observe(el));

        const $stats = $(".stats");
        if ($stats.length) {
            const statObs = new IntersectionObserver((entries) => {
                if (!entries.some((e) => e.isIntersecting)) return;
                $(".counter").each(function () {
                    const $c = $(this), target = +$c.data("target") || 0, sfx = $c.data("suffix") || "";
                    $({ v: 0 }).animate({ v: target }, {
                        duration: 1500,
                        step: (v) => $c.text(`${fmt(Math.round(v))}${sfx}`),
                        complete: () => $c.text(`${fmt(target)}${sfx}`)
                    });
                });
                statObs.disconnect();
            }, { threshold: 0.25 });
            statObs.observe($stats[0]);
        }
    }

    // Yo'nalishlarni filtrlash va qidiruv
    let cat = "all";
    const filterPrograms = () => {
        const q = ($("#programSearch").val() || "").trim().toLowerCase();
        let count = 0;
        $(".program-card").each(function () {
            const show = (cat === "all" || $(this).data("category") === cat) && (!q || $(this).text().toLowerCase().includes(q));
            $(this).toggleClass("is-hidden", !show);
            if (show) count++;
        });
        $("#programsEmpty").toggleClass("visible", count === 0);
    };
    $(".filter-btn").on("click", function () {
        $(".filter-btn").removeClass("active");
        cat = $(this).addClass("active").data("filter") || "all";
        filterPrograms();
    });
    $("#programSearch").on("input", filterPrograms);
    $("#resetFilterBtn").on("click", () => {
        cat = "all";
        $("#programSearch").val("");
        $(".filter-btn").removeClass("active").filter('[data-filter="all"]').addClass("active");
        filterPrograms();
    });

    // Grant va Kontrakt kalkulyatori
    const prices = { software: 18500000, cyber: 18500000, biznes: 16500000, marketing: 15500000, muhandislik: 17000000, robototexnika: 18000000 };
    const calc = () => {
        const s = +$("#calcScore").val() || 0;
        let base = prices[$("#calcProgram").val()] || 17000000;
        if ($("#calcMode").val() === "sirtqi") base = Math.round(base * 0.72);
        let disc = s >= 170 ? 50 : s >= 150 ? 30 : s >= 130 ? 20 : s >= 110 ? 10 : 0;
        if ($("#calcIelts").is(":checked")) disc = Math.min(disc + 10, 60);
        $("#calcScoreValue").text(`${s} ball`);
        $("#calcGrantResult").text(`${disc}% chegirma`);
        $("#calcTuitionResult").text(`${fmt(Math.round((base * (100 - disc)) / 100))} so'm`);
    };
    $("#calcProgram, #calcMode, #calcScore, #calcIelts").on("input change", calc);
    calc();
    $("#calcApplyBtn").on("click", () => openModal($("#calcProgram").val()));

    // FAQ, Yangiliklar va Virtual Tur
    $(".faq-question").on("click", function () {
        const $item = $(this).closest(".faq-item"), open = !$item.hasClass("open");
        $(".faq-item").removeClass("open").find(".faq-question").attr("aria-expanded", "false");
        if (open) $item.addClass("open") && $(this).attr("aria-expanded", "true");
    });

    const news = {
        hackathon: { tag: "Yutuqlar", date: "12 Oktyabr, 2026", title: "Xalqaro Hakaton Musobaqasida Talabalarimiz G'olib Bo'lishdi", img: "./img/news-hackathon.svg", body: "KUAF Universitetining IT yo'nalishi talabalaridan iborat jamoa Markaziy Osiyo AI Hackathon musobaqasida 80+ jamoa orasida 1-o'rinni egalladi va 50 million so'mlik grant bilan taqdirlandi." },
        partnership: { tag: "Xalqaro Aloqalar", date: "05 Oktyabr, 2026", title: "AQSh Universiteti Bilan Hamkorlik Memorandumi Imzolandi", img: "./img/news-partnership.svg", body: "Kelishuvga ko'ra 2+2 qo'shma ta'lim dasturi yo'lga qo'yiladi: talabalar 2 yil Andijonda, 2 yil AQShda tahsil olib ikki tomonlama diplom olishadi." }
    };
    $(".news-read-btn").on("click", function () {
        const a = news[$(this).data("news")];
        if (!a) return;
        $("#newsModalImg").attr({ src: a.img, alt: a.title });
        $("#newsModalMeta").text(`${a.tag} • ${a.date}`);
        $("#newsModalTitle").text(a.title);
        $("#newsModalBody").text(a.body);
        openOverlay($("#newsModal"));
    });

    const zones = {
        campus: { img: "./img/img/photo_2026-11-09_23-46-52.jpg", title: "Asosiy O'quv Binosi — Andijon Kampusi", desc: "6 qavatli zamonaviy bosh bino: keng auditoriyalar, konferensiya zallari va talabalar markazi." },
        itlab: { img: "./img/news-hackathon.svg", title: "IT va Kiberxavfsizlik Laboratoriyasi", desc: "Yuqori unumli kompyuterlar, sun'iy intellekt serverlari va robototexnika ustaxonalari." },
        global: { img: "./img/news-partnership.svg", title: "Xalqaro Hamkorlik va Kovorking Markazi", desc: "Talabalar startaplari va 2+2 xalqaro almashinuv dasturlari markazi." }
    };
    $(".tour-tab").on("click", function () {
        $(".tour-tab").removeClass("active");
        const z = zones[$(this).addClass("active").data("zone")];
        if (z) $("#tourImg").attr({ src: z.img, alt: z.title }) && $("#tourTitle").text(z.title) && $("#tourDesc").text(z.desc);
    });

    // Ijtimoiy havolalar, modallar va telefon formati
    $(".demo-social").on("click", function (e) { e.preventDefault(); showToast(`${$(this).data("network")} sahifamiz tez orada ulanadi!`); });
    $(".modal-overlay").on("click", function (e) { if (e.target === this) closeAllModals(); });
    $(document).on("keydown", (e) => { if (e.key === "Escape") { closeAllModals(); closeMenu(); } });
    $("#applicantPhone").on("focus", function () { if (!$.trim($(this).val())) $(this).val("+998 "); });
});

function openOverlay($el) { if ($el.length) $el.addClass("open").attr("aria-hidden", "false") && $("body").addClass("modal-open"); }
function closeAllModals() { $(".modal-overlay.open").removeClass("open").attr("aria-hidden", "true"); $("body").removeClass("modal-open"); }
function closeModal() { closeAllModals(); }
function openTourModal() { openOverlay($("#tourModal")); }

function openModal(prog = "") {
    $("#applicationForm").show();
    $("#applicationSuccess").removeClass("visible");
    $("#formError").text("").removeClass("visible");
    $("#programSelect").val(prog || "");
    openOverlay($("#modalOverlay"));
    setTimeout(() => $("#applicantName").trigger("focus"), 80);
}

function handleFormSubmit(e) {
    e.preventDefault();
    const $form = $(e.target), $err = $("#formError"), $btn = $form.find('button[type="submit"]');
    const fullName = $.trim($("#applicantName").val() || ""), phone = $.trim($("#applicantPhone").val() || ""), program = $("#programSelect").val() || "";
    const digits = phone.replace(/\D/g, "");

    if (fullName.length < 3) return $err.text("Iltimos, to'liq ism va familiyangizni kiriting.").addClass("visible") && $("#applicantName").trigger("focus");
    if (digits.length < 9 || digits.length > 13) return $err.text("Telefon raqamingiz noto'g'ri.").addClass("visible") && $("#applicantPhone").trigger("focus");
    if (!program) return $err.text("Iltimos, ta'lim yo'nalishini tanlang.").addClass("visible") && $("#programSelect").trigger("focus");
    $err.removeClass("visible").text("");

    const doneUI = (id) => {
        $("#applicationRef").text(id);
        $form[0].reset();
        $form.hide();
        $("#applicationSuccess").addClass("visible");
        showToast(`Arizangiz qabul qilindi! Raqam: ${id}`);
    };

    if (location.protocol === "file:") {
        const id = `KUAF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        try { localStorage.setItem("kuaf_applications", JSON.stringify([...JSON.parse(localStorage.getItem("kuaf_applications") || "[]"), { id, fullName, phone, program, createdAt: new Date().toISOString() }])); } catch (_) {}
        return doneUI(id);
    }

    $btn.prop("disabled", true).text("Yuborilmoqda...");
    $.post("submit_application.php", { fullName, phone, program }, null, "json")
        .done((r) => r?.ok && r.id ? doneUI(r.id) : $err.text(r?.error || "Xatolik yuz berdi.").addClass("visible"))
        .fail((x) => $err.text(x.responseJSON?.error || "PHP server bilan bog'lanib bo'lmadi.").addClass("visible"))
        .always(() => $btn.prop("disabled", false).text("Yuborish"));
}

function showToast(msg) {
    $("#toastText").text(msg);
    $("#toast").addClass("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").removeClass("show"), 3500);
}
