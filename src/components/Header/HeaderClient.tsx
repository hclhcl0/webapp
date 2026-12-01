"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Search, LogIn, Menu, X, ChevronDown } from 'lucide-react';
import { FaFacebook, FaTwitter, FaYoutube, FaInstagram } from 'react-icons/fa';
import styles from './Header.module.css';

interface SubItem { label: string; url?: string; presetUrl?: string; openInNewTab?: boolean; }
interface MenuItem { id?: string; label: string; url?: string; presetUrl?: string; openInNewTab?: boolean; subItems?: SubItem[]; }
interface LogoConfig {
  height: number;
  position: string;
  showSiteName: boolean;
  line1: string;
  line2: string;
  tagline: string;
  bannerImageUrl: string;
  mobileLogoUrl?: string;
  mobileHeight?: number;
  mobileShowSiteName?: boolean;
}
interface SearchConfig {
  position: string;
  style: string;
  width: number;
}
interface HotlineItem {
  id?: string;
  label?: string;
  phone: string;
}
interface Props {
  menuItems: MenuItem[];
  menuPosition: string;
  navStyle: 'white' | 'primary' | 'gradient';
  logoUrl: string;
  logoConfig: LogoConfig;
  searchConfig: SearchConfig;
  hotlinePosition: string;
  siteName: string;
  phone?: string;
  hotlines?: HotlineItem[];
  actionLink: string;
  socials: { fb?: string; tw?: string; yt?: string; ig?: string; zalo?: string; miniapp?: string; };
}

