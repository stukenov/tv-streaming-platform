// TV Planner - Client-side enhancements

/**
 * Form validation and UX improvements
 */
document.addEventListener('DOMContentLoaded', () => {
  // Add loading state to forms
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton && !form.classList.contains('no-loading')) {
        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="spinner"></span> Processing...';
      }
    });
  });

  // Auto-resize textareas
  const textareas = document.querySelectorAll('textarea');
  textareas.forEach(textarea => {
    textarea.addEventListener('input', function() {
      this.style.height = 'auto';
      this.style.height = this.scrollHeight + 'px';
    });
  });

  // JSON validation for textarea with name="rules_json"
  const jsonTextareas = document.querySelectorAll('textarea[name="rules_json"]');
  jsonTextareas.forEach(textarea => {
    textarea.addEventListener('blur', function() {
      try {
        if (this.value.trim()) {
          JSON.parse(this.value);
          this.style.borderColor = 'hsl(142 76% 60%)';
        }
      } catch (e) {
        this.style.borderColor = 'hsl(0 84% 60%)';
        if (!this.nextElementSibling || !this.nextElementSibling.classList.contains('form-error')) {
          const error = document.createElement('div');
          error.className = 'form-error';
          error.textContent = 'Invalid JSON: ' + e.message;
          this.parentNode.appendChild(error);
          setTimeout(() => error.remove(), 5000);
        }
      }
    });
  });

  // Pretty print JSON in textareas
  const formatJsonButtons = document.querySelectorAll('[data-format-json]');
  formatJsonButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = button.getAttribute('data-format-json');
      const textarea = document.getElementById(targetId);
      if (textarea) {
        try {
          const json = JSON.parse(textarea.value);
          textarea.value = JSON.stringify(json, null, 2);
        } catch (e) {
          alert('Invalid JSON: ' + e.message);
        }
      }
    });
  });

  // Confirm dialogs for destructive actions
  const destructiveButtons = document.querySelectorAll('.btn-destructive, [data-confirm]');
  destructiveButtons.forEach(button => {
    if (!button.hasAttribute('onclick')) {
      button.addEventListener('click', (e) => {
        const message = button.getAttribute('data-confirm') || 'Are you sure?';
        if (!confirm(message)) {
          e.preventDefault();
          return false;
        }
      });
    }
  });

  // Toast notifications
  window.showToast = function(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `alert alert-${type}`;
    toast.style.position = 'fixed';
    toast.style.top = '20px';
    toast.style.right = '20px';
    toast.style.zIndex = '9999';
    toast.style.minWidth = '300px';
    toast.style.animation = 'slideInRight 0.3s ease-out';
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideOutRight 0.3s ease-out';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  // Table row selection
  const selectableRows = document.querySelectorAll('tr[data-selectable]');
  selectableRows.forEach(row => {
    row.style.cursor = 'pointer';
    row.addEventListener('click', function(e) {
      if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
        this.classList.toggle('selected');
      }
    });
  });

  // Search/filter functionality
  const searchInputs = document.querySelectorAll('[data-search]');
  searchInputs.forEach(input => {
    const targetTable = document.querySelector(input.getAttribute('data-search'));
    if (targetTable) {
      input.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const rows = targetTable.querySelectorAll('tbody tr');

        rows.forEach(row => {
          const text = row.textContent.toLowerCase();
          row.style.display = text.includes(searchTerm) ? '' : 'none';
        });
      });
    }
  });

  // Copy to clipboard
  window.copyToClipboard = function(text) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Copied to clipboard!', 'success');
    }).catch(() => {
      showToast('Failed to copy', 'error');
    });
  };

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K for quick search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      const searchInput = document.querySelector('input[type="search"], input[data-search]');
      if (searchInput) searchInput.focus();
    }

    // Escape to close modals/cancel
    if (e.key === 'Escape') {
      const cancelButton = document.querySelector('.btn-secondary, .btn-outline');
      if (cancelButton) cancelButton.click();
    }
  });

  // Auto-save draft (for long forms)
  const draftForms = document.querySelectorAll('[data-auto-save]');
  draftForms.forEach(form => {
    const formId = form.id || 'form-draft';

    // Load saved draft
    const savedDraft = localStorage.getItem(formId);
    if (savedDraft) {
      try {
        const data = JSON.parse(savedDraft);
        Object.keys(data).forEach(key => {
          const input = form.querySelector(`[name="${key}"]`);
          if (input) input.value = data[key];
        });
      } catch (e) {
        console.error('Failed to load draft:', e);
      }
    }

    // Save on input
    form.addEventListener('input', () => {
      const formData = new FormData(form);
      const data = {};
      formData.forEach((value, key) => {
        data[key] = value;
      });
      localStorage.setItem(formId, JSON.stringify(data));
    });

    // Clear on submit
    form.addEventListener('submit', () => {
      localStorage.removeItem(formId);
    });
  });

  // Add smooth scroll behavior
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }

  tr.selected {
    background: hsl(var(--muted)) !important;
  }

  .fade-in {
    animation: fadeIn 0.3s ease-out;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);
