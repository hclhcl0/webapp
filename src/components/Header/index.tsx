import React from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

import { getPayload } from 'payload';
import configPromise from '@payload-config';
import { unstable_cache } from 'next/cache';
import { HeaderClient } from './HeaderClient';
import styles from './Header.module.css';

// Cache site-settings 60 giây — giảm DB query từ mỗi request → 1 lần/phút
const getCachedSettings = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise });
    return payload.findGlobal({ slug: 'site-settings', depth: 2 });
  },
  ['site-settings-header'],
  { revalidate: 60, tags: ['site-settings'] }
);

export const Header = async () => {
  let menuItems: any[] = [];
  let menuPosition = 'right';
  let logoConfig = {
    height: 52, position: 'left', showSiteName: true,
    line1: 'TRUNG TÂM KIỂM SOÁT BỆNH TẬT', line2: 'THÀNH PHỐ ĐÀ NẴNG',
    tagline: '', bannerImageUrl: '', mobileLogoUrl: '',
    mobileHeight: 52, mobileShowSiteName: false, hoverEffect: 'scale-tilt',
  };
  let searchConfig = { position: 'hotline', style: 'inline', width: 250 };
  let fb: any, tw: any, yt: any, ig: any, zalo: any, miniapp: any;
  let phone = '';
  let actionLink = '';
  let hotlines: Array<{ id?: string; label?: string; phone: string }> = [];
  let hotlinePosition = 'below-nav';
  let logoUrl = '/logo.png';
  let siteName = 'CDC Đà Nẵng';
  let navStyle: 'white' | 'primary' | 'gradient' = 'white';

  try {
    const s = await getCachedSettings() as any;
    const headerData = s?.header || {};
    const menuData = s?.menu || {};
    menuItems = menuData?.menuItems || [];
    menuPosition = menuData?.menuPosition || 'right';
    navStyle = menuData?.navStyle || 'white';
    const lc = headerData.logoCustomization || {};
    logoConfig = {
      height: lc.logoHeight || 52,
      position: lc.logoPosition || 'left',
      showSiteName: lc.showSiteName !== false,
      line1: lc.siteNameLine1 || 'TRUNG TÂM KIỂM SOÁT BỆNH TẬT',
      line2: lc.siteNameLine2 || 'THÀNH PHỐ ĐÀ NẴNG',
      tagline: lc.siteTagline || '',
      bannerImageUrl: (lc.logoBannerImage as any)?.url || '',
      mobileLogoUrl: (lc.mobileLogo as any)?.url || '',
      mobileHeight: lc.mobileLogoHeight || 52,
      mobileShowSiteName: lc.mobileShowSiteName === true,
      hoverEffect: lc.logoHoverEffect || 'scale-tilt',
    };
    const sc = headerData.searchCustomization || {};
    searchConfig = { position: sc.position || 'hotline', style: sc.style || 'inline', width: sc.width || 250 };
    fb = headerData.socialLinks?.facebook;
    tw = headerData.socialLinks?.twitter;
    yt = headerData.socialLinks?.youtube;
    ig = headerData.socialLinks?.instagram;
    zalo = headerData.socialLinks?.zalo;
    miniapp = headerData.socialLinks?.miniapp;
    const rawItems = Array.isArray(headerData.hotline?.items) ? headerData.hotline.items : [];
    hotlines = rawItems
      .filter((item: any) => typeof item?.phone === 'string' && item.phone.trim().length > 0)
      .map((item: any) => ({
        id: item.id,
        label: typeof item.label === 'string' ? item.label.trim() : '',
        phone: item.phone.trim(),
      }));
    const legacyPhone = typeof headerData.hotline?.phone === 'string' ? headerData.hotline.phone.trim() : '';
    if (hotlines.length === 0 && legacyPhone) {
      hotlines = [{ label: '', phone: legacyPhone }];
    }
    phone = hotlines[0]?.phone || '';
    actionLink = (headerData.hotline?.actionLink || '').trim();
    hotlinePosition = headerData.hotline?.position || 'below-nav';
    logoUrl = (headerData.logo as any)?.url || '/logo.png';
    siteName = headerData.siteName || 'CDC Đà Nẵng';
  } catch (e) {
    console.error('Header: error fetching global header data:', e);
  }

  return (
    <HeaderClient
      menuItems={menuItems}
      menuPosition={menuPosition}
      navStyle={navStyle}
      logoUrl={logoUrl}
      logoConfig={logoConfig}
      searchConfig={searchConfig}
      hotlinePosition={hotlinePosition}
      siteName={siteName}
      phone={phone}
      hotlines={hotlines}
      actionLink={actionLink}
      socials={{ fb, tw, yt, ig, zalo, miniapp }}
    />
  );
};
