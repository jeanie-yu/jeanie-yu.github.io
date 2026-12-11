/* Phones sometimes refuse to autoplay videos (iPhone Low Power Mode, Android data saver)
   and show a play button instead. This keeps trying: right away, whenever a video
   scrolls into view, and on the visitor's first touch or click, which phones always allow. */
(function () {
    const videos = Array.from(document.querySelectorAll('video[autoplay]'));
    if (!videos.length) return;

    // never show the phone's big play button over these videos
    const style = document.createElement('style');
    style.textContent =
        'video[autoplay]::-webkit-media-controls-start-playback-button,' +
        'video[autoplay]::-webkit-media-controls-overlay-play-button,' +
        'video[autoplay]::-webkit-media-controls{display:none!important;-webkit-appearance:none}';
    document.head.appendChild(style);

    function start(v) {
        v.muted = true;                 // phones only autoplay silent videos
        v.playsInline = true;
        if (v.paused) {
            const p = v.play();
            if (p && p.catch) p.catch(() => {});
        }
    }
    function startAll() { videos.forEach(start); }

    startAll();
    document.addEventListener('DOMContentLoaded', startAll);
    window.addEventListener('pageshow', startAll);          // coming back with the Back button
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) startAll();
    });

    ['touchstart', 'touchend', 'click', 'keydown'].forEach(type =>
        document.addEventListener(type, startAll, { passive: true })
    );

    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) start(e.target); });
        });
        videos.forEach(v => io.observe(v));
    }
})();
