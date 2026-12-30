const navigation = document.querySelector('.site-nav');
const toggle = navigation?.querySelector('.site-nav-toggle');
const menu = navigation?.querySelector('.site-nav-menu');

if (navigation && toggle && menu) {
    const setMenuOpen = (isOpen) => {
        navigation.classList.toggle('is-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
    };

    navigation.classList.add('site-nav--enhanced');

    toggle.addEventListener('click', () => {
        setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('a')) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('click', (event) => {
        if (toggle.getAttribute('aria-expanded') === 'true' && !navigation.contains(event.target)) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            toggle.focus();
        }
    });

    window.matchMedia('(max-width: 768px)').addEventListener('change', () => {
        setMenuOpen(false);
    });
}
