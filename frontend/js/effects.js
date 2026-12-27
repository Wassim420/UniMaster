/** Slow colour wash drawn behind the login and dashboard pages. */
(function auroraBackground() {
    const canvas = document.getElementById('aurora-canvas');
    if (!canvas) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    let time = 0;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, `rgba(45, 76, 200, ${0.1 + Math.sin(time) * 0.05})`);
        gradient.addColorStop(0.5, `rgba(245, 194, 87, ${0.05 + Math.cos(time * 0.5) * 0.03})`);
        gradient.addColorStop(1, `rgba(66, 195, 195, ${0.08 + Math.sin(time * 0.7) * 0.04})`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        time += 0.01;
        if (!still) requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    draw();
}());
