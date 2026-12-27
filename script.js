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
            $(".polaroid").show();
        } else {
            $(".polaroid").each(function () {
                if ($(this).attr("data-category") === filterValue) {
                    $(this).show();
                } else {
                    $(this).hide();
                }
            });
        }
    });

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

    // ===== POLAROID KARYA KREATIF =====
    $('.polaroid__flip').on('click', function () {
        const flipped = this.getAttribute('aria-pressed') === 'true';
        this.setAttribute('aria-pressed', String(!flipped));
        this.parentElement.classList.toggle('is-flipped', !flipped);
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

    // ===== CONTACT 3D CARD STACK & TILT =====
    function initContactCardStack() {
        const stackWrapper = document.getElementById('contact-card-stack');
        if (!stackWrapper || typeof gsap === 'undefined') return;

        const card1 = stackWrapper.querySelector('[data-id="1"]');
        const card2 = stackWrapper.querySelector('[data-id="2"]');
        const card3 = stackWrapper.querySelector('[data-id="3"]');
        if (!card1 || !card2 || !card3) return;

        // Slot positions & pull directions:
        // Card 1: Ahmad (atas / top-left)
        // Card 2: Aditya (tengah / center)
        // Card 3: Nugraha (bawah / bottom-right)
        const cardMap = {
            1: { el: card1, slot: { left: '6%', top: '6%', baseRot: -2 }, pull: { x: -85, y: -45, rot: -16 } },
            2: { el: card2, slot: { left: '28%', top: '28%', baseRot: 1.5 }, pull: { x: -80, y: 35, rot: -12 } },
            3: { el: card3, slot: { left: '50%', top: '50%', baseRot: -1 }, pull: { x: 85, y: 45, rot: 16 } }
        };

        // Stacking order: [bottom, middle, top]
        // Posisi awal persis seperti di gambar posisi awal.png:
        // Card 1 (Ahmad) di paling belakang (zIndex 10)
        // Card 2 (Aditya) di tengah (zIndex 20)
        // Card 3 (Nugraha) paling depan (zIndex 30, menindih Card 2 & 1)
        let stackOrder = [1, 2, 3];
        const zIndexes = [10, 20, 30];

        // Inisialisasi posisi awal di slot masing-masing
        [1, 2, 3].forEach((id) => {
            const item = cardMap[id];
            gsap.set(item.el, {
                left: item.slot.left,
                top: item.slot.top,
                x: 0,
                y: 0,
                rotation: item.slot.baseRot,
                transformOrigin: 'center center'
            });
        });

        // Floating idle animation saat tidak ada interaksi hover
        const floatTweens = {};
        function startFloat(id, delay = 0) {
            const item = cardMap[id];
            if (floatTweens[id]) floatTweens[id].kill();
            
            const durations = { 1: 3.4, 2: 2.8, 3: 3.1 };
            const amplitudes = { 1: 4, 2: 5, 3: 4 };
            
            floatTweens[id] = gsap.to(item.el, {
                y: `+=${amplitudes[id]}`,
                duration: durations[id],
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                delay: delay
            });
        }

        function stopAllFloats() {
            [1, 2, 3].forEach(id => {
                if (floatTweens[id]) floatTweens[id].kill();
            });
        }

        function resumeAllFloats() {
            [1, 2, 3].forEach((id, i) => startFloat(id, i * 0.2));
        }

        // Terapkan z-index, class visual, dan shadow depth
        function applyStackClasses() {
            stackOrder.forEach((id, idx) => {
                const item = cardMap[id];
                const z = zIndexes[idx];
                item.el.style.zIndex = z;
                if (idx === 2) {
                    item.el.classList.add('is-front');
                    item.el.classList.remove('is-behind');
                } else {
                    item.el.classList.remove('is-front');
                    item.el.classList.add('is-behind');
                }
            });
        }

        applyStackClasses();
        resumeAllFloats();

        // Parameter Fan-out (melebar seperti kipas kartu saat hover area tumpukan)
        const fanOffsets = {
            1: { x: -32, y: -24, rot: -8 },
            2: { x: -6, y: 0, rot: 2 },
            3: { x: 32, y: 24, rot: 8 }
        };

        let isHoveringStack = false;
        let isAnimating = false;

        function applyFanOut() {
            if (isAnimating) return;
            stopAllFloats();
            [1, 2, 3].forEach((id) => {
                const item = cardMap[id];
                const fan = fanOffsets[id];
                gsap.to(item.el, {
                    x: fan.x,
                    y: fan.y,
                    rotation: fan.rot,
                    duration: 0.38,
                    ease: 'power2.out',
                    overwrite: 'auto'
                });
            });
        }

        function resetFanOut() {
            if (isAnimating) return;
            [1, 2, 3].forEach((id) => {
                const item = cardMap[id];
                gsap.to(item.el, {
                    x: 0,
                    y: 0,
                    scale: 1,
                    rotation: item.slot.baseRot,
                    duration: 0.45,
                    ease: 'power3.out',
                    overwrite: 'auto',
                    onComplete: () => {
                        if (!isHoveringStack && !isAnimating) {
                            startFloat(id);
                        }
                    }
                });
            });
        }

        // Hover event pada container deck (Kipas melebar saat cursor masuk, merapat saat keluar)
        stackWrapper.addEventListener('mouseenter', function () {
            isHoveringStack = true;
            applyFanOut();
        });

        stackWrapper.addEventListener('mouseleave', function () {
            isHoveringStack = false;
            resetFanOut();
        });

        // Hover fokus per kartu: kartu yang ditunjuk kursor sedikit terangkat & membesar
        [1, 2, 3].forEach((id) => {
            const item = cardMap[id];
            item.el.addEventListener('mouseenter', function () {
                if (isAnimating) return;
                gsap.to(item.el, {
                    scale: 1.05,
                    duration: 0.22,
                    ease: 'power2.out'
                });
            });
            item.el.addEventListener('mouseleave', function () {
                if (isAnimating) return;
                gsap.to(item.el, {
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
        });

        // Animasi mencabut kartu (pull out), menukar z-index, lalu meluncur kembali ke atas tumpukan
        function bringCardToFront(id) {
            if (isAnimating) return;
            isAnimating = true;
            stopAllFloats();

            const item = cardMap[id];

            // Susun ulang stack: letakkan kartu ini di index teratas (2)
            stackOrder = stackOrder.filter(x => x !== id);
            stackOrder.push(id);

            const tl = gsap.timeline({
                onComplete: () => {
                    isAnimating = false;
                    if (isHoveringStack) {
                        applyFanOut();
                    } else {
                        resetFanOut();
                    }
                }
            });

            // 1. Cabut kartu ke arah luar dengan rotasi dinamis & membesar
            tl.to(item.el, {
                x: item.pull.x * 1.1,
                y: item.pull.y * 1.1,
                rotation: item.pull.rot,
                scale: 1.1,
                duration: 0.26,
                ease: 'power2.out'
            })
            // 2. Di posisi luar, z-index kartu diangkat ke paling depan
            .add(() => {
                applyStackClasses();
            })
            // 3. Meluncur masuk kembali ke posisi slotnya menindih kartu lain
            .to(item.el, {
                x: isHoveringStack ? fanOffsets[id].x : 0,
                y: isHoveringStack ? fanOffsets[id].y : 0,
                rotation: isHoveringStack ? fanOffsets[id].rot : item.slot.baseRot,
                scale: isHoveringStack ? 1.05 : 1,
                duration: 0.42,
                ease: 'back.out(1.6)'
            });
        }

        // Jika kartu yang sedang paling depan diklik, selipkan ke belakang deck
        function sendFrontCardToBack() {
            if (isAnimating) return;
            isAnimating = true;
            stopAllFloats();

            const frontId = stackOrder[2];
            const item = cardMap[frontId];

            // Putar antrean: kartu depan pindah ke paling belakang
            stackOrder.unshift(stackOrder.pop());

            const tl = gsap.timeline({
                onComplete: () => {
                    isAnimating = false;
                    if (isHoveringStack) {
                        applyFanOut();
                    } else {
                        resetFanOut();
                    }
                }
            });

            // Cabut kartu keluar sedikit
            tl.to(item.el, {
                x: item.pull.x * 0.8,
                y: item.pull.y * 0.8,
                rotation: item.pull.rot * 0.8,
                scale: 1.04,
                duration: 0.22,
                ease: 'power2.out'
            })
            // Turunkan z-index ke belakang
            .add(() => {
                applyStackClasses();
            })
            // Selipkan kembali ke belakang tumpukan
            .to(item.el, {
                x: isHoveringStack ? fanOffsets[frontId].x : 0,
                y: isHoveringStack ? fanOffsets[frontId].y : 0,
                rotation: isHoveringStack ? fanOffsets[frontId].rot : item.slot.baseRot,
                scale: 1,
                duration: 0.36,
                ease: 'power2.out'
            });
        }

        // Click handler per card
        [1, 2, 3].forEach((id) => {
            const item = cardMap[id];
            item.el.addEventListener('click', function (e) {
                e.stopPropagation();
                const currentIdx = stackOrder.indexOf(id);
                if (currentIdx === 2) {
                    sendFrontCardToBack();
                } else {
                    bringCardToFront(id);
                }
            });
        });
    }

    // Jalankan inisialisasi GSAP
    initContactCardStack();
});
