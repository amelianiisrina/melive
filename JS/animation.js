const initFadeUp = () => {
    const elements = Array.from(document.querySelectorAll('.fade-up'));
    if (elements.length === 0) return;

    const revealInOrAboveViewport = () => {
        let remaining = 0;
        elements.forEach(el => {
            if (el.classList.contains('visible')) return;
            if (el.getBoundingClientRect().top < window.innerHeight) {
                el.classList.add('visible');
            } else {
                remaining++;
            }
        });
        return remaining;
    };

    // Reveal items already in or above the viewport before hiding below-the-fold items
    const remaining = revealInOrAboveViewport();
    document.documentElement.classList.add('anim-ready');

    if (remaining === 0) return;

    if (!('IntersectionObserver' in window)) {
        elements.forEach(el => el.classList.add('visible'));
        return;
    }

    const onScrollOrHash = () => {
        if (revealInOrAboveViewport() === 0) {
            window.removeEventListener('scroll', onScrollOrHash);
            window.removeEventListener('hashchange', onScrollOrHash);
        }
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
        if (elements.every(el => el.classList.contains('visible'))) {
            obs.disconnect();
            window.removeEventListener('scroll', onScrollOrHash);
            window.removeEventListener('hashchange', onScrollOrHash);
        }
    }, {
        threshold: 0,
        rootMargin: '0px'
    });

    elements.forEach(el => {
        if (!el.classList.contains('visible')) {
            observer.observe(el);
        }
    });

    window.addEventListener('scroll', onScrollOrHash, { passive: true });
    window.addEventListener('hashchange', onScrollOrHash);
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFadeUp);
} else {
    initFadeUp();
}
