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
		if (navbar && window.scrollY > 5) {
			navbar.classList.add('scrolled');
		}
		if (window.location.hash) {
			window.addEventListener('load', scheduleUpdate, { once: true });
		}
	};

	/*----------------------------------------
		Smooth GPU-composited scroll parallax (desktop + mobile)
	----------------------------------------*/
	const initParallax = () => {
		if (prefersReducedMotion()) return;
		const items = Array.from(document.querySelectorAll('[data-parallax]'))
			.map((el) => ({ el, img: el.querySelector('.section-bg-img') }))
			.filter((item) => item.img);
		if (!items.length) return;

		let ticking = false;
		const update = () => {
			ticking = false;
			const vh = window.innerHeight || 1;
			const isSmall = window.innerWidth < 768;
			const maxShift = isSmall ? 65 : 105;
			const factor = isSmall ? 120 : 200;

			// Read phase
			const shifts = items.map(({ el }) => {
				const rect = el.getBoundingClientRect();
				if (rect.bottom < -120 || rect.top > vh + 120) return null;
				const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
				return Math.max(-maxShift, Math.min(maxShift, Math.round(progress * -factor)));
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
		window.addEventListener('load', schedule, { once: true });
		update();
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

	const escapeHtml = (value) =>
		String(value == null ? '' : value)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');

	const extractYouTubeId = (input) => {
		if (!input) return '';
		const str = String(input).trim();
		if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
		const match = str.match(
			/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
		);
		return match ? match[1] : '';
	};

	const copyString = async (text) => {
		if (navigator.clipboard && window.isSecureContext) {
			try {
				await navigator.clipboard.writeText(text);
				return true;
			} catch {
				// fallback below
			}
		}
		const textarea = document.createElement('textarea');
		textarea.value = text;
		textarea.setAttribute('readonly', '');
		textarea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
		document.body.appendChild(textarea);
		textarea.focus();
		textarea.select();
		let ok = false;
		try {
			ok = document.execCommand('copy');
		} catch {
			ok = false;
		}
		textarea.remove();
		return ok;
	};

	let closeSearchModal = null;
	let closeAnnouncementsModal = null;

	const syncBodyModalLock = () => {
		const anyOpen = Boolean(
			document.querySelector('.media-modal.is-open, .search-modal.is-open, .announcements-modal.is-open')
		);
		document.body.classList.toggle('modal-open', anyOpen);
	};

	const closeMobileNavIfOpen = () => {
		const collapse = document.getElementById('navbar-collapse');
		const toggle = document.querySelector('.navbar-toggle');
		if (collapse && collapse.classList.contains('is-open')) {
			collapse.classList.remove('is-open');
			if (toggle) {
				toggle.classList.add('collapsed');
				toggle.setAttribute('aria-expanded', 'false');
			}
		}
	};

	const SVG = {
		arrowRight:
			'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
		arrowLeft:
			'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>',
		photo:
			'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>',
		video:
			'<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>',
		playBig:
			'<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>',
		zoom:
			'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>',
		close:
			'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
		prev:
			'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>',
		next:
			'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>',
		copy:
			'<svg class="schedule-action-icon schedule-icon-default" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
		share:
			'<svg class="schedule-action-icon schedule-icon-default" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>',
		checkAction:
			'<svg class="schedule-action-icon schedule-icon-check" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
		check:
			'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
		eye:
			'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>'
	};

	/*----------------------------------------
		View Metrics & Relevance Ranking
	----------------------------------------*/
	const ViewStats = (() => {
		const KEY = 'parish-view-stats-v2';
		const loadStore = () => {
			try {
				const raw = localStorage.getItem(KEY);
				return raw ? JSON.parse(raw) : {};
			} catch {
				return {};
			}
		};
		const saveStore = (store) => {
			try {
				localStorage.setItem(KEY, JSON.stringify(store));
			} catch {
				// ignore storage limits
			}
		};

		const fmt = (n) => Number(n || 0).toLocaleString('ru-RU');

		const get = (type, item) => {
			const store = loadStore();
			const entry = store[`${type}:${item.id}`] || { views: 0, seen: false };
			const views = (item.views || 0) + (entry.views || 0);
			const uniqueViews = (item.uniqueViews || 0) + (entry.seen ? 1 : 0);
			const recentViews = (item.recentViews || 0) + (entry.views || 0);
			const ts = item.isoDate ? Date.parse(item.isoDate) : 0;
			const yearBonus = ts ? Math.max(0, (ts - Date.parse('2020-01-01')) / 86400000) * 0.18 : 0;
			const mediaBonus =
				(Array.isArray(item.photos) && item.photos.length > 1 ? 50 : 0) +
				(Array.isArray(item.videos) && item.videos.length > 0 ? 75 : 0);
			const relevanceScore = recentViews * 4.2 + uniqueViews * 0.45 + yearBonus + mediaBonus;
			return { views, uniqueViews, recentViews, relevanceScore };
		};

		const record = (type, item) => {
			if (!item || !item.id) return get(type, item || {});
			const store = loadStore();
			const k = `${type}:${item.id}`;
			const entry = store[k] || { views: 0, seen: false };
			entry.views = (entry.views || 0) + 1;
			entry.seen = true;
			store[k] = entry;
			saveStore(store);
			return get(type, item);
		};

		const sortItems = (type, list, mode) => {
			const copy = [...list];
			if (mode === 'oldest') {
				return copy.sort((a, b) => (a.isoDate || '').localeCompare(b.isoDate || ''));
			}
			if (mode === 'popular') {
				return copy.sort((a, b) => get(type, b).uniqueViews - get(type, a).uniqueViews);
			}
			if (mode === 'relevant') {
				return copy.sort((a, b) => get(type, b).relevanceScore - get(type, a).relevanceScore);
			}
			// default: newest first
			return copy.sort((a, b) => (b.isoDate || '').localeCompare(a.isoDate || ''));
		};

		const renderCardStats = (stats) =>
			'<div class="card-stats" aria-label="Уникальные просмотры">' +
				`<span class="stat-item" title="Уникальные просмотры">${SVG.eye}${fmt(stats.uniqueViews)}</span>` +
			'</div>';

		const renderDetailStats = (stats) =>
			'<div class="detail-stats-bar" aria-label="Уникальные просмотры">' +
				`<span class="detail-stat-chip" title="Уникальные просмотры">${SVG.eye}<span>Просмотров:</span> <strong>${fmt(stats.uniqueViews)}</strong></span>` +
			'</div>';

		return { get, record, sortItems, renderCardStats, renderDetailStats, fmt };
	})();

	/*----------------------------------------
		Universal In-Site Media Lightbox Modal (Photo + YouTube / HTML5 Video)
	----------------------------------------*/
	const MediaModal = (() => {
		let modal = null;
		let stage = null;
		let counterEl = null;
		let titleEl = null;
		let captionEl = null;
		let prevBtn = null;
		let nextBtn = null;
		let closeBtn = null;
		let items = [];
		let index = 0;
		let lastTrigger = null;
		let touchStartX = null;
		let demoTimer = null;
		let onItemView = null;

		const stopDemoTimer = () => {
			if (demoTimer) {
				clearInterval(demoTimer);
				demoTimer = null;
			}
		};

		const ensureModal = () => {
			if (modal) return;
			modal = document.createElement('div');
			modal.className = 'media-modal';
			modal.setAttribute('role', 'dialog');
			modal.setAttribute('aria-modal', 'true');
			modal.setAttribute('aria-label', 'Просмотр медиафайла');
			modal.innerHTML =
				'<div class="media-modal-inner">' +
					'<div class="media-modal-topbar">' +
						'<span class="media-modal-counter"></span>' +
						'<button type="button" class="media-modal-close" aria-label="Закрыть">' + SVG.close + '</button>' +
					'</div>' +
					'<div class="media-modal-stage">' +
						'<button type="button" class="media-modal-nav is-prev" aria-label="Предыдущий материал">' + SVG.prev + '</button>' +
						'<div class="media-modal-content"></div>' +
						'<button type="button" class="media-modal-nav is-next" aria-label="Следующий материал">' + SVG.next + '</button>' +
					'</div>' +
					'<div class="media-modal-caption">' +
						'<h3 class="media-modal-title"></h3>' +
						'<p class="media-modal-desc"></p>' +
					'</div>' +
				'</div>';
			document.body.appendChild(modal);

			stage = modal.querySelector('.media-modal-content');
			stage.style.width = '100%';
			stage.style.display = 'flex';
			stage.style.justifyContent = 'center';
			counterEl = modal.querySelector('.media-modal-counter');
			titleEl = modal.querySelector('.media-modal-title');
			captionEl = modal.querySelector('.media-modal-desc');
			prevBtn = modal.querySelector('.media-modal-nav.is-prev');
			nextBtn = modal.querySelector('.media-modal-nav.is-next');
			closeBtn = modal.querySelector('.media-modal-close');

			closeBtn.addEventListener('click', close);
			prevBtn.addEventListener('click', () => show(index - 1));
			nextBtn.addEventListener('click', () => show(index + 1));

			modal.addEventListener('click', (e) => {
				if (e.target === modal || e.target.classList.contains('media-modal-inner')) {
					close();
				}
			});

			document.addEventListener('keydown', (e) => {
				if (!modal || !modal.classList.contains('is-open')) return;
				if (document.querySelector('.search-modal.is-open, .announcements-modal.is-open')) return;
				const canNav = items.length > 1 && items[index] && items[index].type !== 'video';
				if (e.key === 'Escape') {
					close();
				} else if (e.key === 'ArrowLeft' && canNav) {
					show(index - 1);
				} else if (e.key === 'ArrowRight' && canNav) {
					show(index + 1);
				}
			});

			modal.addEventListener('touchstart', (e) => {
				if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
			}, { passive: true });

			modal.addEventListener('touchend', (e) => {
				const canNav = items.length > 1 && items[index] && items[index].type !== 'video';
				if (touchStartX === null || !e.changedTouches.length || !canNav) return;
				const dx = e.changedTouches[0].clientX - touchStartX;
				touchStartX = null;
				if (Math.abs(dx) > 45) {
					show(dx < 0 ? index + 1 : index - 1);
				}
			}, { passive: true });
		};

		const buildDemoPlayer = (item) => {
			const DURATION = 15;
			let elapsed = 0;
			let playing = true;

			const player = document.createElement('div');
			player.className = 'demo-video-player is-playing';
			const poster = item.poster || 'img/hero_bg_1-1400.webp';
			player.innerHTML =
				`<img class="demo-video-bg" src="${escapeHtml(poster)}" alt="" />` +
				'<div class="demo-video-scrim"></div>' +
				'<span class="demo-video-pill">Тестовый ролик · Демо-режим</span>' +
				'<div class="demo-video-center">' +
					'<svg class="demo-video-cross" width="28" height="34" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' +
						'<line x1="10" y1="2" x2="10" y2="22"></line>' +
						'<line x1="6.5" y1="5.5" x2="13.5" y2="5.5"></line>' +
						'<line x1="4" y1="10" x2="16" y2="10"></line>' +
						'<line x1="7" y1="16.8" x2="13" y2="18.6"></line>' +
					'</svg>' +
					`<p class="demo-video-title">${escapeHtml(item.title || 'Видео прихода')}</p>` +
					'<p class="demo-video-note">Здесь будет воспроизводиться видео с YouTube-канала прихода — прямо в этом окне, без перехода на сторонние сайты.</p>' +
				'</div>' +
				'<div class="demo-video-controls">' +
					'<button type="button" class="demo-play-btn" aria-label="Пауза">' +
						'<svg class="icon-pause" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>' +
						'<svg class="icon-play" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>' +
					'</button>' +
					'<div class="demo-progress-track" role="slider" aria-label="Позиция воспроизведения" aria-valuemin="0" aria-valuemax="15" aria-valuenow="0" tabindex="0">' +
						'<div class="demo-progress-fill"></div>' +
					'</div>' +
					'<span class="demo-time">0:00 / 0:15</span>' +
				'</div>';

			const playBtn = player.querySelector('.demo-play-btn');
			const track = player.querySelector('.demo-progress-track');
			const fill = player.querySelector('.demo-progress-fill');
			const timeEl = player.querySelector('.demo-time');

			const formatSec = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`;
			const syncUi = () => {
				const pct = Math.min(100, (elapsed / DURATION) * 100);
				fill.style.width = `${pct}%`;
				track.setAttribute('aria-valuenow', String(Math.floor(elapsed)));
				timeEl.textContent = `${formatSec(elapsed)} / 0:${DURATION}`;
				player.classList.toggle('is-playing', playing);
				playBtn.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести');
			};

			playBtn.addEventListener('click', () => {
				playing = !playing;
				syncUi();
			});

			track.addEventListener('click', (e) => {
				const rect = track.getBoundingClientRect();
				if (rect.width > 0) {
					const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
					elapsed = ratio * DURATION;
					syncUi();
				}
			});

			syncUi();
			stopDemoTimer();
			demoTimer = setInterval(() => {
				if (!playing) return;
				elapsed += 0.25;
				if (elapsed >= DURATION) elapsed = 0;
				syncUi();
			}, 250);

			return player;
		};

		const show = (nextIndex) => {
			if (!items.length) return;
			stopDemoTimer();
			index = (nextIndex + items.length) % items.length;
			const item = items[index];
			if (typeof onItemView === 'function') {
				onItemView(item);
			}
			stage.innerHTML = '';

			if (item.type === 'video') {
				const wrap = document.createElement('div');
				wrap.className = item.portrait
					? 'media-modal-video-wrap is-portrait-video'
					: 'media-modal-video-wrap';
				const ytId = extractYouTubeId(item.youtube);
				if (ytId) {
					const iframe = document.createElement('iframe');
					iframe.src =
						`https://www.youtube-nocookie.com/embed/${ytId}` +
						'?autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3';
					iframe.title = item.title || 'Видеоплеер';
					iframe.allow =
						'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
					iframe.allowFullscreen = true;
					iframe.referrerPolicy = 'strict-origin-when-cross-origin';
					wrap.appendChild(iframe);
				} else if (item.embedUrl) {
					const iframe = document.createElement('iframe');
					iframe.src = item.embedUrl;
					iframe.title = item.title || 'Видеоплеер';
					iframe.allow =
						'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
					iframe.allowFullscreen = true;
					iframe.referrerPolicy = 'strict-origin-when-cross-origin';
					wrap.appendChild(iframe);
				} else if (item.videoSrc) {
					const video = document.createElement('video');
					video.src = item.videoSrc;
					video.controls = true;
					video.autoplay = true;
					video.playsInline = true;
					wrap.appendChild(video);
				} else {
					wrap.appendChild(buildDemoPlayer(item));
				}
				stage.appendChild(wrap);
			} else {
				const img = document.createElement('img');
				img.className = 'media-modal-photo';
				img.src = item.src;
				img.alt = item.alt || item.title || '';
				img.decoding = 'async';
				stage.appendChild(img);
			}

			const hasMultiple = items.length > 1 && item.type !== 'video';
			prevBtn.classList.toggle('is-hidden', !hasMultiple);
			nextBtn.classList.toggle('is-hidden', !hasMultiple);
			counterEl.textContent = hasMultiple ? `${index + 1} / ${items.length}` : '';

			titleEl.textContent = item.title || '';
			titleEl.style.display = item.title ? '' : 'none';
			captionEl.textContent = item.caption || '';
			captionEl.style.display = item.caption ? '' : 'none';
		};

		const open = (list, startIndex = 0, triggerEl = null, viewCallback = null) => {
			if (!list || !list.length) return;
			ensureModal();
			items = list;
			onItemView = typeof viewCallback === 'function' ? viewCallback : null;
			lastTrigger = triggerEl || document.activeElement;
			modal.classList.add('is-open');
			syncBodyModalLock();
			show(startIndex);
			closeBtn.focus();
		};

		const close = () => {
			if (!modal || !modal.classList.contains('is-open')) return;
			stopDemoTimer();
			onItemView = null;
			modal.classList.remove('is-open');
			syncBodyModalLock();
			stage.innerHTML = ''; // stops YouTube/HTML5 playback immediately
			if (lastTrigger && typeof lastTrigger.focus === 'function') {
				lastTrigger.focus();
			}
			lastTrigger = null;
		};

		return { open, close };
	})();

	/*----------------------------------------
		Copy (desktop) & Share (mobile) page URL action (matches schedule buttons)
	----------------------------------------*/
	const renderPageShareHtml = (copyLabel, shareLabel) =>
		'<div class="detail-share-wrap" id="detail-share-actions">' +
			`<button type="button" class="schedule-action-btn schedule-btn-copy" id="detail-copy-btn" title="${escapeHtml(copyLabel)}" aria-label="${escapeHtml(copyLabel)}">` +
				SVG.copy +
				SVG.checkAction +
			'</button>' +
			`<button type="button" class="schedule-action-btn schedule-btn-share" id="detail-share-btn" title="${escapeHtml(shareLabel)}" aria-label="${escapeHtml(shareLabel)}">` +
				SVG.share +
				SVG.checkAction +
			'</button>' +
			'<span class="schedule-copy-toast" id="detail-share-status" role="status" aria-live="polite"></span>' +
		'</div>';

	const bindPageShareActions = (shareTitle) => {
		const wrap = document.getElementById('detail-share-actions');
		const copyBtn = document.getElementById('detail-copy-btn');
		const shareBtn = document.getElementById('detail-share-btn');
		const statusEl = document.getElementById('detail-share-status');
		if (!wrap || !copyBtn || !shareBtn) return;

		if (isTouchDevice()) {
			wrap.classList.add('is-mobile-share');
		}

		let resetTimer = null;
		const showCopied = (btn) => {
			btn.classList.add('is-copied');
			if (statusEl) {
				statusEl.textContent = 'Ссылка скопирована';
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
			if (await copyString(window.location.href)) {
				showCopied(copyBtn);
			}
		});

		shareBtn.addEventListener('click', async () => {
			const url = window.location.href;
			if (typeof navigator.share === 'function') {
				try {
					await navigator.share({ title: shareTitle || document.title, url });
					return;
				} catch (err) {
					if (err && err.name === 'AbortError') return;
				}
			}
			if (await copyString(url)) {
				showCopied(shareBtn);
			}
		});
	};

	const renderMediaBadges = (ev) => {
		const badges = [];
		const photosCount = Array.isArray(ev.photos) ? ev.photos.length : 0;
		const videosCount = Array.isArray(ev.videos) ? ev.videos.length : 0;
		if (photosCount > 1) {
			badges.push(
				`<span class="media-badge media-badge-icon" title="Фотографий: ${photosCount}" aria-label="Фотографий: ${photosCount}">${SVG.photo}<span>${photosCount}</span></span>`
			);
		}
		if (videosCount > 0) {
			badges.push(
				`<span class="media-badge media-badge-icon" title="Видео: ${videosCount}" aria-label="Видео: ${videosCount}">${SVG.video}<span>${videosCount}</span></span>`
			);
		}
		return badges.length ? `<div class="media-badges">${badges.join('')}</div>` : '';
	};

	const isPortraitPath = (src) =>
		/(?:img_1|petr-fevroniya|spiridon|gavriil|luka|efrosinia|egynsky|ishanhsanfr)(?:-\d+|-thumb)?\.webp|img\/articles\/(?:rozhdestvo-bogorodicy-cover|vozdvizhenie-freska|spiridon-ikona|gavriil-ikona|nektariy-ikona|iverskaya-ikona|kreshchenie-gospodne-ikona|obrezanie-gospodne-ikona|pasha-voskresenie-cover|uspenskij-post-ikona)\.jpg/i.test(
			src || ''
		);

	const attachAdaptiveMedia = (scope) => {
		if (!scope) return;
		const imgs = scope.querySelectorAll(
			'.hub-card-media img, .event-card-media img, .event-featured-media img, .gallery-card-media img, .article-card-media img'
		);
		imgs.forEach((img) => {
			const box = img.parentElement;
			if (!box || box.classList.contains('is-video')) return;
			const apply = () => {
				if (img.naturalWidth > 0 && img.naturalHeight > img.naturalWidth * 1.05) {
					box.classList.add('is-portrait');
				}
			};
			if (img.complete && img.naturalWidth > 0) {
				apply();
			} else {
				img.addEventListener('load', apply, { once: true });
			}
		});
	};

	const renderEventCardHtml = (ev) => {
		const href = `event.html?id=${encodeURIComponent(ev.id)}`;
		const thumb = ev.thumb || ev.image;
		const portraitCls = isPortraitPath(thumb) ? ' is-portrait' : '';
		const stats = ViewStats.get('event', ev);
		return (
			'<article class="event-card">' +
				`<a class="event-card-media${portraitCls}" href="${href}" tabindex="-1">` +
					`<img src="${escapeHtml(thumb)}" alt="${escapeHtml(ev.alt || ev.title)}" loading="lazy" decoding="async" />` +
					renderMediaBadges(ev) +
				'</a>' +
				'<div class="event-card-body">' +
					'<div class="event-meta">' +
						`<span class="event-date">${escapeHtml(ev.date)}</span>` +
					'</div>' +
					`<h3><a href="${href}">${escapeHtml(ev.title)}</a></h3>` +
					(ev.excerpt ? `<p class="event-excerpt">${escapeHtml(ev.excerpt)}</p>` : '') +
					ViewStats.renderCardStats(stats) +
					`<a class="btn-outline-warm" href="${href}">Подробнее ${SVG.arrowRight}</a>` +
				'</div>' +
			'</article>'
		);
	};

	const SORT_OPTIONS = [
		{ key: 'newest', label: 'Сначала новые' },
		{ key: 'popular', label: 'Популярные' },
		{ key: 'relevant', label: 'По релевантности' },
		{ key: 'oldest', label: 'Сначала старые' }
	];

	const renderDropdownHtml = (options, currentKey, attrName) => {
		const current = options.find((o) => o.key === currentKey) || options[0];
		const items = options.map(
			(opt) =>
				`<button type="button" class="sort-option${opt.key === current.key ? ' is-active' : ''}" role="menuitemradio" aria-checked="${opt.key === current.key ? 'true' : 'false'}" ${attrName}="${opt.key}">` +
					`<span>${opt.label}</span>` +
					`<span class="sort-option-check">${SVG.check}</span>` +
				'</button>'
		).join('');

		return (
			'<div class="sort-menu-row">' +
				'<div class="sort-dropdown">' +
					'<button type="button" class="sort-trigger" aria-haspopup="true" aria-expanded="false">' +
						'<svg class="sort-trigger-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>' +
						`<span>${current.label}</span>` +
						'<svg class="sort-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
					'</button>' +
					`<div class="sort-menu" role="menu">${items}</div>` +
				'</div>' +
			'</div>'
		);
	};

	const renderSortDropdownHtml = (currentKey, attrName) =>
		renderDropdownHtml(SORT_OPTIONS, currentKey, attrName);

	const bindSortDropdown = (container, attrName, onSelect) => {
		const dropdown = container.querySelector('.sort-dropdown');
		const trigger = container.querySelector('.sort-trigger');
		const menu = container.querySelector('.sort-menu');
		if (!dropdown || !trigger || !menu) return;

		const setOpen = (open) => {
			menu.classList.toggle('is-open', open);
			trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
		};

		trigger.addEventListener('click', (e) => {
			e.stopPropagation();
			setOpen(!menu.classList.contains('is-open'));
		});

		const onDocClick = (e) => {
			if (!dropdown.isConnected) {
				document.removeEventListener('click', onDocClick);
				document.removeEventListener('keydown', onKeyDown);
				return;
			}
			if (!dropdown.contains(e.target)) setOpen(false);
		};
		const onKeyDown = (e) => {
			if (!dropdown.isConnected) {
				document.removeEventListener('click', onDocClick);
				document.removeEventListener('keydown', onKeyDown);
				return;
			}
			if (e.key === 'Escape' && menu.classList.contains('is-open')) {
				setOpen(false);
				trigger.focus();
			}
		};
		document.addEventListener('click', onDocClick);
		document.addEventListener('keydown', onKeyDown);

		menu.querySelectorAll(`[${attrName}]`).forEach((btn) => {
			btn.addEventListener('click', () => {
				const val = btn.getAttribute(attrName) || 'newest';
				setOpen(false);
				onSelect(val);
			});
		});
	};

	/*----------------------------------------
		Events list page (events.html) — Compact sort dropdown + unique views
	----------------------------------------*/
	const initEventsPage = () => {
		const root = document.getElementById('events-app');
		const events = window.PARISH_EVENTS;
		if (!root || !Array.isArray(events)) return;

		let sortMode = 'newest';

		const render = () => {
			const sorted = ViewStats.sortItems('event', events, sortMode);
			const showFeatured = sortMode === 'newest' && sorted.length > 0;
			const featured = showFeatured ? sorted[0] : null;
			const gridItems = showFeatured ? sorted.slice(1) : sorted;

			let featuredHtml = '';
			if (featured) {
				const href = `event.html?id=${encodeURIComponent(featured.id)}`;
				const fStats = ViewStats.get('event', featured);
				featuredHtml =
					'<article class="event-featured">' +
						`<a class="event-featured-media" href="${href}">` +
							`<img src="${escapeHtml(featured.image)}" alt="${escapeHtml(featured.alt || featured.title)}" decoding="async" />` +
							renderMediaBadges(featured) +
						'</a>' +
						'<div class="event-featured-body">' +
							'<div class="event-meta">' +
								`<span class="event-date">${escapeHtml(featured.date)}</span>` +
							'</div>' +
							`<h2><a href="${href}">${escapeHtml(featured.title)}</a></h2>` +
							(featured.excerpt ? `<p class="event-excerpt">${escapeHtml(featured.excerpt)}</p>` : '') +
							ViewStats.renderCardStats(fStats) +
							`<a class="btn btn-primary btn-lg" href="${href}">Подробнее</a>` +
						'</div>' +
					'</article>';
			}

			const gridHtml = gridItems.length
				? `<div class="cards-grid">${gridItems.map((ev) => renderEventCardHtml(ev)).join('')}</div>`
				: '';

			root.innerHTML =
				renderSortDropdownHtml(sortMode, 'data-events-sort') +
				featuredHtml +
				gridHtml;

			bindSortDropdown(root, 'data-events-sort', (nextMode) => {
				sortMode = nextMode;
				render();
			});
			attachAdaptiveMedia(root);
		};

		render();
	};

	/*----------------------------------------
		Event detail page (event.html?id=...)
	----------------------------------------*/
	const initEventDetailPage = () => {
		const root = document.getElementById('event-detail-app');
		const events = window.PARISH_EVENTS;
		if (!root || !Array.isArray(events) || !events.length) return;

		const params = new URLSearchParams(window.location.search);
		const requestedId = params.get('id');
		const ev = events.find((item) => item.id === requestedId) || events[0];
		const stats = ViewStats.record('event', ev);

		document.title = `${ev.title} — События прихода свв. Петра и Февронии, Брест`;
		const metaDesc = document.querySelector('meta[name="description"]');
		if (metaDesc && ev.excerpt) metaDesc.setAttribute('content', ev.excerpt);

		const bcTitle = document.getElementById('breadcrumb-current');
		if (bcTitle) bcTitle.textContent = ev.title;

		const hasCustomPhotos = Array.isArray(ev.photos) && ev.photos.length > 0;
		const photos = hasCustomPhotos
			? ev.photos
			: [{ src: ev.image, thumb: ev.thumb || ev.image, alt: ev.alt || ev.title, caption: ev.title }];

		const videos = Array.isArray(ev.videos) ? ev.videos : [];
		const isSingleVideoCover = !hasCustomPhotos && videos.length === 1;
		const paragraphs = Array.isArray(ev.description) && ev.description.length
			? ev.description
			: (ev.excerpt ? [ev.excerpt] : []);

		const quoteHtml = ev.quote
			? `<blockquote class="detail-quote"><p>${escapeHtml(ev.quote.text)}</p>` +
				(ev.quote.author ? `<cite>— ${escapeHtml(ev.quote.author)}</cite>` : '') +
				'</blockquote>'
			: '';

		const photosBlockHtml =
			photos.length > 1
				? '<section class="detail-subblock" aria-labelledby="event-photos-heading">' +
						`<h2 class="detail-subblock-title" id="event-photos-heading">${SVG.photo} Фотографии события (${photos.length})</h2>` +
						'<div class="detail-photo-grid">' +
							photos
								.map(
									(p, idx) =>
										`<button type="button" class="detail-photo-tile" data-event-photo="${idx}" aria-label="Открыть фото: ${escapeHtml(p.caption || p.alt || ev.title)}">` +
											`<img src="${escapeHtml(p.thumb || p.src)}" alt="${escapeHtml(p.alt || ev.title)}" loading="lazy" decoding="async" />` +
										'</button>'
								)
								.join('') +
						'</div>' +
					'</section>'
				: '';

		const videosBlockHtml =
			videos.length && !isSingleVideoCover
				? '<section class="detail-subblock" aria-labelledby="event-videos-heading">' +
						`<h2 class="detail-subblock-title" id="event-videos-heading">${SVG.video} Видеоматериалы</h2>` +
						`<div class="detail-video-grid${videos.length === 1 ? ' is-single' : ''}">` +
							videos
								.map((v, idx) => {
									const ytId = extractYouTubeId(v.youtube);
									const poster = v.poster || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : ev.image);
									return (
										`<button type="button" class="gallery-card" data-event-video="${idx}" aria-label="Смотреть видео: ${escapeHtml(v.title)}">` +
											'<div class="gallery-card-media is-video">' +
												`<img src="${escapeHtml(poster)}" alt="${escapeHtml(v.title)}" loading="lazy" decoding="async" />` +
												`<span class="play-ring" aria-hidden="true">${SVG.playBig}</span>` +
											'</div>' +
											'<div class="gallery-card-body">' +
												'<div class="gallery-card-meta"><span>Просмотр на сайте</span></div>' +
												`<p class="gallery-card-title">${escapeHtml(v.title)}</p>` +
												(v.caption ? `<p class="gallery-card-caption">${escapeHtml(v.caption)}</p>` : '') +
											'</div>' +
										'</button>'
									);
								})
								.join('') +
						'</div>' +
					'</section>'
				: '';

		const coverHtml = isSingleVideoCover
			? '<figure class="detail-cover is-video-cover">' +
					`<button type="button" class="detail-cover-btn" data-event-video="0" aria-label="Смотреть видео: ${escapeHtml(videos[0].title || ev.title)}">` +
						`<img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.alt || ev.title)}" decoding="async" />` +
						`<span class="play-ring" aria-hidden="true">${SVG.playBig}</span>` +
					'</button>' +
					`<figcaption>${escapeHtml(videos[0].caption || ev.title)}</figcaption>` +
				'</figure>'
			: '<figure class="detail-cover">' +
					`<button type="button" class="detail-cover-btn" data-event-photo="0" aria-label="Открыть фотографию в полном размере">` +
						`<img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.alt || ev.title)}" decoding="async" />` +
						`<span class="zoom-pill">${SVG.zoom} Увеличить</span>` +
					'</button>' +
					`<figcaption>${escapeHtml(photos[0].caption || ev.title)}</figcaption>` +
				'</figure>';

		const related = events.filter((item) => item.id !== ev.id).slice(0, 3);
		const relatedHtml = related.length
			? '<section class="related-section" aria-labelledby="related-events-heading">' +
					'<h2 class="related-title" id="related-events-heading">Другие события прихода</h2>' +
					`<div class="cards-grid">${related.map((item) => renderEventCardHtml(item)).join('')}</div>` +
				'</section>'
			: '';

		const proseHtml = (paragraphs.length || quoteHtml)
			? '<div class="detail-prose">' +
					paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('') +
					quoteHtml +
				'</div>'
			: '';

		root.innerHTML =
			'<article class="detail-card">' +
				'<header class="detail-header">' +
					'<div class="detail-meta-row">' +
						'<div class="detail-meta-left">' +
							`<span class="event-date">${escapeHtml(ev.date)}</span>` +
						'</div>' +
						renderPageShareHtml('Скопировать ссылку на событие', 'Поделиться событием') +
					'</div>' +
					`<h1>${escapeHtml(ev.title)}</h1>` +
					(ev.excerpt ? `<p class="detail-lead">${escapeHtml(ev.excerpt)}</p>` : '') +
					ViewStats.renderDetailStats(stats) +
				'</header>' +
				coverHtml +
				proseHtml +
				photosBlockHtml +
				videosBlockHtml +
				'<div class="detail-footer-nav">' +
					`<a class="btn-outline-warm" href="events.html">${SVG.arrowLeft} Все события</a>` +
					`<a class="btn-outline-warm" href="gallery.html">Перейти в галерею ${SVG.arrowRight}</a>` +
				'</div>' +
			'</article>' +
			relatedHtml;

		const modalPhotos = photos.map((p) => ({
			type: 'photo',
			src: p.src,
			alt: p.alt || ev.title,
			title: ev.title,
			caption: p.caption || ''
		}));

		const modalVideos = videos.map((v) => ({
			type: 'video',
			demo: Boolean(v.demo),
			youtube: v.youtube,
			embedUrl: v.embedUrl,
			videoSrc: v.videoSrc,
			portrait: Boolean(v.portrait),
			poster: v.poster || ev.image,
			title: v.title,
			caption: v.caption || ''
		}));

		root.querySelectorAll('[data-event-photo]').forEach((btn) => {
			btn.addEventListener('click', () => {
				const idx = Number(btn.getAttribute('data-event-photo')) || 0;
				MediaModal.open(modalPhotos, idx, btn);
			});
		});

		root.querySelectorAll('[data-event-video]').forEach((btn) => {
			btn.addEventListener('click', () => {
				const idx = Number(btn.getAttribute('data-event-video')) || 0;
				if (modalVideos[idx]) {
					MediaModal.open([modalVideos[idx]], 0, btn);
				}
			});
		});

		bindPageShareActions(ev.title);
	};

	/*----------------------------------------
		Gallery page (gallery.html) — Sort by date / popularity / relevance + views
	----------------------------------------*/
	const initGalleryPage = () => {
		const root = document.getElementById('gallery-app');
		const allItems = window.PARISH_GALLERY;
		if (!root || !Array.isArray(allItems)) return;

		let sortMode = 'newest';

		const updateCardViewsInDom = (item) => {
			if (!item || !item.id) return;
			const stats = ViewStats.record('gallery', item);
			const card = root.querySelector(`[data-gallery-id="${item.id}"]`);
			if (!card) return;
			const statsEl = card.querySelector('.card-stats');
			if (statsEl) {
				statsEl.outerHTML = ViewStats.renderCardStats(stats);
			}
		};

		const render = () => {
			const sorted = ViewStats.sortItems('gallery', allItems, sortMode);

			const cardsHtml = sorted.length
				? '<div class="gallery-grid">' +
					sorted
						.map((item, idx) => {
							const stats = ViewStats.get('gallery', item);
							if (item.type === 'video') {
								const ytId = extractYouTubeId(item.youtube);
								const poster = item.poster || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '');
								return (
									`<button type="button" class="gallery-card" data-gallery-index="${idx}" data-gallery-id="${escapeHtml(item.id)}" aria-label="Смотреть видео: ${escapeHtml(item.title)}">` +
										'<div class="gallery-card-media is-video">' +
											`<img src="${escapeHtml(poster)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />` +
											`<span class="play-ring" aria-hidden="true">${SVG.playBig}</span>` +
										'</div>' +
										'<div class="gallery-card-body">' +
											`<div class="gallery-card-meta"><span>${escapeHtml(item.date || 'Видео')}</span></div>` +
											`<p class="gallery-card-title">${escapeHtml(item.title)}</p>` +
											ViewStats.renderCardStats(stats) +
										'</div>' +
									'</button>'
								);
							}
							const photoThumb = item.thumb || item.src;
							const portraitCls = isPortraitPath(photoThumb) ? ' is-portrait' : '';
							return (
								`<button type="button" class="gallery-card" data-gallery-index="${idx}" data-gallery-id="${escapeHtml(item.id)}" aria-label="Открыть фото: ${escapeHtml(item.title)}">` +
									`<div class="gallery-card-media${portraitCls}">` +
										`<img src="${escapeHtml(photoThumb)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />` +
										`<span class="photo-zoom-hint" aria-hidden="true">${SVG.zoom}</span>` +
									'</div>' +
									'<div class="gallery-card-body">' +
										`<div class="gallery-card-meta"><span>${escapeHtml(item.date || 'Фото')}</span></div>` +
										`<p class="gallery-card-title">${escapeHtml(item.title)}</p>` +
										ViewStats.renderCardStats(stats) +
									'</div>' +
								'</button>'
							);
						})
						.join('') +
					'</div>'
				: '<div class="empty-state"><p>Материалы пока не добавлены.</p></div>';

			root.innerHTML =
				renderSortDropdownHtml(sortMode, 'data-gallery-sort') +
				cardsHtml;

			bindSortDropdown(root, 'data-gallery-sort', (nextMode) => {
				sortMode = nextMode || 'newest';
				render();
			});

			const openGalleryItem = (idx, trigger) => {
				const item = sorted[idx];
				if (!item) return;
				if (item.type === 'video') {
					MediaModal.open([item], 0, trigger, updateCardViewsInDom);
				} else {
					const photoItems = sorted.filter((entry) => entry.type !== 'video');
					const photoIdx = Math.max(0, photoItems.indexOf(item));
					MediaModal.open(photoItems, photoIdx, trigger, updateCardViewsInDom);
				}
			};

			root.querySelectorAll('[data-gallery-index]').forEach((btn) => {
				btn.addEventListener('click', () => {
					const idx = Number(btn.getAttribute('data-gallery-index')) || 0;
					openGalleryItem(idx, btn);
				});
			});
			attachAdaptiveMedia(root);
		};

		render();

		// Open specific item directly if navigated from global search (#item=...)
		const openFromHash = () => {
			const hashMatch = window.location.hash.match(/^#item=(.+)$/);
			if (!hashMatch) return;
			const targetId = decodeURIComponent(hashMatch[1]);
			const sorted = ViewStats.sortItems('gallery', allItems, sortMode);
			const idx = sorted.findIndex((item) => item.id === targetId);
			if (idx >= 0) {
				const item = sorted[idx];
				if (item.type === 'video') {
					MediaModal.open([item], 0, null, updateCardViewsInDom);
				} else {
					const photoItems = sorted.filter((entry) => entry.type !== 'video');
					const photoIdx = Math.max(0, photoItems.indexOf(item));
					MediaModal.open(photoItems, photoIdx, null, updateCardViewsInDom);
				}
			}
		};
		openFromHash();
		window.addEventListener('hashchange', openFromHash);
	};

	/*----------------------------------------
		Articles list page (articles.html) — Clean sorting + view metrics
	----------------------------------------*/
	const calcReadTime = (art) => {
		if (!art) return '';
		if (art.readTime) return art.readTime;
		const chunks = [art.title || '', art.excerpt || ''];
		for (const block of art.content || []) {
			if (block.text) chunks.push(block.text);
			if (Array.isArray(block.items)) chunks.push(block.items.join(' '));
		}
		const words = chunks
			.join(' ')
			.trim()
			.split(/\s+/)
			.filter(Boolean).length;
		const mins = Math.max(1, Math.round(words / 180));
		return `${mins} мин чтения`;
	};

	const renderArticleCardHtml = (art) => {
		const href = `article.html?id=${encodeURIComponent(art.id)}`;
		const thumb = art.coverThumb || art.cover;
		const portraitCls = isPortraitPath(thumb) ? ' is-portrait' : '';
		const stats = ViewStats.get('article', art);
		const readTime = calcReadTime(art);
		return (
			'<article class="article-card">' +
				`<a class="article-card-media${portraitCls}" href="${href}" tabindex="-1">` +
					`<img src="${escapeHtml(thumb)}" alt="${escapeHtml(art.coverAlt || art.title)}" loading="lazy" decoding="async" />` +
				'</a>' +
				'<div class="article-card-body">' +
					'<div class="article-meta">' +
						`<span class="event-date">${escapeHtml(art.date)}</span>` +
						(readTime ? `<span class="meta-dot">·</span><span>${escapeHtml(readTime)}</span>` : '') +
					'</div>' +
					`<h2><a href="${href}">${escapeHtml(art.title)}</a></h2>` +
					`<p class="article-excerpt">${escapeHtml(art.excerpt)}</p>` +
					ViewStats.renderCardStats(stats) +
					`<a class="btn-outline-warm" href="${href}">Читать статью ${SVG.arrowRight}</a>` +
				'</div>' +
			'</article>'
		);
	};

	const initArticlesPage = () => {
		const root = document.getElementById('articles-app');
		const articles = window.PARISH_ARTICLES;
		if (!root || !Array.isArray(articles)) return;

		let sortMode = 'newest';

		const render = () => {
			const sorted = ViewStats.sortItems('article', articles, sortMode);

			root.innerHTML =
				renderSortDropdownHtml(sortMode, 'data-articles-sort') +
				`<div class="articles-grid">${sorted.map((art) => renderArticleCardHtml(art)).join('')}</div>`;

			bindSortDropdown(root, 'data-articles-sort', (nextMode) => {
				sortMode = nextMode;
				render();
			});
			attachAdaptiveMedia(root);
		};

		render();
	};

	/*----------------------------------------
		Article detail page (article.html?id=...)
	----------------------------------------*/
	const initArticleDetailPage = () => {
		const root = document.getElementById('article-detail-app');
		const articles = window.PARISH_ARTICLES;
		if (!root || !Array.isArray(articles) || !articles.length) return;

		const params = new URLSearchParams(window.location.search);
		const requestedId = params.get('id');
		const art = articles.find((item) => item.id === requestedId) || articles[0];
		const stats = ViewStats.record('article', art);

		document.title = `${art.title} — Духовное чтение | Приход свв. Петра и Февронии`;
		const metaDesc = document.querySelector('meta[name="description"]');
		if (metaDesc && art.excerpt) metaDesc.setAttribute('content', art.excerpt);

		const bcTitle = document.getElementById('breadcrumb-current');
		if (bcTitle) bcTitle.textContent = art.title;

		const modalPhotos = [
			{
				type: 'photo',
				src: art.cover,
				alt: art.coverAlt || art.title,
				title: art.title,
				caption: art.coverCaption || ''
			}
		];

		const contentHtml = (art.content || [])
			.map((block) => {
				if (block.type === 'h2') {
					return `<h2>${escapeHtml(block.text)}</h2>`;
				}
				if (block.type === 'quote') {
					return (
						'<blockquote class="detail-quote">' +
							`<p>${escapeHtml(block.text)}</p>` +
							(block.author ? `<cite>— ${escapeHtml(block.author)}</cite>` : '') +
						'</blockquote>'
					);
				}
				if (block.type === 'list' && Array.isArray(block.items)) {
					return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
				}
				if (block.type === 'image') {
					const photoIndex = modalPhotos.length;
					modalPhotos.push({
						type: 'photo',
						src: block.src,
						alt: block.alt || art.title,
						title: art.title,
						caption: block.caption || ''
					});
					return (
						'<figure class="detail-inline-figure">' +
							`<button type="button" data-article-photo="${photoIndex}" aria-label="Увеличить изображение: ${escapeHtml(block.alt || art.title)}">` +
								`<img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt || art.title)}" loading="lazy" decoding="async" />` +
								`<span class="zoom-pill">${SVG.zoom} Увеличить</span>` +
							'</button>' +
							(block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : '') +
						'</figure>'
					);
				}
				return `<p>${escapeHtml(block.text)}</p>`;
			})
			.join('');

		const related = articles.filter((item) => item.id !== art.id).slice(0, 2);
		const relatedHtml = related.length
			? '<section class="related-section" aria-labelledby="related-articles-heading">' +
					'<h2 class="related-title" id="related-articles-heading">Читайте также</h2>' +
					`<div class="articles-grid">${related.map((item) => renderArticleCardHtml(item)).join('')}</div>` +
				'</section>'
			: '';

		const isPortraitCover = isPortraitPath(art.cover);
		const readTime = calcReadTime(art);
		const sourceHtml = art.source
			? `<aside class="article-source-box"><strong>Источник:</strong> ${escapeHtml(art.source)}</aside>`
			: '';

		root.innerHTML =
			'<article class="detail-card">' +
				'<header class="detail-header">' +
					'<div class="detail-meta-row">' +
						'<div class="detail-meta-left">' +
							`<span class="event-date">${escapeHtml(art.date)}</span>` +
							(readTime ? `<span class="meta-dot">·</span><span>${escapeHtml(readTime)}</span>` : '') +
							(art.author ? `<span class="meta-dot">·</span><span>${escapeHtml(art.author)}</span>` : '') +
						'</div>' +
						renderPageShareHtml('Скопировать ссылку на статью', 'Поделиться статьёй') +
					'</div>' +
					`<h1>${escapeHtml(art.title)}</h1>` +
					`<p class="detail-lead">${escapeHtml(art.excerpt)}</p>` +
					ViewStats.renderDetailStats(stats) +
				'</header>' +
				`<figure class="detail-cover${isPortraitCover ? ' is-portrait' : ''}">` +
					'<button type="button" class="detail-cover-btn" data-article-photo="0" aria-label="Открыть иллюстрацию в полном размере">' +
						`<img src="${escapeHtml(art.cover)}" alt="${escapeHtml(art.coverAlt || art.title)}" decoding="async" />` +
						`<span class="zoom-pill">${SVG.zoom} Увеличить</span>` +
					'</button>' +
					(art.coverCaption ? `<figcaption>${escapeHtml(art.coverCaption)}</figcaption>` : '') +
				'</figure>' +
				`<div class="detail-prose">${contentHtml}${sourceHtml}</div>` +
				'<div class="detail-footer-nav">' +
					`<a class="btn-outline-warm" href="articles.html">${SVG.arrowLeft} Все статьи</a>` +
					`<a class="btn-outline-warm" href="index.html#schedule">Расписание богослужений ${SVG.arrowRight}</a>` +
				'</div>' +
			'</article>' +
			relatedHtml;

		attachAdaptiveMedia(root);

		root.querySelectorAll('[data-article-photo]').forEach((btn) => {
			btn.addEventListener('click', () => {
				const idx = Number(btn.getAttribute('data-article-photo')) || 0;
				MediaModal.open(modalPhotos, idx, btn);
			});
		});

		bindPageShareActions(art.title);
	};

	/*----------------------------------------
		History page lightbox photos (history.html)
	----------------------------------------*/
	const initHistoryPage = () => {
		const buttons = Array.from(document.querySelectorAll('.js-history-photo'));
		if (!buttons.length) return;
		const photos = buttons.map((btn) => ({
			type: 'photo',
			src: btn.getAttribute('data-full') || '',
			alt: btn.getAttribute('data-title') || '',
			title: btn.getAttribute('data-title') || '',
			caption: btn.getAttribute('data-caption') || ''
		}));
		buttons.forEach((btn, idx) => {
			btn.addEventListener('click', () => {
				MediaModal.open(photos, idx, btn);
			});
		});
	};

	/*----------------------------------------
		Dark / Light Theme (follows system by default, toggleable)
	----------------------------------------*/
	const initTheme = () => {
		const STORAGE_KEY = 'parish-theme';
		const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
		const metaTheme = document.querySelector('meta[name="theme-color"]');

		const getSystemTheme = () => (mq && mq.matches ? 'dark' : 'light');
		const getSavedTheme = () => {
			try {
				const v = localStorage.getItem(STORAGE_KEY);
				return v === 'dark' || v === 'light' ? v : null;
			} catch {
				return null;
			}
		};

		const applyTheme = (theme) => {
			document.documentElement.setAttribute('data-theme', theme);
			if (metaTheme) {
				metaTheme.setAttribute('content', theme === 'dark' ? '#141312' : '#262626');
			}
			const label = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
			document.querySelectorAll('.js-toggle-theme').forEach((btn) => {
				btn.setAttribute('aria-label', label);
				btn.setAttribute('title', label);
			});
		};

		applyTheme(getSavedTheme() || getSystemTheme());

		document.querySelectorAll('.js-toggle-theme').forEach((btn) => {
			btn.addEventListener('click', () => {
				const current = document.documentElement.getAttribute('data-theme') || getSystemTheme();
				const next = current === 'dark' ? 'light' : 'dark';
				try {
					localStorage.setItem(STORAGE_KEY, next);
				} catch {
					// ignore storage errors
				}
				applyTheme(next);
			});
		});

		if (mq && typeof mq.addEventListener === 'function') {
			mq.addEventListener('change', (e) => {
				if (!getSavedTheme()) {
					applyTheme(e.matches ? 'dark' : 'light');
				}
			});
		}
	};

	/*----------------------------------------
		Auto-updating copyright year
	----------------------------------------*/
	const initCurrentYear = () => {
		const year = String(Math.max(2026, new Date().getFullYear()));
		document.querySelectorAll('.js-current-year').forEach((el) => {
			el.textContent = year;
		});
	};

	/*----------------------------------------
		Search helpers (multi-term matching + highlighting)
	----------------------------------------*/
	const normalizeSearch = (str) =>
		String(str || '')
			.toLowerCase()
			.replace(/ё/g, 'е');

	const parseSearchTerms = (query) => {
		const raw = String(query || '').trim().split(/\s+/).filter(Boolean);
		const filtered = raw.filter((t) => t.length >= 2);
		return filtered.length ? filtered : raw;
	};

	const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

	const buildTermsRegex = (terms) => {
		if (!terms.length) return null;
		const pattern = [...terms]
			.sort((a, b) => b.length - a.length)
			.map((t) => escapeRegex(t).replace(/[еёЕЁ]/g, '[её]'))
			.join('|');
		return new RegExp(`(${pattern})`, 'gi');
	};

	const highlightTextHtml = (text, terms) => {
		const re = buildTermsRegex(terms);
		if (!re) return escapeHtml(text);
		return escapeHtml(text).replace(re, '<mark class="search-hit">$1</mark>');
	};

	const extractMatchingSnippet = (fullText, terms) => {
		const clean = String(fullText || '').replace(/\s+/g, ' ').trim();
		if (!clean) return '';
		const norm = normalizeSearch(clean);
		let firstIdx = -1;
		for (const t of terms) {
			const i = norm.indexOf(normalizeSearch(t));
			if (i !== -1 && (firstIdx === -1 || i < firstIdx)) {
				firstIdx = i;
			}
		}
		if (firstIdx === -1) {
			return clean.length > 150 ? `${clean.slice(0, 147)}…` : clean;
		}
		// Prefer the sentence containing the first matched term
		const sentences = clean.split(/(?<=[.!?])\s+/);
		for (const s of sentences) {
			const sn = normalizeSearch(s);
			if (terms.some((t) => sn.includes(normalizeSearch(t)))) {
				if (s.length <= 185) return s;
				break;
			}
		}
		const start = Math.max(0, firstIdx - 55);
		const end = Math.min(clean.length, firstIdx + 125);
		return `${start > 0 ? '…' : ''}${clean.slice(start, end).trim()}${end < clean.length ? '…' : ''}`;
	};

	/*----------------------------------------
		In-page highlight for navigated search results (?q=...)
	----------------------------------------*/
	let activeJumpBar = null;

	const clearPageHighlights = () => {
		document.querySelectorAll('mark.page-search-hit').forEach((mark) => {
			const parent = mark.parentNode;
			if (!parent) return;
			parent.replaceChild(document.createTextNode(mark.textContent || ''), mark);
			parent.normalize();
		});
		if (activeJumpBar) {
			activeJumpBar.remove();
			activeJumpBar = null;
		}
		document.body.classList.remove('has-search-jump');
	};

	const applyPageHighlight = (query, preferredHash) => {
		clearPageHighlights();
		const terms = parseSearchTerms(query);
		const re = buildTermsRegex(terms);
		const main = document.getElementById('main-content');
		if (!re || !main) return;

		const skipTags = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'SVG']);
		const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
			acceptNode: (node) => {
				if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
				let p = node.parentElement;
				while (p && p !== main) {
					if (skipTags.has(p.tagName) || p.classList.contains('page-search-hit')) {
						return NodeFilter.FILTER_REJECT;
					}
					p = p.parentElement;
				}
				return NodeFilter.FILTER_ACCEPT;
			}
		});

		const textNodes = [];
		let current;
		while ((current = walker.nextNode())) {
			re.lastIndex = 0;
			if (re.test(current.nodeValue)) {
				textNodes.push(current);
			}
		}

		const marks = [];
		for (const node of textNodes) {
			const val = node.nodeValue;
			const frag = document.createDocumentFragment();
			let last = 0;
			re.lastIndex = 0;
			let m;
			while ((m = re.exec(val)) !== null) {
				if (m.index > last) {
					frag.appendChild(document.createTextNode(val.slice(last, m.index)));
				}
				const mark = document.createElement('mark');
				mark.className = 'page-search-hit';
				mark.textContent = m[0];
				frag.appendChild(mark);
				marks.push(mark);
				last = m.index + m[0].length;
				if (!m[0].length) re.lastIndex++;
			}
			if (last < val.length) {
				frag.appendChild(document.createTextNode(val.slice(last)));
			}
			if (node.parentNode) {
				node.parentNode.replaceChild(frag, node);
			}
		}

		if (!marks.length) return;

		// Pick first mark inside hash section (or its adjacent content section for banner headers like #staff / #schedule)
		let currentIdx = 0;
		const hashId = (preferredHash || window.location.hash || '').replace(/^#/, '');
		if (hashId) {
			const sec = document.getElementById(hashId);
			if (sec) {
				const sibling = sec.classList.contains('probootstrap-section-bg') ? sec.nextElementSibling : null;
				const idxInSec = marks.findIndex((mk) => sec.contains(mk) || (sibling && sibling.contains(mk)));
				if (idxInSec !== -1) currentIdx = idxInSec;
			}
		}

		const focusMark = (idx, smooth = true) => {
			currentIdx = (idx + marks.length) % marks.length;
			marks.forEach((mk, i) => mk.classList.toggle('is-current', i === currentIdx));
			const target = marks[currentIdx];
			const rect = target.getBoundingClientRect();
			const top = Math.max(0, rect.top + window.scrollY - 120);
			window.scrollTo({
				top,
				behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto'
			});
			if (countEl) {
				countEl.textContent = `Найдено: ${currentIdx + 1} / ${marks.length}`;
			}
		};

		const bar = document.createElement('div');
		bar.className = 'search-jump-bar';
		bar.setAttribute('role', 'status');
		bar.innerHTML =
			`<span class="search-jump-count">Найдено: ${currentIdx + 1} / ${marks.length}</span>` +
			(marks.length > 1
				? '<button type="button" class="js-hit-prev" aria-label="Предыдущее совпадение" title="Предыдущее">' +
					'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>' +
				  '</button>' +
				  '<button type="button" class="js-hit-next" aria-label="Следующее совпадение" title="Следующее">' +
					'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
				  '</button>'
				: '') +
			`<button type="button" class="js-hit-clear" aria-label="Убрать подсветку" title="Убрать подсветку">${SVG.close}</button>`;
		document.body.appendChild(bar);
		activeJumpBar = bar;
		document.body.classList.add('has-search-jump');

		const countEl = bar.querySelector('.search-jump-count');
		const prevBtn = bar.querySelector('.js-hit-prev');
		const nextBtn = bar.querySelector('.js-hit-next');
		const clearBtn = bar.querySelector('.js-hit-clear');

		if (prevBtn) prevBtn.addEventListener('click', () => focusMark(currentIdx - 1));
		if (nextBtn) nextBtn.addEventListener('click', () => focusMark(currentIdx + 1));
		if (clearBtn) {
			clearBtn.addEventListener('click', () => {
				clearPageHighlights();
				if (window.history && window.history.replaceState) {
					const u = new URL(window.location.href);
					u.searchParams.delete('q');
					window.history.replaceState(null, '', u.pathname + u.search + u.hash);
				}
			});
		}

		setTimeout(() => focusMark(currentIdx, true), 120);
	};

	const initSearchHighlight = () => {
		const params = new URLSearchParams(window.location.search);
		const q = params.get('q');
		if (q && q.trim()) {
			applyPageHighlight(q);
		}
	};

	/*----------------------------------------
		Global Site Search Modal (loupe button — clean input only, multi-word live suggestions)
	----------------------------------------*/
	const initGlobalSearch = () => {
		const triggers = document.querySelectorAll('.js-open-search');
		if (!triggers.length) return;

		let modal = null;
		let dialog = null;
		let input = null;
		let resultsEl = null;
		let lastTrigger = null;
		let cachedIndex = null;

		const withQueryParam = (urlStr, query) => {
			const hashIdx = urlStr.indexOf('#');
			const hash = hashIdx !== -1 ? urlStr.slice(hashIdx) : '';
			const base = hashIdx !== -1 ? urlStr.slice(0, hashIdx) : urlStr;
			const sep = base.includes('?') ? '&' : '?';
			return `${base}${sep}q=${encodeURIComponent(query.trim())}${hash}`;
		};

		const buildIndex = () => {
			const index = [
				{
					title: 'Сведения о приходе и святыни',
					url: 'index.html#about',
					text:
						'Приход храма святых благоверных князя Петра и княгини Февронии Муромских в г. Бресте основан в микрорайоне Южный в 2011 году. ' +
						'Ковчег с частицами мощей благоверных князя Петра и княгини Февронии Муромских из Свято-Троицкого женского монастыря г. Мурома. ' +
						'Список Иверской иконы Божией Матери со Святой Горы Афон. Иконы Божией Матери Всецарица, святителя Николая чудотворца, великомученика и целителя Пантелеимона. ' +
						'Вторая очередь строительства воскресная школа, третья очередь основной храм.'
				},
				{
					title: 'Духовенство прихода',
					url: 'index.html#staff',
					text:
						'Настоятель иерей Дионисий Петрович Грибанов. Клир иерей Виталий Владимирович Кивачук. Клир иерей Александр Александрович Бычик.'
				},
				{
					title: 'Расписание богослужений и иконная лавка',
					url: 'index.html#schedule',
					text:
						'Божественная Литургия, Молебен, Панихида, Воскресное всенощное бдение, Водосвятный молебен, Вечерня, Утреня, Молебен с акафистом Иверской иконе Божией Матери, Воскресная школа для взрослых. ' +
						'Часы работы иконной лавки: в богослужебные дни 07:30 – 20:00, в остальные дни 10:00 – 18:00.'
				},
				{
					title: 'Контактные данные и реквизиты',
					url: 'index.html#contact',
					text:
						'Религиозная община приход храма святых благоверных князя Петра и княгини Февронии Муромских в г. Бресте. ' +
						'Адрес: Республика Беларусь, 224002, г. Брест, ул. Рокоссовского, 1. Телефон +375 29 221-35-60. Почта info@prihodpfbrest.by. УНП 201018840. Расчётный счёт ЗАО МТБанк.'
				},
				{
					title: 'История прихода (2011–2018)',
					url: 'history.html',
					text:
						'Закладка храма в честь Иверской иконы Божией Матери в мае 2013 года. Богослужения во временном храме-палатке 2013–2016. ' +
						'Принесение мощей Петра и Февронии Муромских в июле 2014. Именные блоки и строительство храма всем миром. ' +
						'Список Иверской иконы со Святой Горы Афон в 2016 году. Великое освящение храма архиепископом Иоанном 7 декабря 2017 года.'
				}
			];

			// If currently on index.html, also pull live schedule text so fresh schedule updates are searchable
			const schedEl = document.querySelector('#schedule + section .schedule-wrap');
			if (schedEl) {
				index[2].text += ' ' + schedEl.textContent.replace(/\s+/g, ' ').trim();
			}

			if (Array.isArray(window.PARISH_EVENTS)) {
				for (const ev of window.PARISH_EVENTS) {
					index.push({
						title: ev.title,
						url: `event.html?id=${encodeURIComponent(ev.id)}`,
						text: [ev.date, ev.excerpt, ...(ev.description || []), ev.quote ? ev.quote.text : '']
							.filter(Boolean)
							.join(' ')
					});
				}
			}

			if (Array.isArray(window.PARISH_ARTICLES)) {
				for (const art of window.PARISH_ARTICLES) {
					const bodyText = (art.content || [])
						.map((b) => b.text || (Array.isArray(b.items) ? b.items.join(' ') : ''))
						.join(' ');
					index.push({
						title: art.title,
						url: `article.html?id=${encodeURIComponent(art.id)}`,
						text: `${art.excerpt} ${bodyText}`
					});
				}
			}

			if (Array.isArray(window.PARISH_GALLERY)) {
				for (const item of window.PARISH_GALLERY) {
					index.push({
						title: item.title,
						url: `gallery.html#item=${encodeURIComponent(item.id)}`,
						text: `${item.date || ''} ${item.caption || ''}`
					});
				}
			}

			return index;
		};

		const renderResults = (query) => {
			const trimmed = query.trim();
			if (!trimmed) {
				resultsEl.innerHTML = '';
				dialog.classList.remove('has-results');
				return;
			}

			dialog.classList.add('has-results');
			const terms = parseSearchTerms(trimmed);
			if (!cachedIndex) cachedIndex = buildIndex();
			const items = cachedIndex;

			const matches = items
				.filter((item) => {
					const hay = normalizeSearch(`${item.title} ${item.text}`);
					return terms.every((t) => hay.includes(normalizeSearch(t)));
				})
				.slice(0, 12);

			if (!matches.length) {
				resultsEl.innerHTML = `<div class="search-empty">По запросу «${escapeHtml(trimmed)}» совпадений не найдено.</div>`;
				return;
			}

			resultsEl.innerHTML = matches
				.map((m) => {
					const targetUrl = withQueryParam(m.url, trimmed);
					const snippet = extractMatchingSnippet(m.text, terms);
					return (
						`<a class="search-result-item" href="${escapeHtml(targetUrl)}" data-raw-url="${escapeHtml(m.url)}">` +
							`<span class="search-result-title">${highlightTextHtml(m.title, terms)}</span>` +
							`<span class="search-result-snippet">${highlightTextHtml(snippet, terms)}</span>` +
						'</a>'
					);
				})
				.join('');

			// If clicking a result on the current page, highlight immediately without reload
			resultsEl.querySelectorAll('.search-result-item').forEach((link) => {
				link.addEventListener('click', (e) => {
					const dest = new URL(link.getAttribute('href'), window.location.href);
					const cur = new URL(window.location.href);
					const sameDoc =
						dest.pathname.replace(/\/$/, '/index.html') === cur.pathname.replace(/\/$/, '/index.html') &&
						(dest.searchParams.get('id') || '') === (cur.searchParams.get('id') || '');
					if (sameDoc) {
						e.preventDefault();
						close();
						if (dest.hash && dest.hash.startsWith('#item=')) {
							window.location.hash = dest.hash;
							return;
						}
						if (window.history && window.history.replaceState) {
							window.history.replaceState(null, '', dest.pathname + dest.search + dest.hash);
						}
						applyPageHighlight(trimmed, dest.hash);
					}
				});
			});
		};

		const ensureModal = () => {
			if (modal) return;
			modal = document.createElement('div');
			modal.className = 'search-modal';
			modal.setAttribute('role', 'dialog');
			modal.setAttribute('aria-modal', 'true');
			modal.setAttribute('aria-label', 'Поиск по сайту');
			modal.innerHTML =
				'<div class="search-modal-dialog">' +
					'<div class="search-modal-input-wrap">' +
						'<svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' +
						'<input type="search" id="global-search-input" placeholder="Введите слово или несколько слов..." autocomplete="off" />' +
						`<button type="button" class="search-close-btn" aria-label="Закрыть поиск">${SVG.close}</button>` +
					'</div>' +
					'<div class="search-results" id="global-search-results"></div>' +
				'</div>';
			document.body.appendChild(modal);

			dialog = modal.querySelector('.search-modal-dialog');
			input = modal.querySelector('#global-search-input');
			resultsEl = modal.querySelector('#global-search-results');

			modal.querySelector('.search-close-btn').addEventListener('click', close);
			modal.addEventListener('click', (e) => {
				if (e.target === modal) close();
			});
			input.addEventListener('input', () => renderResults(input.value));
		};

		const open = (trigger) => {
			ensureModal();
			closeMobileNavIfOpen();
			if (typeof closeAnnouncementsModal === 'function') closeAnnouncementsModal();
			lastTrigger = trigger || document.activeElement;
			modal.classList.add('is-open');
			syncBodyModalLock();
			input.value = '';
			renderResults('');
			setTimeout(() => input.focus(), 20);
		};

		const close = () => {
			if (!modal || !modal.classList.contains('is-open')) return;
			modal.classList.remove('is-open');
			syncBodyModalLock();
			if (lastTrigger && typeof lastTrigger.focus === 'function') {
				lastTrigger.focus();
			}
		};
		closeSearchModal = close;

		triggers.forEach((btn) => {
			btn.addEventListener('click', () => open(btn));
		});

		document.addEventListener('keydown', (e) => {
			if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
				close();
			} else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				open();
			}
		});
	};

	/*----------------------------------------
		Parish Announcements Swipe Modal + Navbar Bell (date-ranged, persistent read state)
	----------------------------------------*/
	const initAnnouncements = () => {
		const buttons = Array.from(document.querySelectorAll('.js-open-announcements'));
		const rawList = Array.isArray(window.PARISH_ANNOUNCEMENTS) ? window.PARISH_ANNOUNCEMENTS : [];

		const todayStr = (() => {
			const d = new Date();
			const m = String(d.getMonth() + 1).padStart(2, '0');
			const day = String(d.getDate()).padStart(2, '0');
			return `${d.getFullYear()}-${m}-${day}`;
		})();

		const isActiveToday = (item) => {
			if (!item || !item.title) return false;
			if (item.activeFrom && todayStr < String(item.activeFrom).trim()) return false;
			if (item.activeTo && todayStr > String(item.activeTo).trim()) return false;
			return true;
		};

		const list = rawList.filter(isActiveToday);

		if (!list.length) {
			buttons.forEach((btn) => {
				btn.hidden = true;
			});
			return;
		}

		const READ_KEY = 'parish-announcements-read-v1';
		const SESSION_KEY = 'parish-announcements-auto-session';
		const getItemId = (item) => String(item.id || item.title);

		const loadReadIds = () => {
			try {
				const raw = localStorage.getItem(READ_KEY);
				const parsed = raw ? JSON.parse(raw) : [];
				return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
			} catch {
				return new Set();
			}
		};

		const readIds = loadReadIds();

		const saveReadIds = () => {
			try {
				localStorage.setItem(READ_KEY, JSON.stringify(Array.from(readIds)));
			} catch {
				// ignore storage errors
			}
		};

		const isRead = (item) => readIds.has(getItemId(item));
		const getUnreadItems = () => list.filter((item) => !isRead(item));

		const syncBellButtons = () => {
			const unreadCount = getUnreadItems().length;
			const hasUnread = unreadCount > 0;
			const label = hasUnread
				? `Объявления прихода (непрочитанных: ${unreadCount})`
				: `Объявления прихода (${list.length})`;
			buttons.forEach((btn) => {
				btn.hidden = false;
				btn.classList.toggle('is-unread', hasUnread);
				btn.setAttribute('aria-label', label);
				btn.setAttribute('title', label);
				const badge = btn.querySelector('.bell-badge');
				if (badge) {
					badge.hidden = !hasUnread;
					badge.textContent = hasUnread ? String(unreadCount) : '';
				}
			});
		};

		let modal = null;
		let track = null;
		let viewport = null;
		let counterEl = null;
		let prevBtn = null;
		let nextBtn = null;
		let dotButtons = [];
		let lastTrigger = null;
		let currentIndex = 0;
		let readTimer = null;
		let openedManually = false;

		const clearReadTimer = () => {
			if (readTimer) {
				clearTimeout(readTimer);
				readTimer = null;
			}
		};

		const syncDotsAndControls = () => {
			if (!modal) return;
			if (counterEl) {
				counterEl.textContent = list.length > 1 ? `${currentIndex + 1} / ${list.length}` : '';
				counterEl.hidden = list.length <= 1;
			}
			if (prevBtn) {
				prevBtn.disabled = currentIndex <= 0;
			}
			if (nextBtn) {
				nextBtn.disabled = currentIndex >= list.length - 1;
			}
			dotButtons.forEach((dot, idx) => {
				const active = idx === currentIndex;
				const unread = !isRead(list[idx]);
				dot.classList.toggle('is-active', active);
				dot.classList.toggle('is-unread', unread);
				dot.setAttribute('aria-current', active ? 'true' : 'false');
			});
		};

		const markItemRead = (item) => {
			if (!item) return;
			const id = getItemId(item);
			if (readIds.has(id)) return;
			readIds.add(id);
			saveReadIds();
			syncBellButtons();
			syncDotsAndControls();
		};

		const scheduleReadCurrent = (delayMs) => {
			clearReadTimer();
			const targetIndex = currentIndex;
			if (isRead(list[targetIndex])) return;
			readTimer = setTimeout(() => {
				if (modal && modal.classList.contains('is-open') && currentIndex === targetIndex) {
					markItemRead(list[targetIndex]);
				}
			}, delayMs);
		};

		const goTo = (nextIdx, fromUserNav = false) => {
			const clamped = Math.max(0, Math.min(list.length - 1, nextIdx));
			if (fromUserNav && clamped !== currentIndex) {
				markItemRead(list[currentIndex]);
			}
			currentIndex = clamped;
			if (track) {
				track.classList.remove('is-dragging');
				track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
			}
			syncDotsAndControls();
			scheduleReadCurrent(fromUserNav || openedManually ? 600 : 2200);
		};

		const renderAnnouncementSlide = (item) => {
			const imagesHtml =
				Array.isArray(item.images) && item.images.length
					? `<div class="announcement-icons">${item.images
							.map(
								(img) =>
									`<img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt || '')}" width="88" height="110" loading="lazy" decoding="async" />`
							)
							.join('')}</div>`
					: '';

			const metaParts = [];
			if (item.tag) metaParts.push(`<span class="announcement-tag">${escapeHtml(item.tag)}</span>`);
			if (item.date) metaParts.push(`<span class="announcement-date">${escapeHtml(item.date)}</span>`);

			const paragraphsHtml = (Array.isArray(item.paragraphs) ? item.paragraphs : [])
				.map((p) => `<p>${escapeHtml(p)}</p>`)
				.join('');

			const noteHtml = item.note ? `<p class="announcement-note">${escapeHtml(item.note)}</p>` : '';

			const linkHtml =
				item.linkHref && item.linkText
					? `<a class="announcement-link" href="${escapeHtml(item.linkHref)}">${escapeHtml(item.linkText)} <span aria-hidden="true">&rarr;</span></a>`
					: '';

			return (
				'<div class="announcement-slide">' +
					'<article class="announcement-card">' +
						(metaParts.length ? `<div class="announcement-meta">${metaParts.join('')}</div>` : '') +
						`<h3 class="announcement-title">${escapeHtml(item.title)}</h3>` +
						imagesHtml +
						`<div class="announcement-text">${paragraphsHtml}${noteHtml}</div>` +
						linkHtml +
					'</article>' +
				'</div>'
			);
		};

		const ensureModal = () => {
			if (modal) return;
			const hasMulti = list.length > 1;
			const dotsHtml = hasMulti
				? list
						.map(
							(_, idx) =>
								`<button type="button" class="announcement-dot" data-slide-dot="${idx}" aria-label="Объявление ${idx + 1} из ${list.length}"></button>`
						)
						.join('')
				: '';

			const pagerHtml = hasMulti
				? '<div class="announcements-pager" aria-label="Переключение объявлений">' +
						`<button type="button" class="announcements-arrow is-prev" aria-label="Предыдущее объявление" title="Предыдущее">${SVG.prev}</button>` +
						`<div class="announcements-dots">${dotsHtml}</div>` +
						`<button type="button" class="announcements-arrow is-next" aria-label="Следующее объявление" title="Следующее">${SVG.next}</button>` +
					'</div>'
				: '';

			const footerHtml = hasMulti
				? `<div class="announcements-footer">${pagerHtml}</div>`
				: '';

			modal = document.createElement('div');
			modal.className = 'announcements-modal';
			modal.setAttribute('role', 'dialog');
			modal.setAttribute('aria-modal', 'true');
			modal.setAttribute('aria-labelledby', 'announcements-modal-title');
			modal.innerHTML =
				'<div class="announcements-dialog">' +
					'<div class="announcements-header">' +
						'<div class="announcements-heading">' +
							'<span class="announcements-header-icon" aria-hidden="true">' +
								'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>' +
							'</span>' +
							'<h2 id="announcements-modal-title">Объявления прихода</h2>' +
							`<span class="announcements-counter"${hasMulti ? '' : ' hidden'}>1 / ${list.length}</span>` +
						'</div>' +
						'<button type="button" class="announcements-close-btn" aria-label="Закрыть объявления">' + SVG.close + '</button>' +
					'</div>' +
					'<div class="announcements-viewport">' +
						`<div class="announcements-track">${list.map(renderAnnouncementSlide).join('')}</div>` +
					'</div>' +
					footerHtml +
				'</div>';
			document.body.appendChild(modal);

			viewport = modal.querySelector('.announcements-viewport');
			track = modal.querySelector('.announcements-track');
			counterEl = modal.querySelector('.announcements-counter');
			prevBtn = modal.querySelector('.announcements-arrow.is-prev');
			nextBtn = modal.querySelector('.announcements-arrow.is-next');
			dotButtons = Array.from(modal.querySelectorAll('[data-slide-dot]'));

			modal.querySelector('.announcements-close-btn').addEventListener('click', close);
			modal.addEventListener('click', (e) => {
				if (e.target === modal) close();
			});
			modal.querySelectorAll('.announcement-link').forEach((link) => {
				link.addEventListener('click', () => {
					markItemRead(list[currentIndex]);
					close();
				});
			});

			if (prevBtn) {
				prevBtn.addEventListener('click', () => goTo(currentIndex - 1, true));
			}
			if (nextBtn) {
				nextBtn.addEventListener('click', () => goTo(currentIndex + 1, true));
			}
			dotButtons.forEach((dot) => {
				dot.addEventListener('click', () => {
					const idx = Number(dot.getAttribute('data-slide-dot')) || 0;
					goTo(idx, true);
				});
			});

			// Smooth horizontal touch swipe between announcements
			if (hasMulti && viewport && track) {
				let startX = null;
				let startY = null;
				let isHorizontal = null;
				let lastDx = 0;

				viewport.addEventListener(
					'touchstart',
					(e) => {
						if (e.touches.length !== 1) return;
						startX = e.touches[0].clientX;
						startY = e.touches[0].clientY;
						isHorizontal = null;
						lastDx = 0;
					},
					{ passive: true }
				);

				viewport.addEventListener(
					'touchmove',
					(e) => {
						if (startX === null || e.touches.length !== 1) return;
						const dx = e.touches[0].clientX - startX;
						const dy = e.touches[0].clientY - startY;
						if (isHorizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
							isHorizontal = Math.abs(dx) > Math.abs(dy);
							if (isHorizontal) track.classList.add('is-dragging');
						}
						if (!isHorizontal) return;
						lastDx = dx;
						const width = viewport.clientWidth || 1;
						let resisted = dx;
						if ((currentIndex === 0 && dx > 0) || (currentIndex === list.length - 1 && dx < 0)) {
							resisted = dx * 0.28;
						}
						const pct = -currentIndex * 100 + (resisted / width) * 100;
						track.style.transform = `translate3d(${pct}%, 0, 0)`;
					},
					{ passive: true }
				);

				const finishSwipe = () => {
					if (startX === null) return;
					track.classList.remove('is-dragging');
					if (isHorizontal && Math.abs(lastDx) > 42) {
						if (lastDx < 0 && currentIndex < list.length - 1) {
							goTo(currentIndex + 1, true);
						} else if (lastDx > 0 && currentIndex > 0) {
							goTo(currentIndex - 1, true);
						} else {
							goTo(currentIndex, false);
						}
					} else if (isHorizontal) {
						track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
					}
					startX = null;
					startY = null;
					isHorizontal = null;
					lastDx = 0;
				};

				viewport.addEventListener('touchend', finishSwipe, { passive: true });
				viewport.addEventListener('touchcancel', finishSwipe, { passive: true });
			}
		};

		const open = (trigger) => {
			ensureModal();
			closeMobileNavIfOpen();
			if (typeof closeSearchModal === 'function') closeSearchModal();
			openedManually = Boolean(trigger);
			lastTrigger = trigger || null;
			const firstUnreadIdx = list.findIndex((item) => !isRead(item));
			currentIndex = firstUnreadIdx >= 0 ? firstUnreadIdx : 0;
			modal.classList.add('is-open');
			syncBodyModalLock();
			goTo(currentIndex, false);
			const closeBtn = modal.querySelector('.announcements-close-btn');
			if (closeBtn) {
				setTimeout(() => closeBtn.focus(), 20);
			}
		};

		const close = () => {
			clearReadTimer();
			if (!modal || !modal.classList.contains('is-open')) return;
			modal.classList.remove('is-open');
			syncBodyModalLock();
			if (lastTrigger && typeof lastTrigger.focus === 'function') {
				lastTrigger.focus();
			}
		};
		closeAnnouncementsModal = close;

		syncBellButtons();

		buttons.forEach((btn) => {
			btn.addEventListener('click', () => open(btn));
		});

		document.addEventListener('keydown', (e) => {
			if (!modal || !modal.classList.contains('is-open')) return;
			if (document.querySelector('.search-modal.is-open')) return;
			if (e.key === 'Escape') {
				close();
			} else if (list.length > 1 && e.key === 'ArrowLeft') {
				goTo(currentIndex - 1, true);
			} else if (list.length > 1 && e.key === 'ArrowRight') {
				goTo(currentIndex + 1, true);
			}
		});

		const unreadNow = getUnreadItems();
		if (unreadNow.length > 0) {
			const unreadSig = unreadNow.map(getItemId).join('|');
			let alreadyAutoShown = false;
			try {
				alreadyAutoShown = sessionStorage.getItem(SESSION_KEY) === unreadSig;
			} catch {
				alreadyAutoShown = false;
			}
			if (!alreadyAutoShown) {
				try {
					sessionStorage.setItem(SESSION_KEY, unreadSig);
				} catch {
					// ignore storage errors
				}
				setTimeout(() => {
					if (!document.querySelector('.search-modal.is-open, .media-modal.is-open')) {
						open(null);
					}
				}, 450);
			}
		}
	};

	/*----------------------------------------
		Floating circular Back-to-Top button
	----------------------------------------*/
	const initBackToTop = () => {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'back-to-top-btn';
		btn.setAttribute('aria-label', 'Наверх страницы');
		btn.setAttribute('title', 'Наверх');
		btn.innerHTML =
			'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
				'<line x1="12" y1="19" x2="12" y2="5"></line>' +
				'<polyline points="5 12 12 5 19 12"></polyline>' +
			'</svg>';
		document.body.appendChild(btn);

		let ticking = false;
		const update = () => {
			ticking = false;
			btn.classList.toggle('is-visible', window.scrollY > 360);
		};
		const schedule = () => {
			if (!ticking) {
				ticking = true;
				window.requestAnimationFrame(update);
			}
		};

		btn.addEventListener('click', () => {
			window.scrollTo({
				top: 0,
				behavior: prefersReducedMotion() ? 'auto' : 'smooth'
			});
		});

		window.addEventListener('scroll', schedule, { passive: true });
		update();
	};

	/*----------------------------------------
		Automatic lightweight winter snowfall (01.12 — 29.02)
	----------------------------------------*/
	const initWinterSnow = () => {
		const month = new Date().getMonth(); // 11 = Dec, 0 = Jan, 1 = Feb (covers 01.12 .. 28/29.02)
		if (month !== 11 && month !== 0 && month !== 1) return;

		document.documentElement.classList.add('is-winter');
		const layer = document.createElement('div');
		layer.className = 'winter-snow';
		layer.setAttribute('aria-hidden', 'true');

		const count = window.innerWidth < 768 ? 22 : 38;
		const frag = document.createDocumentFragment();
		for (let i = 0; i < count; i++) {
			const flake = document.createElement('span');
			flake.className = 'winter-flake';
			const size = (4 + Math.random() * 3.5).toFixed(1);
			const duration = (9 + Math.random() * 9).toFixed(1);
			const delay = (-Math.random() * 18).toFixed(1);
			const left = (Math.random() * 100).toFixed(2);
			const drift = ((Math.random() - 0.5) * 60).toFixed(0);
			const opacity = (0.6 + Math.random() * 0.35).toFixed(2);
			flake.style.cssText =
				`left:${left}%;width:${size}px;height:${size}px;` +
				`opacity:${opacity};--drift:${drift}px;` +
				`animation-duration:${duration}s;animation-delay:${delay}s;`;
			frag.appendChild(flake);
		}
		layer.appendChild(frag);
		document.body.appendChild(layer);
	};

	const init = () => {
		initTheme();
		initCurrentYear();
		initGlobalSearch();
		initAnnouncements();
		initBackToTop();
		initWinterSnow();
		initScheduleToday();
		initScheduleShare();
		initSlider();
		initReveal();
		initNavbar();
		initParallax();
		initHistoryPage();
		initEventsPage();
		initEventDetailPage();
		initGalleryPage();
		initArticlesPage();
		initArticleDetailPage();
		initSearchHighlight();
	};

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
