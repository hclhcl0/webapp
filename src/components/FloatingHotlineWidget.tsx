'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Building2,
  Clock,
  Headset,
  HeartPulse,
  Phone,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  Syringe,
  X,
} from 'lucide-react';
import styles from './FloatingHotlineWidget.module.css';

export interface FloatingHotlineItem {
  id?: string;
  icon?: 'syringe' | 'reproductive' | 'stethoscope' | 'hospital' | 'bug' | 'phone';
  color?: 'teal' | 'pink' | 'blue' | 'amber' | 'emerald' | 'red';
  title: string;
  subtitle?: string;
  phone: string;
  extensionNote?: string;
}

export interface FloatingHotlineConfig {
  enabled?: boolean;
  onlyHomePage?: boolean;
  position?: 'bottom-left' | 'bottom-right';
  title?: string;
  buttonLabel?: string;
  mainPhone?: string;
  workingHours?: string;
  items?: FloatingHotlineItem[];
}

const COLOR_STYLES: Record<string, { bg: string; titleColor: string }> = {
  teal: { bg: 'linear-gradient(135deg, #0d9488, #14b8a6)', titleColor: '#0f766e' },
  pink: { bg: 'linear-gradient(135deg, #db2777, #ec4899)', titleColor: '#be185d' },
  blue: { bg: 'linear-gradient(135deg, #1d4ed8, #2563eb)', titleColor: '#1d4ed8' },
  amber: { bg: 'linear-gradient(135deg, #d97706, #f59e0b)', titleColor: '#b45309' },
  emerald: { bg: 'linear-gradient(135deg, #059669, #10b981)', titleColor: '#047857' },
  red: { bg: 'linear-gradient(135deg, #dc2626, #ef4444)', titleColor: '#b91c1c' },
};

function renderBranchIcon(icon?: string) {
  switch (icon) {
    case 'syringe':
      return <Syringe size={16} />;
    case 'reproductive':
      return <HeartPulse size={16} />;
    case 'stethoscope':
      return <Stethoscope size={16} />;
    case 'hospital':
      return <Building2 size={16} />;
    case 'bug':
      return <ShieldCheck size={16} />;
    default:
      return <Phone size={15} />;
  }
}

function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function FloatingHotlineWidget({ config }: { config?: FloatingHotlineConfig | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  if (!config?.enabled) return null;
  if (config.onlyHomePage && pathname !== '/') return null;

  const mainPhone = (config.mainPhone || '').trim();
  const items = Array.isArray(config.items)
    ? config.items.filter((it) => Boolean(it?.phone?.trim() && it?.title?.trim()))
    : [];

  if (!mainPhone && items.length === 0) return null;

  const isRight = config.position === 'bottom-right';
  const cardTitle = (config.title || 'TỔNG ĐÀI TƯ VẤN').trim();
  const fabLabel = (config.buttonLabel || 'Tổng đài tư vấn').trim();
  const fabPhonePreview = mainPhone || items[0]?.phone || '';

  return (
    <div ref={wrapRef}>
      {open && (
        <div
          className={`${styles.panel} ${isRight ? styles.panelRight : ''}`}
          role="dialog"
          aria-label={cardTitle}
        >
          {/* Header Banner */}
          <div className={styles.cardHeader}>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setOpen(false)}
              aria-label="Đóng bảng tổng đài"
            >
              <X size={14} />
            </button>

            <div className={styles.headerTop}>
              <div className={styles.headerBadge}>
                <Headset size={17} />
              </div>
              <h3 className={styles.headerTitle}>{cardTitle}</h3>
            </div>

            {config.workingHours?.trim() && (
              <div className={styles.workingHours}>
                <Clock size={12} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{config.workingHours.trim()}</span>
              </div>
            )}
          </div>

          {/* Primary Featured Hotline Number */}
          {mainPhone && (
            <div className={styles.mainPhoneWrap}>
              <a
                href={toTelHref(mainPhone)}
                className={styles.mainPhoneCard}
                title={`Gọi tổng đài ${mainPhone}`}
              >
                <span className={styles.mainPhoneIcon}>
                  <PhoneCall size={13} />
                </span>
                <span className={styles.mainPhoneText}>{mainPhone}</span>
              </a>
            </div>
          )}

          {/* Stacked Branch Hotline Cards */}
          {items.length > 0 && (
            <div className={styles.bodyScroll}>
              {items.map((item, idx) => {
                const palette = COLOR_STYLES[item.color || 'teal'] || COLOR_STYLES.teal;
                return (
                  <div key={item.id || idx} className={styles.branchCard}>
                    <div
                      className={styles.branchIconRing}
                      style={{ background: palette.bg }}
                      aria-hidden="true"
                    >
                      {renderBranchIcon(item.icon)}
                    </div>

                    <div className={styles.branchContent}>
                      <div className={styles.branchTitle} style={{ color: palette.titleColor }}>
                        {item.title.trim()}
                      </div>
                      {item.subtitle?.trim() && (
                        <div className={styles.branchSubtitle}>{item.subtitle.trim()}</div>
                      )}
                      <div className={styles.branchDivider} />
                      <div className={styles.branchNumberRow}>
                        <a
                          href={toTelHref(item.phone)}
                          className={styles.branchPhoneLink}
                          title={`Gọi ${item.phone}`}
                        >
                          {item.phone.trim()}
                        </a>
                        {item.extensionNote?.trim() && (
                          <span className={styles.branchExtNote}>{item.extensionNote.trim()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className={styles.cardFooter}>
            Chạm vào số điện thoại để thực hiện cuộc gọi ngay
          </div>
        </div>
      )}

      {/* Floating Toggle Pill Button */}
      <button
        type="button"
        className={`${styles.fab} ${isRight ? styles.fabRight : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`${fabLabel} ${fabPhonePreview}`}
      >
        <span className={styles.fabIconCircle}>
          <span className={styles.fabPulse} />
          {open ? <X size={14} /> : <PhoneCall size={13} />}
        </span>
        <span className={styles.fabTextCol}>
          <span className={styles.fabSub}>{fabLabel}</span>
          {fabPhonePreview && <span className={styles.fabPhone}>{fabPhonePreview}</span>}
        </span>
      </button>
    </div>
  );
}
