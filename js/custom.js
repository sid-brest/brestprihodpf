(() => {
	'use strict';

	const isTouchDevice = () =>
		/Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(navigator.userAgent) ||
		Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

	const prefersReducedMotion = () =>
		Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

	/*----------------------------------------
		Hero fade slider (vanilla JS)
	----------------------------------------*/
	const initSlider = () => {
		const root = document.querySelector('.flexslider');
		if (!root) return;
		const slides = Array.from(root.querySelectorAll('.slides > li'));
		if (slides.length <= 1) return;

		let current = 0;
		let timer = null;
		let touchStartX = null;

		const navList = document.createElement('ul');
		navList.className = 'flex-direction-nav';
		navList.innerHTML =
			'<li><button type="button" class="flex-prev" aria-label="Предыдущий слайд">' +
			'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
			'</button></li>' +
			'<li><button type="button" class="flex-next" aria-label="Следующий слайд">' +
			'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
			'</button></li>';
		root.appendChild(navList);

		const ensureSlideImage = (slide) => {
			const name = slide && slide.getAttribute('data-bg');
			if (!name || slide.querySelector('img.slide-bg')) return;
			const img = document.createElement('img');
			img.className = 'slide-bg';
			img.src = `img/${name}-1400.webp`;
			img.srcset = `img/${name}-760.webp 760w, img/${name}-1400.webp 1400w, img/${name}.webp 1900w`;
			img.sizes = '100vw';
			img.width = 1900;
			img.height = 1200;
			img.alt = '';
			img.decoding = 'async';
			slide.insertBefore(img, slide.firstChild);
		};

		const dotsList = document.createElement('ol');
		dotsList.className = 'flex-control-paging';
		const dots = slides.map((_, idx) => {
			const li = document.createElement('li');
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.setAttribute('aria-label', `Слайд ${idx + 1}`);
			btn.addEventListener('click', () => {
				goTo(idx);
				restartAutoplay();
			});
			li.appendChild(btn);
			dotsList.appendChild(li);
			return btn;
		});
		root.appendChild(dotsList);

		const goTo = (index) => {
			current = (index + slides.length) % slides.length;
			ensureSlideImage(slides[current]);
			slides.forEach((slide, i) => {
				const active = i === current;
				slide.classList.toggle('is-active', active);
				slide.classList.toggle('is-inactive', !active);
				slide.setAttribute('aria-hidden', active ? 'false' : 'true');
			});
			dots.forEach((dot, i) => {
				const active = i === current;
				dot.classList.toggle('flex-active', active);
				if (active) {
					dot.setAttribute('aria-current', 'true');
				} else {
					dot.removeAttribute('aria-current');
				}
			});
		};

		const stopAutoplay = () => {
			if (timer) {
				clearInterval(timer);
				timer = null;
			}
		};

		const startAutoplay = () => {
			if (prefersReducedMotion() || document.hidden) return;
			stopAutoplay();
			timer = setInterval(() => goTo(current + 1), 7000);
		};

		const restartAutoplay = () => {
			stopAutoplay();
			startAutoplay();
		};

		navList.querySelector('.flex-prev').addEventListener('click', () => {
			goTo(current - 1);
			restartAutoplay();
		});
		navList.querySelector('.flex-next').addEventListener('click', () => {
			goTo(current + 1);
			restartAutoplay();
		});

		root.addEventListener('keydown', (e) => {
			if (e.key === 'ArrowLeft') {
				goTo(current - 1);
				restartAutoplay();
			} else if (e.key === 'ArrowRight') {
				goTo(current + 1);
				restartAutoplay();
			}
		});

		root.addEventListener('mouseenter', stopAutoplay);
		root.addEventListener('mouseleave', startAutoplay);
		document.addEventListener('visibilitychange', () => {
			if (document.hidden) stopAutoplay();
			else startAutoplay();
		});

		root.addEventListener('touchstart', (e) => {
			if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
		}, { passive: true });

		root.addEventListener('touchend', (e) => {
			if (touchStartX === null || !e.changedTouches.length) return;
			const dx = e.changedTouches[0].clientX - touchStartX;
			touchStartX = null;
			if (Math.abs(dx) > 40) {
				goTo(dx < 0 ? current + 1 : current - 1);
				restartAutoplay();
			}
		}, { passive: true });

		goTo(0);
		startAutoplay();

		// Pre-warm remaining slide images well after initial load so autoplay fades smoothly
		const prewarmSlides = () => {
			setTimeout(() => {
				slides.forEach(ensureSlideImage);
			}, 3500);
		};
		if (document.readyState === 'complete') {
			prewarmSlides();
		} else {
			window.addEventListener('load', prewarmSlides, { once: true });
		}
	};

	/*----------------------------------------
		Scroll reveal via IntersectionObserver
	----------------------------------------*/
	const initReveal = () => {
		const elements = document.querySelectorAll('.probootstrap-animate');
		if (!elements.length) return;

		if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
			elements.forEach((el) => el.classList.add('fadeIn', 'probootstrap-animated'));
			return;
		}

		const reveal = (el, delay) => {
			if (el.classList.contains('probootstrap-animated')) return;
			const apply = () => {
				const effect = el.getAttribute('data-animate-effect');
				const cls =
					effect === 'fadeIn' || effect === 'fadeInLeft' || effect === 'fadeInRight'
						? effect
						: 'fadeInUp';
				el.classList.add(cls, 'probootstrap-animated');
			};
			if (delay) setTimeout(apply, delay);
			else apply();
		};

		const observer = new IntersectionObserver(
			(entries) => {
				let batchIndex = 0;
				for (const entry of entries) {
					if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
						reveal(entry.target, batchIndex * 30);
						observer.unobserve(entry.target);
						batchIndex++;
					}
				}
			},
			{ rootMargin: '0px 0px -5% 0px', threshold: 0.01 }
		);

		elements.forEach((el) => observer.observe(el));
	};

	/*----------------------------------------
		Navbar: mobile toggle, scrolled state, smooth scroll & scrollspy
	----------------------------------------*/
	const initNavbar = () => {
		const navbar = document.querySelector('.probootstrap-navbar');
		const toggle = document.querySelector('.navbar-toggle');
		const collapse = document.getElementById('navbar-collapse');
		const navLinks = Array.from(document.querySelectorAll('.navbar-nav a[data-nav-section]'));
		const sections = Array.from(document.querySelectorAll('section[data-section]'));

		const setMenuOpen = (open) => {
			if (!toggle || !collapse) return;
			collapse.classList.toggle('is-open', open);
			toggle.classList.toggle('collapsed', !open);
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		};

		if (toggle && collapse) {
			toggle.addEventListener('click', () => {
				setMenuOpen(!collapse.classList.contains('is-open'));
			});
			document.addEventListener('keydown', (e) => {
				if (e.key === 'Escape' && collapse.classList.contains('is-open')) {
					setMenuOpen(false);
					toggle.focus();
				}
			});
			document.addEventListener('click', (e) => {
				if (collapse.classList.contains('is-open') && navbar && !navbar.contains(e.target)) {
					setMenuOpen(false);
				}
			});
		}

		const setActiveNav = (sectionName) => {
			for (const link of navLinks) {
				const li = link.closest('li');
				if (li) {
					li.classList.toggle('active', link.getAttribute('data-nav-section') === sectionName);
				}
			}
		};

		for (const link of navLinks) {
			link.addEventListener('click', (event) => {
				const section = link.getAttribute('data-nav-section');
				const target = document.querySelector(`section[data-section="${section}"]`);
				setMenuOpen(false);
				setActiveNav(section);
				if (target) {
					const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 55);
					window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
					if (window.history && window.history.replaceState) {
						window.history.replaceState(null, '', `#${section}`);
					}
					event.preventDefault();
				}
			});
		}

		let ticking = false;
		const onScrollOrResize = () => {
			ticking = false;
			// Batch all DOM reads before any DOM writes to avoid forced synchronous reflow
			const scrollY = window.scrollY;
			const isScrolled = scrollY > 5;
			let active = null;
			if (sections.length) {
				active = sections[0].getAttribute('data-section');
				const nearBottom =
					window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
				if (nearBottom) {
					active = sections[sections.length - 1].getAttribute('data-section');
				} else {
					for (const sec of sections) {
						if (sec.getBoundingClientRect().top <= 160) {
							active = sec.getAttribute('data-section');
						}
					}
				}
			}
			if (navbar) {
				navbar.classList.toggle('scrolled', isScrolled);
			}
			if (active) {
				setActiveNav(active);
			}
		};

		const scheduleUpdate = () => {
			if (!ticking) {
				ticking = true;
				window.requestAnimationFrame(onScrollOrResize);
			}
		};

		window.addEventListener('scroll', scheduleUpdate, { passive: true });
		window.addEventListener('resize', scheduleUpdate, { passive: true });
		if (window.location.hash) {
			window.addEventListener('load', scheduleUpdate, { once: true });
		}
	};

	/*----------------------------------------
		Lightweight desktop parallax (GPU-composited)
	----------------------------------------*/
	const initParallax = () => {
		if (isTouchDevice() || prefersReducedMotion()) return;
		const items = Array.from(document.querySelectorAll('.probootstrap-section-bg[data-parallax]'))
			.map((el) => ({ el, img: el.querySelector('.section-bg-img') }))
			.filter((item) => item.img);
		if (!items.length) return;

		let ticking = false;
		const update = () => {
			ticking = false;
			const vh = window.innerHeight;
			// Read phase
			const shifts = items.map(({ el }) => {
				const rect = el.getBoundingClientRect();
				if (rect.bottom < 0 || rect.top > vh) return null;
				const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
				return Math.round(progress * -50);
			});
			// Write phase
			for (let i = 0; i < items.length; i++) {
				if (shifts[i] !== null) {
					items[i].img.style.transform = `translate3d(0, ${shifts[i]}px, 0)`;
				}
			}
		};

		const schedule = () => {
			if (!ticking) {
				ticking = true;
				window.requestAnimationFrame(update);
			}
		};

		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
		if (window.location.hash) {
			window.addEventListener('load', schedule, { once: true });
		}
	};

	/*----------------------------------------
		Schedule: highlight today in Europe/Minsk
	----------------------------------------*/
	const initScheduleToday = () => {
		let iso = '';
		try {
			const parts = new Intl.DateTimeFormat('en-CA', {
				timeZone: 'Europe/Minsk',
				year: 'numeric',
				month: '2-digit',
				day: '2-digit'
			}).formatToParts(new Date());
			const get = (type) => (parts.find((p) => p.type === type) || {}).value || '';
			const y = get('year');
			const m = get('month');
			const d = get('day');
			if (y && m && d) iso = `${y}-${m}-${d}`;
		} catch {
			iso = '';
		}
		if (!iso) {
			const now = new Date();
			const pad = (n) => String(n).padStart(2, '0');
			iso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
		}
		const card = document.querySelector(`.schedule-day[data-date="${iso}"]`);
		if (card) card.classList.add('is-today');
	};

	/*----------------------------------------
		Schedule: share (mobile) & copy (desktop) formatted text
	----------------------------------------*/
	const initScheduleShare = () => {
		const actions = document.querySelector('.schedule-actions');
		const copyBtn = document.getElementById('schedule-copy-btn');
		const shareBtn = document.getElementById('schedule-share-btn');
		const statusEl = document.getElementById('schedule-share-status');
		if (!actions || !copyBtn || !shareBtn) return;

		const SHARE_TITLE = 'Расписание богослужений — Приход свв. Петра и Февронии, Брест';
		let resetTimer = null;

		if (isTouchDevice()) {
			actions.classList.add('is-mobile-share');
		}

		const cleanText = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

		const buildScheduleText = () => {
			const lines = [
				'☦️ Расписание богослужений',
				'Приход свв. Петра и Февронии Муромских, г. Брест'
			];
			const period = cleanText(document.querySelector('.schedule-period'));
			if (period) lines.push(`📅 ${period}`);

			const dayBlocks = [];
			const cards = document.querySelectorAll('.schedule-grid .schedule-day');
			for (const card of cards) {
				const heading = card.querySelector('.schedule-date');
				const weekday = cleanText(heading && heading.querySelector('.schedule-weekday'));
				let dateText = '';
				if (heading) {
					const clone = heading.cloneNode(true);
					const cloneWeekday = clone.querySelector('.schedule-weekday');
					if (cloneWeekday) cloneWeekday.remove();
					dateText = cleanText(clone);
				}

				const block = [`▸ ${dateText}${weekday ? ` (${weekday})` : ''}`];
				const items = card.querySelectorAll('.schedule-list > li');
				for (const li of items) {
					if (li.classList.contains('schedule-note')) {
						const note = cleanText(li);
						if (note) block.push(`  ✦ ${note}`);
					} else {
						const time = cleanText(li.querySelector('time'));
						const desc = cleanText(li.querySelector('span'));
						if (time && desc) {
							block.push(`  ${time} — ${desc}`);
						} else {
							const fallback = cleanText(li);
							if (fallback) block.push(`  ${fallback}`);
						}
					}
				}
				dayBlocks.push(block.join('\n'));
			}

			if (dayBlocks.length) {
				lines.push('', dayBlocks.join('\n\n'));
			}

			return lines.join('\n');
		};

		const fallbackCopy = (text) => {
			const textarea = document.createElement('textarea');
			textarea.value = text;
			textarea.setAttribute('readonly', '');
			textarea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
			document.body.appendChild(textarea);
			textarea.focus();
			textarea.select();
			try {
				textarea.setSelectionRange(0, text.length);
			} catch {
				// ignore on unsupported browsers
			}
			let ok = false;
			try {
				ok = document.execCommand('copy');
			} catch {
				ok = false;
			}
			textarea.remove();
			return ok;
		};

		const copyText = async (text) => {
			if (navigator.clipboard && window.isSecureContext) {
				try {
					await navigator.clipboard.writeText(text);
					return true;
				} catch {
					return fallbackCopy(text);
				}
			}
			return fallbackCopy(text);
		};

		const showCopied = (btn) => {
			btn.classList.add('is-copied');
			if (statusEl) {
				statusEl.textContent = 'Скопировано';
				statusEl.classList.add('is-visible');
			}
			if (resetTimer) clearTimeout(resetTimer);
			resetTimer = setTimeout(() => {
				copyBtn.classList.remove('is-copied');
				shareBtn.classList.remove('is-copied');
				if (statusEl) statusEl.classList.remove('is-visible');
			}, 2200);
		};

		copyBtn.addEventListener('click', async () => {
			if (await copyText(buildScheduleText())) {
				showCopied(copyBtn);
			}
		});

		shareBtn.addEventListener('click', async () => {
			const text = buildScheduleText();
			if (typeof navigator.share === 'function') {
				try {
					await navigator.share({ title: SHARE_TITLE, text });
					return;
				} catch (err) {
					if (err && err.name === 'AbortError') return;
				}
			}
			if (await copyText(text)) {
				showCopied(shareBtn);
			}
		});
	};

	const init = () => {
		initScheduleToday();
		initScheduleShare();
		initSlider();
		initReveal();
		initNavbar();
		initParallax();
	};

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
