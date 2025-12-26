export class VideoController {
  constructor() {
    this.video = document.getElementById('hero-video');
    this.soundBtn = document.getElementById('sound-btn');
    this.initialized = false;

    this.init();
  }

  init() {
    if (!this.video || !this.soundBtn) return;

    this.video.muted = true;
    this.video.playsInline = true;

    this.video.addEventListener('loadeddata', () => {
      this.video.play().catch(err => {
        console.warn('Autoplay prevented:', err);
      });
    });

    this.soundBtn.addEventListener('click', () => {
      this.enableSound();
    });

    this.initialized = true;
  }

  enableSound() {
    if (!this.video) return;

    this.video.currentTime = 0;
    this.video.muted = false;
    this.video.play();

    if (this.soundBtn) {
      this.soundBtn.style.display = 'none';
    }
  }
}
