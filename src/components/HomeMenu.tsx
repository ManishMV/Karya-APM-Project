/**
 * The dashboard's side menu, the worker-certificate page and the notifications page,
 * shaped like the real app. Only "Worker certificate" does something in the menu;
 * the other items are there so the menu looks like the one she knows.
 */
import { useMemo, useState } from 'react';
import { useApp } from '../AppContext';
import { certificateImage, downloadCertificate, type CertInfo } from '../lib/certificate';
import { log } from '../lib/events';
import { homeCard } from '../lib/progress';
import { ArrowLeft, Award, Bell, Check, Close, Doc, Download, Eye, Gear, Power, Qr, Refresh, Plus, User } from './Icons';

/** A made-up worker ID for the prototype. */
export const WORKER_ID = '104527';

export function MenuDrawer({ onClose, onCertificates }: { onClose: () => void; onCertificates: () => void }) {
  const { t } = useApp();
  const items = [
    { icon: <Plus size={26} className="text-brand" />, title: t('menuAddAccount') },
    { icon: <Award size={28} />, title: t('menuCert'), sub: t('menuCertSub'), onClick: onCertificates },
    { icon: <Refresh size={28} />, title: t('menuRefresh'), sub: t('menuRefreshSub') },
    { icon: <Qr size={28} />, title: t('menuScanQr'), sub: t('menuScanQrSub') },
    { icon: <Gear size={28} />, title: t('menuSettings') },
    { icon: <Power size={26} />, title: t('menuLogout') },
  ];
  return (
    <div className="absolute inset-0 z-30 flex" role="dialog" aria-modal="true" aria-label={t('menu')} data-menu>
      <div className="flex h-full w-[82%] flex-col overflow-y-auto rounded-r-2xl bg-white shadow-2xl motion-safe:animate-[slideIn_.2s_ease-out]">
        <div className="h-3 bg-[#ECECEC]" />
        <div className="flex items-center gap-3 border-b border-[#D5DEDC] px-4 py-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[#E7E7E7]">
            <User size={46} />
          </span>
          <span className="min-w-0">
            <span className="block text-[19px] font-medium text-ink">{t('workerName')}</span>
            <span className="block text-[14px] text-ink-soft">
              {t('idLabel')}: {WORKER_ID}
            </span>
          </span>
        </div>
        <ul>
          {items.map((it) => (
            <li key={it.title} className="border-b border-[#D5DEDC]">
              <button
                type="button"
                onClick={it.onClick}
                aria-disabled={!it.onClick}
                className={`flex w-full items-center gap-4 px-4 py-3.5 text-left ${it.onClick ? 'active:bg-mint-bg' : 'cursor-default'}`}
                data-menu-item={it.onClick ? 'certificates' : undefined}
              >
                <span className="grid w-8 shrink-0 place-items-center text-ink">{it.icon}</span>
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold text-ink">{it.title}</span>
                  {it.sub && <span className="block text-[13px] leading-snug text-ink-soft">{it.sub}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" aria-label={t('close')} className="flex-1 bg-black/40" onClick={onClose} />
    </div>
  );
}

function PageHeader({ title, onBack, bell = false }: { title: string; onBack: () => void; bell?: boolean }) {
  const { t } = useApp();
  return (
    <header className="flex items-center gap-3 bg-teal px-4 py-3 text-white">
      <button type="button" onClick={onBack} aria-label={t('back')} className="grid h-10 w-10 place-items-center rounded-md bg-white/20">
        <ArrowLeft size={24} />
      </button>
      <h1 className="flex-1 text-center text-[17px] font-semibold">{title}</h1>
      {bell ? (
        <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-teal-ring bg-teal-dark/60" aria-hidden>
          <Bell size={22} />
        </span>
      ) : (
        <span className="w-10" aria-hidden />
      )}
    </header>
  );
}

/** Her certificates. Passing the trial earns exactly one; until then, the empty state from the real app. */
export function CertificatesPage({ onBack }: { onBack: () => void }) {
  const { t, lang, progress } = useApp();
  const earned = progress.certificateAt > 0;
  const [viewing, setViewing] = useState(false);
  const info: CertInfo = { name: t('workerName'), skill: t('certTitleKn'), lang, title: t('menuCert'), date: progress.certificateAt };
  const download = () => {
    log('certificate_downloaded', { lang, from: 'menu' });
    downloadCertificate(info);
  };
  const date = earned ? new Date(progress.certificateAt).toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  return (
    <div className="relative flex h-full flex-col bg-mint-bg" data-page="certificates">
      <PageHeader title={t('menuCert')} onBack={onBack} />
      <main className="flex-1 overflow-y-auto p-4">
        {earned ? (
          <section className="rounded-2xl border-4 border-double border-[#F2B233] bg-white p-4 shadow-sm" data-certificate>
            <div className="flex items-center gap-3">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-teal text-[#F2B233]">
                <Check size={30} />
              </span>
              <span className="min-w-0">
                <span className="block text-[18px] font-semibold leading-snug text-teal">{t('certTitleKn')}</span>
                <span className="block text-[15px] text-ink">{t('workerName')}</span>
                <span className="block text-[13px] text-ink-soft">{t('certEarnedOn').replace('{d}', date)}</span>
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  log('certificate_viewed', { lang });
                  setViewing(true);
                }}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-brand text-[16px] font-semibold text-white active:scale-[.98]"
                data-view-cert
              >
                <Eye size={20} /> {t('view')}
              </button>
              <button
                type="button"
                onClick={download}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-brand bg-white text-[16px] font-semibold text-brand-dark active:scale-[.98]"
              >
                <Download size={20} /> {t('download')}
              </button>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl bg-white px-5 py-6 text-center shadow-sm" data-certificate-empty>
            <Doc size={84} className="mx-auto text-[#BDBDBD]" />
            <p className="mt-4 text-[16px] leading-relaxed text-ink">{t('certsEmpty')}</p>
            <hr className="my-5 border-[#CFCFCF]" />
            <p className="text-[16px] leading-relaxed text-ink">{t('certsEmptyHelp')}</p>
          </section>
        )}
      </main>
      {viewing && <CertViewer info={info} onClose={() => setViewing(false)} onDownload={download} />}
    </div>
  );
}

/** Full-screen view of the certificate, the same image she downloads. */
function CertViewer({ info, onClose, onDownload }: { info: CertInfo; onClose: () => void; onDownload: () => void }) {
  const { t } = useApp();
  const src = useMemo(() => certificateImage(info), [info.name, info.skill, info.lang, info.title, info.date]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-teal-dark" role="dialog" aria-modal="true" aria-label={t('menuCert')} data-cert-viewer>
      <div className="flex justify-end p-3">
        <button type="button" onClick={onClose} aria-label={t('close')} className="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white">
          <Close size={24} />
        </button>
      </div>
      <div className="flex flex-1 flex-col justify-center px-3">
        {src && <img src={src} alt={`${info.title} · ${info.name} · ${info.skill}`} className="block w-full rounded-lg shadow-2xl" />}
      </div>
      <div className="p-4">
        <button
          type="button"
          onClick={onDownload}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-white text-[16px] font-semibold text-brand-dark active:scale-[.98]"
        >
          <Download size={20} /> {t('download')}
        </button>
      </div>
    </div>
  );
}

interface Note {
  key: string;
  title: string;
  body: string;
  time: string;
  unread?: boolean;
  onClick?: () => void;
}

/** Notifications, newest first. They follow her saved progress. */
export function NotificationsPage({ onBack, onResults, onCertificates }: { onBack: () => void; onResults?: () => void; onCertificates: () => void }) {
  const { t, progress } = useApp();
  const card = homeCard(progress);
  const days = (n: number) => t('timeDays').replace('{n}', String(n));
  const notes: Note[] = [];
  if (progress.certificateAt) notes.push({ key: 'cert', title: t('notifCertTitle'), body: t('notifCertBody'), time: t('timeNow'), onClick: onCertificates });
  if (card === 'results' || progress.resultsReady)
    notes.push({ key: 'results', title: t('notifResultsTitle'), body: t('notifResultsBody'), time: t('timeNow'), unread: !progress.certificateAt, onClick: onResults });
  if (card === 'checking' || progress.batch === 'submitted') notes.push({ key: 'sent', title: t('notifSentTitle'), body: t('notifSentBody'), time: card === 'checking' ? t('timeNow') : days(1) });
  notes.push({ key: 'id', title: t('notifIdTitle').replace('{id}', WORKER_ID), body: t('notifIdBody'), time: days(3) });

  return (
    <div className="flex h-full flex-col bg-mint-bg" data-page="notifications">
      <PageHeader title={t('notifications')} onBack={onBack} bell />
      <ul className="flex-1 overflow-y-auto">
        {notes.map((n) => {
          const body = (
            <>
              <span className="flex items-start gap-2">
                {n.unread && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#E5252A]" aria-hidden />}
                <span className="block text-[18px] font-semibold leading-snug text-ink">{n.title}</span>
              </span>
              <span className="mt-1 block text-[15px] leading-relaxed text-ink-soft">{n.body}</span>
              <span className="mt-1 block text-right text-[14px] text-ink-soft">{n.time}</span>
            </>
          );
          return (
            <li key={n.key} className="border-b border-[#DCE7E4]" data-note={n.key}>
              {n.onClick ? (
                <button type="button" onClick={n.onClick} className="block w-full px-4 py-3 text-left active:bg-white">
                  {body}
                </button>
              ) : (
                <div className="px-4 py-3">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
