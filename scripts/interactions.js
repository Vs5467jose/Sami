/**
 * Easter Eggs, Micro-Interactions & Modal Dialogs
 * Handles:
 * 1. Letter reveal and staggered paragraph animations
 * 2. 'Cobrar stickers pendientes' rejected transaction dialog
 * 3. Toast notification system & clipboard copy
 */

class InteractionsEngine {
  constructor() {
    this.init();
  }

  init() {
    this.setupModals();
    this.setupButtons();
  }

  setupModals() {
    const stickerBtn = document.getElementById('stickerBtn');
    const stickerModal = document.getElementById('stickerModal');

    if (stickerBtn) {
      stickerBtn.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playDenialSound();
        if (stickerModal) {
          this.openModal(stickerModal);
        } else {
          this.showToast("🚫 Transacción Rechazada", "Error 403: El usuario no comparte stickers.", "📱");
        }
      });
    }

    // Modal close buttons
    document.querySelectorAll('.modal-close-btn, .btn-modal-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-overlay');
        if (modal) this.closeModal(modal);
      });
    });

    // Close on backdrop click
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeModal(modal);
      });
    });
  }

  setupButtons() {
    // Open Letter Button
    const openLetterBtn = document.getElementById('openLetterBtn');
    const letterCard = document.getElementById('letterCard');

    if (openLetterBtn && letterCard) {
      openLetterBtn.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playLetterOpenSound();
        openLetterBtn.style.display = 'none';
        letterCard.classList.add('visible');

        // Trigger staggered paragraph reveal
        this.revealLetterParagraphs();

        // Smooth scroll to letter
        setTimeout(() => {
          letterCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 300);
      });
    }

    // Copy letter button
    const copyBtn = document.getElementById('copyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = `Samira,\n\nSé que estos días no han sido fáciles, que el cuerpo duele y que estar en medio de una recuperación cansa el alma. Me duele no poder estar ahí al lado tuyo para cuidarte en persona, para sacarte una sonrisa de frente o simplemente acompañarte en silencio mientras pasa el malestar.\n\nPero la distancia no me impide querer estar presente. Hice este rincón para ti porque quiero recordarte lo increíblemente valiosa, fuerte y especial que eres. No imaginas cuánto me importas y lo mucho que me gustas; desde que llegaste, hasta los días más simples se sienten diferentes solo por hablar contigo.\n\nEsta es mi forma de abrazarte a la distancia, de recordarte que no estás sola y de hacerte sentir lo querida que eres. Muy pronto vas a salir de esto totalmente recuperada, llena de vida otra vez, y aquí voy a estar esperando verte bien.\n\nRecupérate pronto, mi negrita. Te pienso mucho.\n\n— José Andrés`;

        navigator.clipboard.writeText(text).then(() => {
          if (window.soundEngine) window.soundEngine.playPopSound();
          this.showToast("💌 Guardado", "Dedicatoria copiada al portapapeles", "✨");
        }).catch(() => {
          this.showToast("💌 Dedicatoria", "Recupérate pronto, mi negrita ✨", "🌸");
        });
      });
    }

    // Retry sticker action inside modal
    const retryStickerBtn = document.getElementById('retryStickerBtn');
    if (retryStickerBtn) {
      retryStickerBtn.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playDenialSound();
        const modal = document.getElementById('stickerModal');
        if (modal) this.closeModal(modal);
        setTimeout(() => {
          this.showToast("🚫 Intento Fallido", "Samira sigue resguardando sus stickers bajo llave 🔐", "😂");
        }, 300);
      });
    }
  }

  openModal(modalElement) {
    if (!modalElement) return;
    modalElement.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeModal(modalElement) {
    if (!modalElement) return;
    modalElement.classList.remove('active');
    document.body.style.overflow = '';
  }

  /**
   * Displays luxury frosted glass toast notification
   */
  showToast(title, description, icon = "✨") {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'custom-toast';
    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-desc">${description}</div>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-exit');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 4000);
  }

  /**
   * Staggered smooth reveal of letter paragraphs
   */
  revealLetterParagraphs() {
    const paragraphs = document.querySelectorAll('.letter-paragraph');
    paragraphs.forEach((p, idx) => {
      setTimeout(() => {
        p.classList.add('visible');
        if (window.soundEngine && idx === 0) {
          window.soundEngine.playPopSound();
        }
      }, 300 + idx * 650);
    });
  }
}

window.interactionsEngine = null;
window.addEventListener('DOMContentLoaded', () => {
  window.interactionsEngine = new InteractionsEngine();
});
