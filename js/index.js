document.addEventListener('DOMContentLoaded', () => {
    const micBtn = document.getElementById('micBtn');
    const micIcon = document.getElementById('micIcon'); // <img> внутри кнопки
    const sphere = document.getElementById('sphere');

    // Пути к своим SVG
    const micOnSVG = "icon/mic-mute.svg";
    const micOffSVG = "icon/mic.svg";

    // Базовый размер шарика из CSS
    let baseSize = parseInt(window.getComputedStyle(sphere).width);

    let audioCtx;
    let analyser;
    let dataArray;
    let source;
    let mediaStream = null;
    let listening = false;
    let avgVolume = 0;

    micBtn.addEventListener('click', async () => {
        if (!mediaStream) {
            // первый запрос к микрофону
            try {
                mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                source = audioCtx.createMediaStreamSource(mediaStream);
                analyser = audioCtx.createAnalyser();
                source.connect(analyser);
                analyser.fftSize = 256;
                dataArray = new Uint8Array(analyser.frequencyBinCount);

                listening = true;
                micIcon.src = micOnSVG;
                visualizeAudio();
            } catch (err) {
                console.error('Ошибка доступа к микрофону:', err);
            }
        } else {
            if (!listening) {
                mediaStream.getAudioTracks().forEach(track => track.enabled = true);
                audioCtx.resume();
                listening = true;
                micIcon.src = micOnSVG;
                visualizeAudio();
            } else {
                mediaStream.getAudioTracks().forEach(track => track.enabled = false);
                listening = false;
                micIcon.src = micOffSVG;

                // вернуть шар к базовому размеру
                sphere.style.width = baseSize + 'px';
                sphere.style.height = baseSize + 'px';
                sphere.style.backgroundColor = 'rgb(110,205,51)';
                sphere.style.boxShadow = '0 0 20px rgba(110,205,51,0.5)';
            }
        }
    });

    function visualizeAudio() {
        if (!listening) return;
        requestAnimationFrame(visualizeAudio);

        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        avgVolume = sum / dataArray.length;

        // Ограничение максимального размера
        const maxSize = baseSize * 1.5; // максимум 2x базового размера
        let size = Math.min(maxSize, baseSize + avgVolume / 2);
        sphere.style.width = size + 'px';
        sphere.style.height = size + 'px';

        // Ограничение яркости, чтобы шар оставался зелёным
        const maxLightness = 70;
        const lightness = Math.min(maxLightness, 50 + avgVolume / 3);
        sphere.style.backgroundColor = `hsl(120,70%,${lightness}%)`;
        sphere.style.boxShadow = `0 0 ${avgVolume/2}px hsl(120,70%,${lightness}%)`;
    }
});
