
(() => {
    'use strict';

    const countdownTimers = new Map();
    const motionPreference = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    /* ======================================================================
       Countdown
       ====================================================================== */

    function initCountdown(countdown) {
        if (countdownTimers.has(countdown)) {
            clearInterval(countdownTimers.get(countdown));
            countdownTimers.delete(countdown);
        }

        const date = countdown.dataset.date?.trim();

        countdown.hidden = true;

        if (!date) return;

        // Require an explicit timezone.
        if (!/(Z|[+-]\d{2}:\d{2})$/i.test(date)) return;

        const target = Date.parse(date);

        if (!Number.isFinite(target)) return;

        const daysElement = countdown.querySelector('[data-days]');
        const hoursElement = countdown.querySelector('[data-hours]');
        const minutesElement = countdown.querySelector('[data-minutes]');
        const secondsElement = countdown.querySelector('[data-seconds]');

        if (
            !daysElement ||
            !hoursElement ||
            !minutesElement ||
            !secondsElement
        ) {
            return;
        }

        function pad(value) {
            return String(value).padStart(2, '0');
        }

        function stopCountdown() {
            clearInterval(countdownTimers.get(countdown));
            countdownTimers.delete(countdown);

            countdown.hidden = true;
        }

        function updateCountdown() {
            const remaining = target - Date.now();

            if (remaining <= 0) {
                stopCountdown();
                return false;
            }

            const totalSeconds = Math.ceil(remaining / 1000);

            const days = Math.floor(totalSeconds / 86400);
            const hours = Math.floor((totalSeconds % 86400) / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            daysElement.textContent = pad(days);
            hoursElement.textContent = pad(hours);
            minutesElement.textContent = pad(minutes);
            secondsElement.textContent = pad(seconds);

            countdown.hidden = false;

            return true;
        }

        if (updateCountdown()) {
            const timer = setInterval(updateCountdown, 1000);

            countdownTimers.set(countdown, timer);
        }
    }

    /* ======================================================================
       Animated logo
       ====================================================================== */

    function initVideo(video) {
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;

        if (motionPreference.matches) {
            video.autoplay = false;
            video.pause();

            if (video.readyState > 0) {
                video.currentTime = 0;
            }

            return;
        }

        video.autoplay = true;

        const playback = video.play();

        if (playback !== undefined) {
            playback.catch(() => {
                // Autoplay may be restricted by the browser.
                // Keep the poster or current frame visible.
            });
        }
    }

    /* ======================================================================
       Password access
       ====================================================================== */

    function initPasswordAccess(access) {
        const error = access.querySelector('[role="alert"]');

        if (error) {
            access.open = true;
        }
    }

    /* ======================================================================
       Initialization
       ====================================================================== */

    function initPasswordPage(root = document) {
        root.querySelectorAll('[data-countdown]')
            .forEach(initCountdown);

        root.querySelectorAll('.password-page__video')
            .forEach(initVideo);

        root.querySelectorAll('.password-access')
            .forEach(initPasswordAccess);
    }

    function destroyPasswordPage(root) {
        root.querySelectorAll('[data-countdown]')
            .forEach((countdown) => {
                clearInterval(countdownTimers.get(countdown));
                countdownTimers.delete(countdown);
            });

        root.querySelectorAll('.password-page__video')
            .forEach((video) => video.pause());
    }

    /* ======================================================================
       Shopify Theme Editor
       ====================================================================== */

    document.addEventListener('shopify:section:load', (event) => {
        initPasswordPage(event.target);
    });

    document.addEventListener('shopify:section:unload', (event) => {
        destroyPasswordPage(event.target);
    });

    /* ======================================================================
       Motion preferences
       ====================================================================== */

    function updateMotionPreference() {
        document.querySelectorAll('.password-page__video')
            .forEach(initVideo);
    }

    if (motionPreference.addEventListener) {
        motionPreference.addEventListener(
            'change',
            updateMotionPreference
        );
    } else if (motionPreference.addListener) {
        motionPreference.addListener(updateMotionPreference);
    }

    /* ======================================================================
       Start
       ====================================================================== */

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initPasswordPage();
        }, { once: true });
    } else {
        initPasswordPage();
    }
})();
