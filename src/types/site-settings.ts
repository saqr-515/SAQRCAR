export interface SiteBranch {
  nameAr: string;
  nameEn: string;
}

export interface SiteSettings {
  branches: SiteBranch[];
  phoneNumbers: string[];
  heroStatAr: string;
  heroStatEn: string;
}

// Label defaults only. These are shown until the Dashboard settings load (or
// if the settings request fails); they never stand in for car inventory.
export const defaultSiteSettings: SiteSettings = {
  branches: [
    { nameAr: 'رام الله · الفرع الرئيسي', nameEn: 'Ramallah · Main Branch' },
    { nameAr: 'غزة · فرع الجلاء', nameEn: 'Gaza · Al-Jalaa Branch' },
    { nameAr: 'نابلس · فرع رفيديا', nameEn: 'Nablus · Rafidia Branch' },
  ],
  phoneNumbers: ['+972 595 059 323'],
  heroStatAr: '+150 سيارة جاهزة للتسليم الفوري',
  heroStatEn: '+150 Cars Ready for Immediate Delivery',
};

export function cloneSiteSettings(settings: SiteSettings): SiteSettings {
  return {
    branches: settings.branches.map((branch) => ({ ...branch })),
    phoneNumbers: [...settings.phoneNumbers],
    heroStatAr: settings.heroStatAr,
    heroStatEn: settings.heroStatEn,
  };
}
