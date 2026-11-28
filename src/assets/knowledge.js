(() => {
  const buttons = Array.from(document.querySelectorAll('.kb-filter'));
  const sections = Array.from(document.querySelectorAll('.kb-section'));
  if (!buttons.length || !sections.length) return;

  const setFilter = target => {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.section === target));
    }
    for (const section of sections) {
      section.hidden = target !== 'all' && section.id !== target;
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const target = button.dataset.section || 'all';
      setFilter(target);
      if (target !== 'all') {
        const section = document.getElementById(target);
        if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
})();
