const start = document.querySelector('#lab-start');
const briefing = document.querySelector('#lab-briefing');
const heading = document.querySelector('#briefing-title');

if (start && briefing && heading && typeof briefing.showModal === 'function') {
  start.setAttribute('aria-haspopup', 'dialog');

  start.addEventListener('click', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    briefing.showModal();
    heading.focus();
    event.preventDefault();
  });

  briefing.addEventListener('close', () => start.focus());
}
