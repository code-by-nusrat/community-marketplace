/**
 * Contact details used by the About and Contact pages.
 * These are placeholders. Replace them with Bechedaw.com's real details.
 */
export type SiteConfig = {
  name: string;
  supportEmail: string;
  phone: string;
  phoneHref: string;
  addressLines: string[];
  timezone: string;
  hours: {
    /** 0 = Sunday ... 6 = Saturday */
    openDays: number[];
    open: string;
    close: string;
  };
  social: { x: string; facebook: string };
};

export const siteConfig: SiteConfig = {
  name: "Bechedaw.com",
  supportEmail: "support@bechedaw.com",
  phone: "+880 1700-000000",
  phoneHref: "+8801700000000",
  addressLines: ["Dhaka, Bangladesh"],
  timezone: "Asia/Dhaka",
  hours: { openDays: [0, 1, 2, 3, 4], open: "10:00", close: "18:00" },
  social: {
    x: "https://x.com/bechedaw",
    facebook: "https://facebook.com/bechedaw",
  },
};