export const HeaderClient = ({ menuItems, menuPosition, navStyle = 'white', logoUrl, logoConfig, searchConfig, hotlinePosition, siteName, phone = '', hotlines = [], actionLink, socials }: Props) => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Nav style config
  const NAV_STYLES = {
    white: {
      background: '#ffffff',
      borderBottom: '1px solid var(--border-light)',
      linkColor: 'var(--text-dark)',
      linkHoverBg: 'var(--primary-50)',
      linkHoverColor: 'var(--primary)',
      activeColor: 'var(--primary)',
    },
    primary: {
      background: 'linear-gradient(90deg, var(--primary-dark) 0%, var(--primary) 100%)',
      borderBottom: 'none',
      linkColor: '#ffffff',
      linkHoverBg: 'rgba(255,255,255,0.15)',
      linkHoverColor: '#ffffff',
      activeColor: '#ffffff',
    },
    gradient: {
      background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%)',
      borderBottom: 'none',
      linkColor: '#ffffff',
      linkHoverBg: 'rgba(255,255,255,0.15)',
      linkHoverColor: '#ffffff',
      activeColor: '#ffffff',
    },
  };
  const navCfg = NAV_STYLES[navStyle] || NAV_STYLES.white;
  const isColoredNav = navStyle === 'primary' || navStyle === 'gradient';

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); setOpenDropdown(null); }, [pathname]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile drawer when clicking outside the drawer
  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      if (
        mobileOpen &&
        mobileDrawerRef.current &&
        !mobileDrawerRef.current.contains(e.target as Node) &&
        hamburgerRef.current &&
        !hamburgerRef.current.contains(e.target as Node)
      ) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isActive = (url?: string) => url && (pathname === url || pathname.startsWith(url + '/'));
  const resolveUrl = (item: { url?: string; presetUrl?: string }) => item.presetUrl || item.url || '';

  const trimmedPhone = (phone || '').trim();
  const activeHotlines: HotlineItem[] = (
    hotlines && hotlines.length > 0
      ? hotlines
      : trimmedPhone
        ? [{ label: '', phone: trimmedPhone }]
        : []
  )
    .map((h) => ({ ...h, label: (h.label || '').trim(), phone: (h.phone || '').trim() }))
    .filter((h) => h.phone.length > 0);
  const hasAnyLabel = activeHotlines.some((h) => Boolean(h.label));
  const hasHotlineSearch = searchConfig.position === 'hotline';

  const renderHotlineBar = () => {
    if (!hasHotlineSearch && activeHotlines.length === 0) return null;
    return (
      <div className={styles.trendingBar}>
        <div className="container flex flex-wrap justify-between items-center gap-3">
          {hasHotlineSearch ? (
            searchConfig.style === 'inline' ? (
              <div className={styles.searchBarForm}>
                <form action="/search">
                  <input
                    type="text"
                    placeholder="Tìm Kiếm"
                    name="q"
                    style={{ width: `${searchConfig.width}px` }}
                  />
                  <button type="submit" className="btn btn-primary"><Search size={16}/></button>
                </form>
              </div>
            ) : (
              <div className={styles.hotlineSearchBtnWrapper}>
                <button className={styles.searchBtn} onClick={() => setSearchOpen(true)} aria-label="Mở tìm kiếm">
                  <span style={{ marginRight: '6px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark)' }}>Tìm Kiếm</span>
                  <Search size={18} />
                </button>
              </div>
            )
          ) : (
            <div />
          )}
          {activeHotlines.length > 0 && (
            <div className={styles.hotlineActions}>
              {!hasAnyLabel && <span className={styles.hotlineLabel}>SỐ ĐIỆN THOẠI TỔNG ĐÀI</span>}
              {activeHotlines.map((item, idx) => (
                <div key={item.id || idx} className={styles.hotlineItem}>
                  {item.label && <span className={styles.hotlineItemLabel}>{item.label}:</span>}
                  <a href={`tel:${item.phone.replace(/\s+/g, '')}`} className={styles.hotlineNumber}>
                    {item.phone}
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <header ref={headerRef} className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      {hotlinePosition === 'very-top' && renderHotlineBar()}
      {/* Top Bar */}
      <div className={styles.topBar}>
        <div className="container flex flex-wrap justify-between items-center gap-y-1">
          <div className={styles.socials}>
            {socials.fb && <Link href={socials.fb} target="_blank" aria-label="Facebook"><FaFacebook size={16} /></Link>}
            {socials.tw && <Link href={socials.tw} target="_blank" aria-label="Twitter"><FaTwitter size={16} /></Link>}
            {socials.yt && <Link href={socials.yt} target="_blank" aria-label="Youtube"><FaYoutube size={16} /></Link>}
            {socials.ig && <Link href={socials.ig} target="_blank" aria-label="Instagram"><FaInstagram size={16} /></Link>}
            {socials.zalo && <Link href={socials.zalo} target="_blank" aria-label="Zalo OA" style={{ fontSize: '11px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '3px' }}><span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', backgroundColor: 'currentColor', color: 'white', borderRadius: '50%' }}>Z</span></Link>}
            {socials.miniapp && <Link href={socials.miniapp} target="_blank" aria-label="Mini App" style={{ fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '3px' }}>Mini App</Link>}
          </div>
          <div className={styles.authLinks} style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem 0.75rem' }}>
            {searchConfig.position === 'topbar' && (
              searchConfig.style === 'inline' ? (
                <div className={styles.topbarSearchForm}>
                  <form action="/search">
                    <input
                      type="text"
                      placeholder="Tìm Kiếm..."
                      name="q"
                      style={{ width: `${searchConfig.width}px` }}
                    />
                    <button type="submit" aria-label="Tìm kiếm"><Search size={14}/></button>
                  </form>
                </div>
              ) : (
                <button className={styles.topbarSearchBtn} onClick={() => setSearchOpen(true)} aria-label="Tìm kiếm">
                  <Search size={14} />
                </button>
              )
            )}
            {/* Render Hotlines in Top Bar next to Auth Links if hotlinePosition is 'topbar' */}
            {hotlinePosition === 'topbar' && activeHotlines.length > 0 && (
              <div className={styles.topbarHotline} style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem 0.65rem', borderLeft: '1px solid rgba(255, 255, 255, 0.25)', paddingLeft: '0.75rem' }}>
                {!hasAnyLabel && (
                  <span className={styles.topbarHotlineLabel} style={{ fontSize: '0.7rem', fontWeight: 600, opacity: 0.85 }}>TỔNG ĐÀI:</span>
                )}
                {activeHotlines.map((item, idx) => (
                  <div key={item.id || idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    {item.label && (
                      <span className={styles.topbarHotlineLabel} style={{ fontSize: '0.7rem', fontWeight: 600, opacity: 0.9 }}>
                        {item.label}:
                      </span>
                    )}
                    <a
                      href={`tel:${item.phone.replace(/\s+/g, '')}`}
                      className={styles.topbarHotlineNumber}
                      style={{ backgroundColor: '#ef4444', color: '#fff', padding: '0.1rem 0.45rem', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                    >
                      {item.phone}
                    </a>
                  </div>
                ))}
              </div>
            )}
            <Link href="/admin" className="flex items-center gap-1.5" style={{ fontSize: '0.65rem', opacity: 0.9, borderLeft: '1px solid rgba(255, 255, 255, 0.25)', paddingLeft: '0.75rem' }}>
              <LogIn size={12} /> Đăng Nhập / Đăng Ký
            </Link>
          </div>
        </div>
      </div>

      {hotlinePosition === 'above-nav' && renderHotlineBar()}
      {/* Main Nav */}
      <div 
        className={styles.mainNav}
        style={{
          backgroundImage: `url('${logoConfig.bannerImageUrl || '/bg-building.svg'}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className={`container py-3 md:py-4 ${menuPosition === 'below' ? styles.logoRow : 'flex justify-between items-center'}`}>
          {/* Logo — always shown (left or center) */}
          {menuPosition !== 'left' && (
            <LogoBlock logoUrl={logoUrl} siteName={siteName} logoConfig={logoConfig} styles={styles} />
          )}

          {/* Nav inline (right or left position) */}
          {menuPosition !== 'below' && (
            <NavMenu
              menuItems={menuItems}
              pathname={pathname}
              styles={styles}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              isActive={isActive}
              searchConfig={searchConfig}
              setSearchOpen={setSearchOpen}
            />
          )}

          {/* Logo on the right when menu position=left */}
          {menuPosition === 'left' && (
            <LogoBlock logoUrl={logoUrl} siteName={siteName} logoConfig={logoConfig} styles={styles} />
          )}

          {/* Inline search in main nav if configured */}
          {searchConfig.position === 'navbar' && searchConfig.style === 'inline' && (
            <div className={`${styles.searchBarFormNavbar} ${styles.desktopOnly}`}>
              <form action="/search">
                <input
                  type="text"
                  placeholder="Tìm Kiếm"
                  name="q"
                  style={{ width: `${searchConfig.width}px` }}
                />
                <button type="submit" className="btn btn-primary"><Search size={16}/></button>
              </form>
            </div>
          )}

          {/* Search + Hamburger */}
          <div className={styles.navRight}>
            {searchConfig.position !== 'hidden' && (
              <>
                {/* Desktop search icon (only shown when position=navbar and style=popup) */}
                {searchConfig.position === 'navbar' && searchConfig.style === 'popup' && (
                  <button className={`${styles.searchBtn} ${styles.desktopOnly}`} onClick={() => setSearchOpen(true)} aria-label="Tìm kiếm">
                    <Search size={20} />
                  </button>
                )}
                {/* Mobile search icon (always visible on mobile/tablet) */}
                <button className={`${styles.searchBtn} ${styles.mobileOnly}`} onClick={() => setSearchOpen(true)} aria-label="Tìm kiếm">
                  <Search size={20} />
                </button>
              </>
            )}
            <button
              ref={hamburgerRef}
              className={styles.hamburger}
              onClick={() => setMobileOpen(v => !v)}
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Nav below (full width bar) */}
        {menuPosition === 'below' && (
          <div 
            className={styles.navBarBelow}
            style={{
              background: navCfg.background,
              borderTop: isColoredNav ? 'none' : '1px solid var(--border-light)',
              '--nav-link-color': navCfg.linkColor,
              '--nav-link-hover-bg': navCfg.linkHoverBg,
              '--nav-link-hover-color': navCfg.linkHoverColor,
              '--nav-link-active-color': navCfg.activeColor,
            } as React.CSSProperties}
          >
            <div className="container">
              <NavMenu
                menuItems={menuItems}
                pathname={pathname}
                styles={styles}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
                isActive={isActive}
                searchConfig={searchConfig}
                setSearchOpen={setSearchOpen}
              />
            </div>
          </div>
        )}
      </div>

      {hotlinePosition === 'below-nav' && renderHotlineBar()}

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div className={styles.mobileBackdrop} onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile Menu Drawer */}
      <div ref={mobileDrawerRef} className={`${styles.mobileDrawer} ${mobileOpen ? styles.mobileOpen : ''} bg-white`}>
        <div className={styles.mobileDrawerHeader}>
          <span className={styles.mobileDrawerTitle}>MENU</span>
          <button className={styles.mobileDrawerClose} onClick={() => setMobileOpen(false)} aria-label="Đóng menu">
            <X size={18} />
          </button>
        </div>
        <nav>
          <ul>
            {menuItems.map((item, idx) => {
              const hasDropdown = item.subItems && item.subItems.length > 0;
              const key = item.id || String(idx);
              return (
                <li key={key} className={styles.mobileItem}>
                  <div className={styles.mobileItemRow}>
                    {item.url || item.presetUrl
                      ? <Link href={resolveUrl(item)} onClick={() => setMobileOpen(false)} target={item.openInNewTab ? '_blank' : undefined} rel={item.openInNewTab ? 'noreferrer' : undefined} className={isActive(resolveUrl(item)) ? styles.activeItem : ''}>{item.label}</Link>
                      : <span>{item.label}</span>
                    }
                    {hasDropdown && (
                      <button onClick={() => setOpenDropdown(openDropdown === key ? null : key)} className={styles.mobileChevron}>
                        <ChevronDown size={16} style={{ transform: openDropdown === key ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                      </button>
                    )}
                  </div>
                  {hasDropdown && openDropdown === key && (
                    <ul className={`${styles.mobileSubMenu} bg-[var(--primary-50)]`}>
                      {item.subItems!.map((sub, si) => (
                        <li key={si}>
                          <Link
                            href={sub.presetUrl || sub.url || '#'}
                            onClick={() => setMobileOpen(false)}
                            target={sub.openInNewTab ? '_blank' : undefined}
                            rel={sub.openInNewTab ? 'noreferrer' : undefined}
                            className={isActive(sub.presetUrl || sub.url) ? styles.activeItem : ''}
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Premium Fullscreen Search Overlay Popup */}
      {searchOpen && (
        <div className={styles.searchOverlay} onClick={() => setSearchOpen(false)}>
          <button className={styles.closeSearchBtn} onClick={() => setSearchOpen(false)} aria-label="Đóng tìm kiếm">
            <X size={32} />
          </button>
          <div className={styles.searchOverlayContent} onClick={(e) => e.stopPropagation()}>
            <form action="/search" className={styles.searchOverlayForm}>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Nhập từ khóa tìm kiếm..."
                name="q"
                className={styles.searchOverlayInput}
                autoComplete="off"
              />
              <button type="submit" className={styles.searchOverlaySubmitBtn} aria-label="Tìm kiếm">
                <Search size={28} />
              </button>
            </form>
            <p className={styles.searchOverlayTip}>Nhập nội dung cần tìm kiếm và nhấn Enter để tiếp tục</p>
          </div>
        </div>
      )}
    </header>
  );
};

// ── LogoBlock sub-component ──────────────────────────────────────────────────
function LogoBlock({ logoUrl, siteName, logoConfig, styles }: any) {
  const alignClass =
    logoConfig.position === 'center' ? styles.logoCenter :
    logoConfig.position === 'right'  ? styles.logoRight  : '';

  const showSiteNameClass = ''; // Luôn hiển thị tên cơ quan trên di động theo yêu cầu

  return (
    <div className={`${styles.logo} ${alignClass}`}>
      <a href="/" className={
        logoConfig.hoverEffect === 'scale-tilt' ? styles.effectScaleTilt :
        logoConfig.hoverEffect === 'glow' ? styles.effectGlow :
        logoConfig.hoverEffect === 'bounce' ? styles.effectBounce : ''
      }>
        <picture className="flex-shrink-0">
          {logoConfig.mobileLogoUrl && (
            <source media="(max-width: 1024px)" srcSet={logoConfig.mobileLogoUrl} />
          )}
          <Image
            src={logoUrl}
            alt={siteName}
            className={styles.logoImg}
            width={144}
            height={136}
            style={{
              '--logo-height': `${logoConfig.height}px`,
              '--mobile-logo-height': `${logoConfig.mobileHeight || 52}px`
            } as any}
            unoptimized={!(logoUrl.startsWith('/') || logoUrl.startsWith('./'))}
            priority
          />
        </picture>
        {logoConfig.showSiteName && (
          <div className={`${styles.logoTextBlock} ${showSiteNameClass} whitespace-nowrap`}>
            {logoConfig.line1 && <span className={styles.logoLine1}>{logoConfig.line1}</span>}
            {logoConfig.line2 && <span className={styles.logoLine2}>{logoConfig.line2}</span>}
            {logoConfig.tagline && <span className={styles.logoTagline}>{logoConfig.tagline}</span>}
          </div>
        )}
      </a>
    </div>
  );
}

// ── Reusable NavMenu sub-component ──────────────────────────────────────────
function NavMenu({ menuItems, pathname, styles, openDropdown, setOpenDropdown, isActive, searchConfig, setSearchOpen }: any) {
  return (
    <nav className={styles.navMenu}>
      <ul>
        {menuItems.map((item: any, idx: number) => {
          const hasDropdown = item.subItems && item.subItems.length > 0;
          const key = item.id || String(idx);
          const active = isActive(item.url);
          return (
            <li
              key={key}
              className={`${hasDropdown ? styles.hasDropdown : ''} ${active ? styles.activeItem : ''}`}
              onMouseEnter={() => hasDropdown && setOpenDropdown(key)}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              {(() => { const resolvedUrl = item.presetUrl || item.url; return resolvedUrl ? (
                <a href={resolvedUrl} className={hasDropdown ? styles.dropdownToggle : ''} target={item.openInNewTab ? '_blank' : undefined} rel={item.openInNewTab ? 'noreferrer' : undefined}>
                  {item.label}
                  {hasDropdown && <ChevronDown size={14} className={styles.chevron} />}
                </a>
              ) : (
                <span className={styles.dropdownToggle}>
                  {item.label}
                  {hasDropdown && <ChevronDown size={14} className={styles.chevron} />}
                </span>
              ); })()}
              {hasDropdown && (
                <ul className={`${styles.dropdown} ${openDropdown === key ? styles.dropdownOpen : ''} bg-white`}>
                  {item.subItems.map((sub: any, si: number) => (
                    <li key={si}>
                      <a href={sub.presetUrl || sub.url || '#'} className={isActive(sub.presetUrl || sub.url) ? styles.activeSubItem : ''} target={sub.openInNewTab ? '_blank' : undefined} rel={sub.openInNewTab ? 'noreferrer' : undefined}>
                        {sub.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
        {/* Render search to the right of the menu items if search position is 'menu' */}
        {searchConfig && searchConfig.position === 'menu' && (
          <li className={styles.menuSearchItem}>
            {searchConfig.style === 'inline' ? (
              <div className={styles.searchBarFormNavbar}>
                <form action="/search">
                  <input
                    type="text"
                    placeholder="Tìm Kiếm"
                    name="q"
                    style={{ width: `${searchConfig.width}px` }}
                  />
                  <button type="submit" className="btn btn-primary"><Search size={16}/></button>
                </form>
              </div>
            ) : (
              <button className={styles.searchBtn} onClick={() => setSearchOpen(true)} aria-label="Tìm kiếm">
                <Search size={18} />
              </button>
            )}
          </li>
        )}
      </ul>
    </nav>
  );
}
