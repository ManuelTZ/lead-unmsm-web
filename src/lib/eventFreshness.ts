import { getTodayInLima } from '@/lib/date';

/**
 * El sitio es estático: entre un despliegue y otro, un evento puede haber terminado.
 * Archiva en el navegador las tarjetas cuya fecha ya pasó.
 */
export function archiveFinishedEvents(root: ParentNode = document, today = getTodayInLima()) {
  const isFinished = ({ dataset }: HTMLElement) => (dataset.eventDate ?? today) < today;
  const archive = root.querySelector<HTMLElement>('[data-past-events]');

  root.querySelectorAll<HTMLElement>('[data-upcoming-events]').forEach((agenda) => {
    const finished = Array.from(agenda.querySelectorAll<HTMLElement>('[data-event-card]')).filter(
      isFinished,
    );

    for (const card of finished) {
      const status = card.querySelector<HTMLElement>('[data-event-status]');
      if (status) {
        status.textContent = 'Finalizado';
        status.classList.replace('upcoming', 'past');
      }

      if (archive) archive.prepend(card);
      else card.remove();
    }

    const empty = agenda.querySelector<HTMLElement>('[data-upcoming-empty]');
    if (empty) empty.hidden = Boolean(agenda.querySelector('[data-event-card]'));
  });

  root.querySelectorAll<HTMLElement>('[data-event-section]').forEach((section) => {
    section.hidden = !section.querySelector('[data-event-card]');
  });

  root.querySelectorAll<HTMLElement>('[data-event-detail]').forEach((detail) => {
    if (!isFinished(detail)) return;

    const status = detail.querySelector<HTMLElement>('[data-event-status]');
    if (status) status.textContent = 'Finalizado';
    detail.querySelector('[data-event-actions]')?.remove();
  });
}
