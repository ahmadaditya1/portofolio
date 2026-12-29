$(document).ready(function () {

    // ===== NAVBAR SCROLL EFFECT (HERO DARK vs SCROLLED LIGHT) =====
    const nav = document.getElementById('primary-nav');
    const mobileBox = document.getElementById('mobile-menu-box');
    const navOuter = document.getElementById('nav-outer');
    const nightClouds = document.querySelector('.cloud-bank--top img[data-depth="2"]');

    function updateNavStyle() {
        if (!nav) return;
        // transparan di puncak halaman, dan di Kontak setelah awannya lewat di atas navbar
        const clouds = nightClouds.getBoundingClientRect();
        const overNight = clouds.bottom - clouds.height * 0.12 <= nav.getBoundingClientRect().top + 8;
        navOuter.classList.toggle('is-night', overNight);
        if (window.scrollY < 120 || overNight) {
            nav.classList.add('nav-dark');
            nav.classList.remove('nav-light');
            if (mobileBox) {
                mobileBox.classList.add('box-dark');
                mobileBox.classList.remove('box-light');
            }
        } else {
            nav.classList.add('nav-light');
            nav.classList.remove('nav-dark');
            if (mobileBox) {
                mobileBox.classList.add('box-light');
                mobileBox.classList.remove('box-dark');
            }
        }
    }

    window.addEventListener('scroll', updateNavStyle, { passive: true });
    window.addEventListener('resize', updateNavStyle, { passive: true });
    updateNavStyle(); // init

    // ===== FADE-IN ON SCROLL =====
    const fadeElements = document.querySelectorAll('.fade-in-up');

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // trigger counter animation jika ada
                const counters = entry.target.querySelectorAll('[data-count]');
                counters.forEach(counter => animateCounter(counter));
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    fadeElements.forEach(el => fadeObserver.observe(el));

    // ===== COUNTER ANIMATION =====
    function animateCounter(el) {
        if (el.dataset.animated) return; // prevent double
        el.dataset.animated = 'true';

        const target = parseInt(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const duration = 1500;
        const start = performance.now();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);
            el.textContent = current + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    // ===== NAVIGASI SCROLL SPY =====
    $(window).scroll(function () {
        let scrollPos = $(window).scrollTop();

        $("section").each(function () {
            let top = $(this).offset().top - 120;
            let bottom = top + $(this).outerHeight();
            let id = $(this).data("nav") || $(this).attr("id");

            if (scrollPos >= top && scrollPos < bottom) {
                $(".nav-pill").removeClass("active");
                $("#link-" + id).addClass("active");
                $(".mobile-nav-item").removeClass("active");
                $("#m-link-" + id).addClass("active");
            }
        });
    });

    // ===== MOBILE NAV TOGGLE =====
    $("#toggle-menu").click(function () {
        $("#mobile-dropdown").toggleClass("hidden");
        let icon = $(this).find("i");
        if (icon.hasClass("fa-bars")) {
            icon.removeClass("fa-bars").addClass("fa-xmark");
        } else {
            icon.removeClass("fa-xmark").addClass("fa-bars");
        }
    });

    // tutup mobile nav saat link diklik
    $(".mobile-nav-item").click(function () {
        $("#mobile-dropdown").addClass("hidden");
        $("#toggle-menu").find("i").removeClass("fa-xmark").addClass("fa-bars");
    });

    // ===== DROPDOWN HUBUNGI (DESKTOP) =====
    const ctaButton = document.getElementById('nav-cta');
    const ctaMenu = document.getElementById('cta-menu');

    function toggleCtaMenu(open) {
        ctaMenu.classList.toggle('is-open', open);
        ctaButton.setAttribute('aria-expanded', open);
    }

    ctaButton.addEventListener('click', () => toggleCtaMenu(!ctaMenu.classList.contains('is-open')));
    // tutup saat memilih isi menu atau mengeklik di luar
    document.addEventListener('click', (event) => {
        if (!ctaButton.contains(event.target)) toggleCtaMenu(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !ctaMenu.classList.contains('is-open')) return;
        toggleCtaMenu(false);
        ctaButton.focus();
    });

    // ===== SMOOTH SCROLL =====
    $("a[href^='#']").on("click", function (event) {
        if (this.hash !== "") {
            event.preventDefault();
            let hash = this.hash;
            let target = $(hash);
            if (target.length) {
                const targetOffset = (hash === '#beranda') ? 0 : (target.offset().top - 60);
                $("html, body").animate(
                    { scrollTop: targetOffset },
                    500
                );
            }
        }
    });

    // ===== FILTER CHIP =====
    $(".filter-chip").click(function () {
        let filterValue = $(this).attr("data-filter");

        $(".filter-chip").removeClass("active");
        $(this).addClass("active");

        if (filterValue === "all") {
            $(".badge").show();
        } else {
            $(".badge").each(function () {
                if ($(this).attr("data-category") === filterValue) {
                    $(this).show();
                } else {
                    $(this).hide();
                }
            });
        }
        drawBadgeRope();
    });

    // ===== TALI KARTU KARYA KREATIF =====
    // tali melengkung turun di tiap kartu yang tampil, dan naik di antara kartu
    function drawBadgeRope() {
        const track = document.getElementById('badge-track');
        const cards = $(track).children('.badge:visible').get();
        if (!cards.length) return;

        const last = cards[cards.length - 1];
        const ends = cards.map((card) => card.offsetLeft - 7);
        ends.push(last.offsetLeft + last.offsetWidth + 7);
        const line = ends.slice(1).map((x, i) => `Q${(ends[i] + x) / 2} 40 ${x} 14`).join('');
        track.querySelectorAll('.badges__rope path').forEach((path) => {
            path.setAttribute('d', `M${ends[0]} 14${line}`);
        });
    }

    new ResizeObserver(drawBadgeRope).observe(document.getElementById('badge-track'));

    // ===== PARALLAX SCROLL (langit, menembus awan, mendarat di tanah) =====
    function initScrollScenes() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
        gsap.registerPlugin(ScrollTrigger);

        gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
            const isPhone = window.innerWidth < 768;
            const reach = isPhone ? 0.6 : 1;
            const depth = (i, el) => Number(el.dataset.depth);

            // cover: awan naik menutup gedung, nama dan foto tenggelam di baliknya
            gsap.timeline({
                defaults: { ease: 'none' },
                scrollTrigger: { trigger: '#beranda', start: 'top top', end: 'bottom top', scrub: 0.6 }
            })
                .to('.hero-cover__backdrop', { y: 160 * reach }, 0)
                .to('.hero-cover__text', { y: 120 * reach }, 0)
                .to('.hero-cover__photo', { y: 90 * reach }, 0)
                .to('#beranda .cloud-bank img', { y: (i, el) => -60 * depth(i, el) * reach }, 0);

            // awan melayang ke kiri dan kanan, tiap lapisan beda arah dan kecepatan
            gsap.utils.toArray('.cloud-bank').forEach((bank) => {
                const drift = gsap.timeline({
                    scrollTrigger: { trigger: bank, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' }
                });
                bank.querySelectorAll('img').forEach((img) => {
                    const layer = Number(img.dataset.depth);
                    const range = [48, -36][layer - 1] * reach;
                    drift.fromTo(img, { x: -range }, { x: range, duration: 5 + layer * 2, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0);
                });
            });

            // kontak: awan tersingkap, bulan naik, lalu semak dan tanah muncul dari bawah
            gsap.timeline({
                defaults: { ease: 'none' },
                scrollTrigger: { trigger: '#kontak', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 }
            })
                .from('.contact-night__scene', { scale: 1.12, transformOrigin: '50% 100%' }, 0)
                .from('.contact-night__moon', { y: isPhone ? 20 : 200 }, 0)
                .from('#kontak .cloud-bank', { y: 70 * reach }, 0)
                .from('.ground img', { y: (i, el) => 55 * depth(i, el) * reach }, 0);
        });

        // tinggi halaman berubah saat gambar dan font selesai dimuat
        let refreshTimer;
        new ResizeObserver(() => {
            clearTimeout(refreshTimer);
            refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
        }).observe(document.querySelector('main'));
    }

    initScrollScenes();

    // ===== BALIK KARTU KARYA KREATIF =====
    $('.badge__flip').on('click', function () {
        const flipped = this.getAttribute('aria-pressed') === 'true';
        this.setAttribute('aria-pressed', String(!flipped));
        this.closest('.badge').classList.toggle('is-flipped', !flipped);
    });

    // ===== TAMPILAN PROYEK =====
    // tiap layar: [nama file, keterangan, lebar, tinggi]
    const projectShots = {
        'portapic': [
            ['01-beranda', 'Beranda', 1100, 791],
            ['02-layanan', 'Layanan', 1100, 791],
            ['03-paket-sewa', 'Paket sewa', 1100, 791],
            ['04-kalkulator-mitra', 'Kalkulator mitra', 1100, 791],
            ['05-kenapa-porta-pic', 'Kenapa Porta Pic', 1100, 791],
            ['06-alur-kerja-sama', 'Alur kerja sama', 1100, 791],
            ['07-galeri', 'Galeri', 1100, 791],
            ['08-faq', 'FAQ', 1100, 791],
            ['09-kontak', 'Kontak', 1100, 791],
            ['m-01-beranda', 'Mobile: Beranda', 480, 1069],
            ['m-02-layanan', 'Mobile: Layanan', 480, 1069],
            ['m-03-papan-momen', 'Mobile: Papan momen', 480, 1069],
            ['m-04-paket-sewa', 'Mobile: Paket sewa', 480, 1069],
            ['m-05-kalkulator-mitra', 'Mobile: Kalkulator mitra', 480, 1069],
            ['m-06-alur-kerja-sama', 'Mobile: Alur kerja sama', 480, 1069],
            ['m-07-galeri', 'Mobile: Galeri', 480, 1069],
            ['m-08-kontak', 'Mobile: Kontak', 480, 1069]
        ],
        'lungsurin': [
            ['01-beranda', 'Beranda', 1100, 791],
            ['02-semua-barang', 'Semua barang', 1100, 791],
            ['03-detail-barang', 'Detail barang', 1100, 791],
            ['04-kategori', 'Kategori', 1100, 791],
            ['05-masuk', 'Masuk', 1100, 791],
            ['m-01-beranda', 'Mobile: Beranda', 480, 1068],
            ['m-02-pencarian', 'Mobile: Pencarian', 480, 1068],
            ['m-03-kategori', 'Mobile: Kategori', 480, 1068],
            ['m-04-detail-barang', 'Mobile: Detail barang', 480, 1068],
            ['m-05-titik-cod', 'Mobile: Titik COD', 480, 1068],
            ['m-06-masuk', 'Mobile: Masuk', 480, 1068]
        ],
        'tikethub': [
            ['01-beranda', 'Beranda', 1100, 789],
            ['02-hasil-pencarian', 'Hasil pencarian', 1100, 789],
            ['03-detail-event', 'Detail event', 1100, 789],
            ['04-masuk', 'Masuk', 1100, 790],
            ['05-pilih-tiket', 'Pilih tiket', 1100, 790],
            ['06-bayar-qris', 'Bayar QRIS', 1100, 790],
            ['07-pembayaran-berhasil', 'Pembayaran berhasil', 1100, 789],
            ['08-tentang-tikethub', 'Tentang TiketHub', 1100, 789],
            ['09-daftar-umkm', 'Daftar UMKM', 1100, 789],
            ['m-01-tiket-saya', 'Mobile: Tiket saya', 480, 1047],
            ['m-02-e-ticket-aktif', 'Mobile: E-ticket aktif', 480, 1047],
            ['m-03-e-ticket-terpakai', 'Mobile: E-ticket terpakai', 480, 1047]
        ],
        'scvi-analyzer': [
            ['01-beranda', 'Beranda', 1100, 791],
            ['02-cara-kerja', 'Cara kerja', 1100, 791],
            ['03-kapabilitas', 'Kapabilitas', 1100, 791],
            ['04-matriks-tipologi', 'Matriks tipologi', 1100, 791],
            ['05-ringkasan-hasil', 'Ringkasan hasil', 1100, 791],
            ['06-hidrologi', 'Hidrologi', 1100, 791],
            ['07-iklim-dan-deret-waktu', 'Iklim dan deret waktu', 1100, 791],
            ['08-analisis-spektral', 'Analisis spektral', 1100, 791],
            ['09-tabel-lengkap', 'Tabel lengkap', 1100, 791]
        ],
        'procket': [
            ['01-pembuka', 'Pembuka', 480, 1070],
            ['02-masuk', 'Masuk', 480, 1070],
            ['03-beranda', 'Beranda', 480, 1070],
            ['04-semua-aset', 'Semua aset', 480, 1070],
            ['05-pasar-crypto', 'Pasar crypto', 480, 1070],
            ['06-detail-bitcoin', 'Detail bitcoin', 480, 1070],
            ['07-pilih-aset', 'Pilih aset', 480, 1070],
            ['08-target', 'Target', 480, 1070],
            ['09-pasar-watchlist', 'Pasar watchlist', 480, 1070],
            ['10-tambah-aset', 'Tambah aset', 480, 1070],
            ['11-detail-target', 'Detail target', 480, 1070],
            ['12-buat-target', 'Buat target', 480, 1070],
            ['13-akun', 'Akun', 480, 1070],
            ['14-tema', 'Tema', 480, 1070],
            ['15-mata-uang', 'Mata uang', 480, 1070],
            ['16-bantuan', 'Bantuan', 480, 1070]
        ],
        'bahan-ajar': [
            ['01-pembuka', 'Pembuka', 480, 1116],
            ['02-masuk-siswa', 'Masuk siswa', 480, 1116],
            ['03-peta-petualangan', 'Peta petualangan', 480, 1116],
            ['04-pengantar-modul', 'Pengantar modul', 480, 1116],
            ['05-simulasi-pilih-bahan', 'Simulasi pilih bahan', 480, 1116],
            ['06-hasil-simulasi', 'Hasil simulasi', 480, 1116],
            ['07-latihan', 'Latihan', 480, 1116],
            ['08-lencana', 'Lencana', 480, 1116],
            ['guru-01-login-guru', 'Guru: Login guru', 480, 1116],
            ['guru-02-rekap', 'Guru: Rekap', 480, 1116],
            ['guru-03-miskonsepsi', 'Guru: Miskonsepsi', 480, 1116],
            ['guru-04-siswa', 'Guru: Siswa', 480, 1116],
            ['guru-05-bank-soal', 'Guru: Bank soal', 480, 1116],
            ['guru-06-evaluasi', 'Guru: Evaluasi', 480, 1116],
            ['guru-07-pengaturan', 'Guru: Pengaturan', 480, 1116],
            ['guru-08-impor-soal', 'Guru: Impor soal', 480, 1116]
        ]
    };

    // judul, keterangan, dan sampul diambil dari kartu di halaman
    const projects = [...document.querySelectorAll('.project-cover')].map((cover) => {
        const card = cover.closest('article');
        return {
            key: cover.dataset.project,
            cover,
            title: card.querySelector('h3').textContent,
            kind: card.querySelector('.project-kind').textContent,
            note: card.querySelector('.project-note').textContent,
            desc: card.querySelector('p').textContent,
            detail: card.querySelector('template')
        };
    });

    const projectView = document.getElementById('project-view');
    const projectScroll = document.getElementById('project-scroll');
    const projectTrack = document.getElementById('project-track');
    const projectDetail = document.getElementById('project-detail');
    const projectHash = '#proyek/';
    let activeProject = -1;

    projects.forEach((project, index) => {
        const slide = project.cover.cloneNode(true);
        slide.removeAttribute('data-project');
        slide.addEventListener('click', () => {
            if (index === activeProject) showProjectDetail();
            else goToProject(index);
        });
        projectTrack.appendChild(slide);
    });

    function scrollMode() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    }

    // layar desktop satu per panel, layar HP berpasangan (tiga bila sisanya ganjil)
    function groupShots(shots) {
        const groups = [];
        const phones = shots.filter(([, , w, h]) => h > w);
        shots.filter(([, , w, h]) => w >= h).forEach((shot) => groups.push([shot]));
        while (phones.length) groups.push(phones.splice(0, phones.length === 3 ? 3 : 2));
        return groups;
    }

    function renderProject(index) {
        if (index === activeProject) return;
        activeProject = index;
        const { key, title, kind, note, desc, detail, cover } = projects[index];
        const next = projects[(index + 1) % projects.length];

        [...projectTrack.children].forEach((slide, i) => slide.classList.toggle('is-active', i === index));
        document.getElementById('project-count').textContent = `${index + 1} / ${projects.length}`;
        document.getElementById('project-prev').disabled = index === 0;
        document.getElementById('project-next').disabled = index === projects.length - 1;

        const panels = groupShots(projectShots[key]).map((group) => `
            <div class="project-panel" style="background-color:${cover.style.backgroundColor}">
                ${group.map(([file, caption, w, h]) => `
                <figure class="${h > w ? 'is-phone' : ''}">
                    <img src="img/proyek/${key}/${file}.webp" width="${w}" height="${h}" alt="${title}, ${caption}" loading="lazy">
                    <figcaption>${caption}</figcaption>
                </figure>`).join('')}
            </div>`).join('');

        projectDetail.innerHTML = `
            <h2 id="project-title" class="font-hero">${detail ? detail.dataset.title : title}</h2>
            ${detail ? detail.innerHTML : `
            <p class="project-view__meta">${kind} <span aria-hidden="true">•</span> ${note}</p>
            <p class="project-view__desc">${desc}</p>`}
            ${panels}
            <button type="button" class="project-view__following" id="project-following">
                <span>Proyek berikutnya</span>
                <strong class="font-hero">${next.title} <i class="fa-solid fa-arrow-right text-base" aria-hidden="true"></i></strong>
            </button>`;

        if (projectView.open) history.replaceState(history.state, '', projectHash + key);
    }

    function goToProject(index, behavior = scrollMode()) {
        const slide = projectTrack.children[index];
        if (!slide) return;
        projectScroll.scrollTo({ top: 0, behavior });
        projectTrack.scrollTo({
            left: slide.offsetLeft - (projectTrack.clientWidth - slide.offsetWidth) / 2,
            behavior
        });
    }

    function showProjectDetail() {
        projectScroll.scrollTo({ top: projectDetail.offsetTop, behavior: scrollMode() });
    }

    function openProject(key) {
        const index = projects.findIndex((project) => project.key === key);
        if (index < 0) return;
        // tanpa transisi saat dibuka, supaya sampul langsung terang
        projectTrack.classList.add('is-opening');
        projectView.showModal();
        document.body.style.overflow = 'hidden';
        renderProject(index);
        goToProject(index, 'instant');
        getComputedStyle(projectTrack.children[index]).opacity;
        projectTrack.classList.remove('is-opening');
        projectScroll.focus();
    }

    // proyek yang paling dekat ke tengah menjadi proyek aktif
    projectTrack.addEventListener('scroll', () => {
        if (!projectView.open) return;
        const center = projectTrack.scrollLeft + projectTrack.clientWidth / 2;
        const distance = (slide) => Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center);
        const slides = [...projectTrack.children];
        renderProject(slides.indexOf(slides.reduce((a, b) => (distance(b) < distance(a) ? b : a))));
    }, { passive: true });

    window.addEventListener('resize', () => {
        if (projectView.open) goToProject(activeProject, 'instant');
    });

    $('[data-project]').on('click', function () {
        history.pushState({ project: true }, '', projectHash + this.dataset.project);
        openProject(this.dataset.project);
    });

    $('#project-prev').on('click', () => goToProject(activeProject - 1));
    $('#project-next').on('click', () => goToProject(activeProject + 1));
    $('#project-more').on('click', showProjectDetail);
    $('#project-close').on('click', closeProject);
    $(projectDetail).on('click', '#project-following', () => goToProject((activeProject + 1) % projects.length));

    projectView.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        goToProject(activeProject + (event.key === 'ArrowRight' ? 1 : -1));
    });

    // tombol kembali di browser menutup proyek, dan tautan #proyek/... bisa dibagikan
    function closeProject() {
        projectView.close();
        document.body.style.overflow = '';
        if (!location.hash.startsWith(projectHash)) return;
        if (history.state && history.state.project) history.back();
        else history.replaceState(null, '', location.pathname + location.search);
    }

    // tombol Esc
    projectView.addEventListener('cancel', (event) => {
        event.preventDefault();
        closeProject();
    });

    window.addEventListener('popstate', () => {
        const isProject = location.hash.startsWith(projectHash);
        if (projectView.open && !isProject) closeProject();
        if (!projectView.open && isProject) openProject(location.hash.slice(projectHash.length));
    });

    if (location.hash.startsWith(projectHash)) openProject(location.hash.slice(projectHash.length));

    // ===== HIRE ME MODAL OVERLAY =====
    const hireModal = $('#hire-modal');

    function openHireModal() {
        hireModal.removeClass('hidden').addClass('flex');
        setTimeout(function () {
            hireModal.removeClass('opacity-0').addClass('opacity-100');
            hireModal.find('.hire-modal-card').removeClass('scale-95').addClass('scale-100');
        }, 10);
        $('body').css('overflow', 'hidden');
        $('#hire-name').focus();
    }

    function closeHireModal() {
        hireModal.removeClass('opacity-100').addClass('opacity-0');
        hireModal.find('.hire-modal-card').removeClass('scale-100').addClass('scale-95');
        setTimeout(function () {
            hireModal.removeClass('flex').addClass('hidden');
            $('body').css('overflow', '');
        }, 250);
    }

    $('#btn-hire-me').on('click', function (e) {
        e.preventDefault();
        openHireModal();
    });

    $('#btn-close-modal').on('click', function () {
        closeHireModal();
    });

    hireModal.on('click', function (e) {
        if (e.target === this) {
            closeHireModal();
        }
    });

    $(document).on('keydown', function (e) {
        if (e.key === 'Escape' && !hireModal.hasClass('hidden')) {
            closeHireModal();
        }
    });

    // Character counter
    $('#hire-message').on('input', function () {
        const len = $(this).val().length;
        $('#hire-char-count').text(len.toLocaleString('id-ID') + ' / 5.000');
    });

    // Form submit
    $('#hire-form').on('submit', function (e) {
        e.preventDefault();

        const form = $(this);
        const submitBtn = $('#btn-submit-hire');
        const name = $('#hire-name').val().trim();
        const email = $('#hire-email').val().trim();
        const subject = $('#hire-subject').val().trim();
        const message = $('#hire-message').val().trim();

        if (!name) {
            showToast('Mohon isi nama Anda.', 'error');
            $('#hire-name').focus();
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            showToast('Mohon isi alamat email yang valid.', 'error');
            $('#hire-email').focus();
            return;
        }

        if (!message) {
            showToast('Mohon isi pesan Anda.', 'error');
            $('#hire-message').focus();
            return;
        }

        submitBtn.prop('disabled', true).addClass('opacity-70 cursor-not-allowed').html('<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...');

        $.ajax({
            url: 'https://formsubmit.co/ajax/ahmadadityan94@gmail.com',
            method: 'POST',
            dataType: 'json',
            contentType: 'application/json',
            headers: {
                'Accept': 'application/json'
            },
            data: JSON.stringify({
                name: name,
                email: email,
                _subject: subject ? `[Portofolio] ${subject}` : `[Portofolio] Pesan dari ${name}`,
                message: message,
                _template: 'table',
                _captcha: 'false'
            }),
            success: function (response) {
                showToast('Pesan berhasil terkirim ke email! Terima kasih.', 'success');
                form[0].reset();
                $('#hire-char-count').text('0 / 5.000');
                closeHireModal();
            },
            error: function () {
                showToast('Gagal mengirim pesan. Silakan coba lagi nanti.', 'error');
            },
            complete: function () {
                submitBtn.prop('disabled', false).removeClass('opacity-70 cursor-not-allowed').html('Kirim Pesan <i class="fa-regular fa-paper-plane text-sm"></i>');
            }
        });
    });

    // Toast notification
    function showToast(message, type = 'success') {
        const container = $('#toast-container');
        const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
        const toastClass = type === 'success' ? 'toast-success' : 'toast-error';

        const toast = $(`
            <div class="toast ${toastClass}">
                <i class="fa-solid ${icon}"></i>
                <span>${message}</span>
            </div>
        `);

        container.append(toast);

        setTimeout(function () {
            toast.css('animation', 'toast-out 0.4s ease forwards');
            setTimeout(function () {
                toast.remove();
            }, 400);
        }, 4000);
    }

    // ===== KARTU KOLEKSI DI KONTAK =====
    function initCollectDeck() {
        const deck = document.getElementById('collect-deck');
        if (!deck || typeof gsap === 'undefined') return;

        // urutan dari paling depan ke paling belakang
        const order = [...deck.querySelectorAll('.collect-card')].reverse();
        const frameOf = (card) => card.querySelector('.collect-card__frame');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let isOpen = false;
        let isAnimating = false;

        // dua kartu di belakang melebar ke kanan dan kiri seperti kipas
        const slot = (i) => ({
            xPercent: 0,
            yPercent: 0,
            scale: i ? 0.96 : 1,
            rotation: [0, 8, -8][i] * (isOpen ? 1.4 : 1)
        });

        function setLayers() {
            order.forEach((card, i) => {
                card.style.zIndex = order.length - i;
                card.setAttribute('aria-hidden', String(i > 0));
            });
        }

        function settle(duration = 0.5) {
            order.forEach((card, i) => {
                gsap.to(card, {
                    ...slot(i),
                    duration: reduceMotion.matches ? 0 : duration,
                    ease: 'power3.out',
                    overwrite: true
                });
            });
        }

        function flatten(card) {
            const frame = frameOf(card);
            frame.style.setProperty('--shine', 0);
            gsap.to(frame, { rotationX: 0, rotationY: 0, duration: 0.5, ease: 'power3.out', overwrite: true });
        }

        // kartu depan ditarik ke samping, lalu diselipkan ke paling belakang
        function showNextCard() {
            if (isAnimating) return;
            const front = order.shift();
            order.push(front);
            flatten(front);

            if (reduceMotion.matches) {
                setLayers();
                settle();
                return;
            }

            isAnimating = true;
            gsap.to(front, {
                xPercent: -85,
                yPercent: -4,
                rotation: -16,
                duration: 0.34,
                ease: 'power2.out',
                overwrite: true,
                onComplete: () => {
                    setLayers();
                    settle();
                    gsap.delayedCall(0.3, () => {
                        isAnimating = false;
                        settle(0.3);
                    });
                }
            });
        }

        // kartu depan miring mengikuti kursor, bingkainya ikut berkilau
        function tilt(e) {
            if (e.pointerType !== 'mouse' || isAnimating || reduceMotion.matches) return;
            const box = deck.getBoundingClientRect();
            const x = gsap.utils.clamp(0, 1, (e.clientX - box.left) / box.width);
            const y = gsap.utils.clamp(0, 1, (e.clientY - box.top) / box.height);
            const frame = frameOf(order[0]);
            frame.style.setProperty('--shine', 1);
            frame.style.setProperty('--shine-x', `${x * 100}%`);
            frame.style.setProperty('--shine-y', `${y * 100}%`);
            gsap.to(frame, { rotationY: (x - 0.5) * 22, rotationX: (0.5 - y) * 18, duration: 0.35, ease: 'power2.out', overwrite: true });
        }

        function setOpen(open) {
            isOpen = open;
            if (!open) flatten(order[0]);
            if (!isAnimating) settle();
        }

        gsap.set(order, { transformOrigin: '50% 100%' });
        setLayers();
        settle(0);

        deck.addEventListener('mouseenter', () => setOpen(true));
        deck.addEventListener('mouseleave', () => setOpen(false));
        deck.addEventListener('pointermove', tilt);
        deck.addEventListener('click', showNextCard);
        document.getElementById('btn-next-card').addEventListener('click', showNextCard);
    }

    // Jalankan inisialisasi GSAP
    initCollectDeck();
});
