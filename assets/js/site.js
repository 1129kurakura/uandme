/*
 * 共通の動き（ヘッダー・フッター・お問い合わせ・一覧の表示・オープニング）
 * 文章や連絡先を変えたいだけなら、このファイルではなく site-data.js を編集してください。
 */
(() => {
  const site = window.SITE;
  if (!site) {
    console.error('site-data.js が読み込めていません。書き間違い（カンマや引用符）がないか確認してください。');
    return;
  }

  const root = document.body.dataset.root || '';
  const REVEAL_STAGGER_MS = 80;

  // 外部リンクかどうかで、サイト内のパスに root を付けるかを決める
  const isExternal = (url) => /^(https?:|mailto:)/.test(url);
  const href = (url) => (isExternal(url) ? url : root + url);

  const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (value === undefined || value === null || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else node.setAttribute(key, value === true ? '' : value);
    });
    [].concat(children).filter(Boolean).forEach((child) => node.append(child));
    return node;
  };

  const link = (url, attrs, children) =>
    el('a', { href: href(url), ...(isExternal(url) && !url.startsWith('mailto:') ? { target: '_blank', rel: 'noopener' } : {}), ...attrs }, children);

  // 「さらに詳しく ＞」の形のリンク
  const more = (url, label, extraClass = '') => link(url, { class: `more ${extraClass}`.trim() }, label);

  const logoParts = () => ['u', el('span', { class: 'logo__amp', text: '&' }), 'me'];

  const findProduct = (id) => site.products.find((product) => product.id === id);

  /* ---------- お問い合わせ ---------- */

  const contactLinks = () => {
    const { email, x, form } = site.contact || {};
    return [
      form && { label: 'フォームから送る', url: form },
      email && { label: 'メールを送る', url: `mailto:${email}` },
      x && { label: 'X で連絡する', url: x },
    ].filter(Boolean);
  };

  const buildPendingDialog = () => {
    const closeButton = el('button', { type: 'button', class: 'button', text: 'close' });
    const dialog = el('dialog', { class: 'dialog', 'aria-labelledby': 'pending-title' }, [
      el('p', { class: 'dialog__label', text: 'CONTACT' }),
      el('h2', { id: 'pending-title', class: 'dialog__title', text: 'お問い合わせ窓口は準備中です' }),
      el('p', { class: 'dialog__text', text: 'ただいま受付の準備をしています。公開まで、もうしばらくお待ちください。' }),
      closeButton,
    ]);
    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    document.body.append(dialog);
    return dialog;
  };

  const buildContact = () => {
    const links = contactLinks();
    const actions = el('div', { class: 'contact__actions' });

    if (links.length === 0) {
      const dialog = buildPendingDialog();
      const button = el('button', { type: 'button', class: 'button', text: 'お問い合わせ' });
      button.addEventListener('click', () => dialog.showModal());
      actions.append(button);
    } else {
      links.forEach((item, index) => actions.append(link(item.url, { class: index === 0 ? 'button' : 'button button--ghost', text: item.label })));
    }

    return el('section', { class: 'contact', id: 'contact', 'aria-labelledby': 'contact-title' }, [
      el('div', { class: 'wrap contact__inner', 'data-reveal': true }, [
        el('p', { class: 'eyebrow gradient-text', text: 'Join us' }),
        el('h2', { id: 'contact-title', class: 'contact__title', text: '一緒に活動してくださる方を、探しています。' }),
        el('p', {
          class: 'contact__text',
          text: '学生など活動に興味のある方、お店、商店街、自治体、施設の方。プロジェクトを一緒に作ってくださる仲間を募集しています。',
        }),
        actions,
      ]),
    ]);
  };

  /* ---------- ヘッダー ---------- */

  const NAV = [
    { label: 'プロダクト', url: 'index.html#products' },
    { label: '活動', url: 'index.html#news' },
    { label: 'メンバー', url: 'members.html' },
    { label: 'お問い合わせ', url: '#contact', local: true },
  ];

  const buildHeader = () => {
    const mount = document.getElementById('site-header');
    if (!mount) return;

    const list = el(
      'ul',
      { class: 'nav__list', id: 'nav-list' },
      NAV.map((item) => el('li', {}, el('a', { href: item.local ? item.url : href(item.url), text: item.label }))),
    );
    const toggle = el('button', { type: 'button', class: 'nav__toggle', 'aria-expanded': 'false', 'aria-controls': 'nav-list', 'aria-label': 'menu' }, [
      el('span', { class: 'nav__toggle-line' }),
      el('span', { class: 'nav__toggle-line' }),
    ]);
    const setOpen = (isOpen) => {
      mount.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'close' : 'menu');
      document.documentElement.style.overflow = isOpen ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setOpen(!mount.classList.contains('is-open')));
    list.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setOpen(false);
    });

    mount.append(
      el('div', { class: 'site-header__bar' }, [
        el('a', { class: 'logo', href: href('index.html'), 'aria-label': 'u&me トップページ' }, logoParts()),
        el('nav', { class: 'nav', 'aria-label': 'メインナビゲーション' }, [toggle, list]),
      ]),
    );
  };

  /* ---------- プロダクト名のバー（body に data-product があるページだけ） ---------- */

  const CHAPTERS = [
    { label: '課題', id: 'problem-title' },
    { label: '解決案', id: 'solution-title' },
    { label: '仕組み', id: 'how-title' },
    { label: '展望', id: 'future-title' },
  ];

  const buildLocalNav = () => {
    const product = findProduct(document.body.dataset.product);
    const header = document.getElementById('site-header');
    if (!product || !header) return;

    const chapterLinks = CHAPTERS.filter((chapter) => document.getElementById(chapter.id)).map((chapter) =>
      el('li', {}, el('a', { href: `#${chapter.id}`, text: chapter.label })),
    );
    const demo = product.demo
      ? link(product.demo, { class: 'button button--small', text: 'デモを触る' })
      : el('span', { class: 'button button--small', 'aria-disabled': 'true', text: 'デモ準備中' });

    document.body.classList.add('has-localnav');
    header.after(
      el('nav', { class: `localnav tone-${product.tone}`, 'aria-label': `${product.name}のページ内` }, [
        el('div', { class: 'localnav__inner' }, [
          el('a', { class: 'localnav__title', href: '#product-title', text: product.name }),
          el('div', { class: 'localnav__menu' }, [el('ul', { class: 'localnav__links' }, chapterLinks), demo]),
        ]),
      ]),
    );
  };

  /* ---------- フッター ---------- */

  const buildFooter = () => {
    const mount = document.getElementById('site-footer');
    if (!mount) return;

    const productLinks = site.products.map((product) => el('li', {}, el('a', { href: href(product.page), text: product.name })));
    mount.before(buildContact());
    mount.append(
      el('div', { class: 'wrap footer__inner' }, [
        el('div', { class: 'footer__brand' }, [
          el('p', { class: 'logo logo--footer' }, logoParts()),
          el('p', { class: 'footer__note', text: '学生団体 u&me' }),
        ]),
        el('nav', { class: 'footer__nav', 'aria-label': 'フッターナビゲーション' }, [
          el('div', {}, [el('p', { class: 'footer__heading', text: 'プロダクト' }), el('ul', {}, productLinks)]),
          el('div', {}, [
            el('p', { class: 'footer__heading', text: '団体' }),
            el('ul', {}, [
              el('li', {}, el('a', { href: href('index.html#about'), text: '理念' })),
              el('li', {}, el('a', { href: href('index.html#news'), text: '活動' })),
              el('li', {}, el('a', { href: href('members.html'), text: 'メンバー' })),
            ]),
          ]),
        ]),
        el('p', { class: 'footer__copy', text: `Copyright © ${new Date().getFullYear()} u&me. All rights reserved.` }),
      ]),
    );
  };

  /* ---------- 一覧（site-data.js の内容を並べる） ---------- */

  const productLinks = (product) =>
    el('div', { class: 'links' }, [
      more(product.page, 'さらに詳しく'),
      product.demo ? more(product.demo, 'デモを触る') : el('span', { class: 'tile__pending', text: 'デモ準備中' }),
    ]);

  const productTile = (product) =>
    el('li', { class: `tile tone-${product.tone}`, 'data-reveal': true }, [
      el('div', { class: 'tile__copy' }, [
        el('span', { class: 'chip', text: product.status }),
        el('h3', { class: 'tile__name', text: product.name }),
        el('p', { class: 'tile__latin', text: product.latin }),
        el('p', { class: 'tile__catch', text: product.catch }),
        el('p', { class: 'tile__summary', text: product.summary }),
        productLinks(product),
      ]),
      product.image
        ? el('img', { class: 'tile__image', src: href(product.image), alt: product.imageAlt || '', width: '640', height: '1386', loading: 'lazy' })
        : null,
    ]);

  const fillProducts = () => {
    const mount = document.querySelector('[data-products]');
    if (mount) site.products.forEach((product) => mount.append(productTile(product)));
  };

  // 各プロダクトのページ下に、ほかのプロダクトを出す
  const fillOtherProducts = () => {
    const mount = document.querySelector('[data-other-products]');
    if (!mount) return;
    const currentId = mount.dataset.otherProducts;
    site.products.filter((product) => product.id !== currentId).forEach((product) => mount.append(productTile(product)));
  };

  const fillNews = () => {
    const mount = document.querySelector('[data-news]');
    if (!mount) return;
    site.news.forEach((item) => {
      const body = item.link ? more(item.link, item.text, 'more--small news__text') : el('span', { class: 'news__text', text: item.text });
      mount.append(el('li', { class: 'news__item', 'data-reveal': true }, [el('time', { class: 'news__date', text: item.date }), body]));
    });
  };

  const memberCard = (member, index) => {
    const tones = ['yume', 'furatto', 'city3d'];
    const avatar = member.photo
      ? el('img', { class: 'member__photo', src: href(member.photo), alt: `${member.name}の写真`, width: '320', height: '320', loading: 'lazy' })
      : el('span', { class: 'member__initial', 'aria-hidden': 'true', text: member.name.charAt(0) });
    const links = (member.links || []).map((item) => el('li', {}, more(item.url, item.label, 'more--small')));
    return el('li', { class: `member tone-${tones[index % tones.length]}`, 'data-reveal': true }, [
      el('div', { class: 'member__avatar' }, avatar),
      el('p', { class: 'member__role', text: member.role }),
      el('h2', { class: 'member__name', text: member.name }),
      el('p', { class: 'member__latin', text: member.latin }),
      el('p', { class: 'member__bio', text: member.bio }),
      links.length ? el('ul', { class: 'member__links' }, links) : null,
    ]);
  };

  const fillMembers = () => {
    const mount = document.querySelector('[data-members]');
    if (mount) site.members.forEach((member, index) => mount.append(memberCard(member, index)));
  };

  /* ---------- スクロールで現れる演出 ---------- */

  const setupReveal = () => {
    const targets = [...document.querySelectorAll('[data-reveal]')];
    const show = (node) => node.classList.add('is-visible');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach(show);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            entry.target.style.transitionDelay = `${index * REVEAL_STAGGER_MS}ms`;
            show(entry.target);
            observer.unobserve(entry.target);
          });
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    targets.forEach((node) => observer.observe(node));
  };

  /* ---------- オープニング（流すかどうかは boot.js が決める） ---------- */

  const INTRO_SKIP_MS = 350;
  const INTRO_FONT_WAIT_MS = 1500;
  const INTRO_FALLBACK_MS = 12000;

  const setupIntro = () => {
    const intro = document.getElementById('intro');
    const html = document.documentElement;
    if (!intro || !html.classList.contains('intro-on')) return;

    let isFinished = false;
    const finish = () => {
      if (isFinished) return;
      isFinished = true;
      html.classList.remove('intro-on', 'intro-play');
      intro.remove();
      document.removeEventListener('keydown', skip);
      try {
        window.sessionStorage.setItem('uandme-intro-seen', '1');
      } catch (error) {
        // 保存できなくても表示には影響しない（次回もオープニングが流れるだけ）
      }
    };
    function skip() {
      html.classList.add('intro-play');
      intro.classList.add('is-skipping');
      window.setTimeout(finish, INTRO_SKIP_MS);
    }

    // ロゴの書体が読み込めてから動かしはじめる（遅いときは待たずに始める）
    const play = () => html.classList.add('intro-play');
    const fontsReady = document.fonts
      ? Promise.all([document.fonts.load('700 1em "Bricolage Grotesque"'), document.fonts.load('300 1em "Bricolage Grotesque"')])
      : Promise.resolve();
    fontsReady.then(play, play);
    window.setTimeout(play, INTRO_FONT_WAIT_MS);

    // フェードインが終わったら片付ける
    intro.addEventListener('animationend', (event) => {
      if (event.target === intro) finish();
    });
    intro.addEventListener('click', skip);
    document.addEventListener('keydown', skip);
    window.setTimeout(finish, INTRO_FALLBACK_MS);
  };

  setupIntro();
  buildHeader();
  buildLocalNav();
  fillProducts();
  fillOtherProducts();
  fillNews();
  fillMembers();
  buildFooter();
  setupReveal();
})();
