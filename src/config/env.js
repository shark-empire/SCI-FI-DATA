// Central runtime configuration.
// Every value can be overridden with a VITE_* environment variable (see .env.example).
// The fallbacks are the public values found in the original three projects.
// Only public/publishable keys belong here: this file is compiled into the browser bundle.

const raw = import.meta.env ?? {};

const val = (key, fallback = '') => {
  const v = raw[key];
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
};

/** True when a URL is empty or still one of the "YOUR_..." placeholders from the source projects. */
export const isPlaceholder = (v) => !v || /YOUR_|your-backend-url|example\.com/i.test(v);

const DATA_PAYSTACK_KEY = val('VITE_PAYSTACK_PUBLIC_KEY', 'pk_live_68410a36c97591a8e61aa8fc998b9e39cf51b92f');

export const config = {
  paystack: {
    // Data bundles and wallet top-ups (live key in the original Sci-Fi Data projects).
    dataKey: DATA_PAYSTACK_KEY,
    // Results checkers (test key in the original Babor project).
    resultsKey: val('VITE_RESULTS_PAYSTACK_KEY', 'pk_live_68410a36c97591a8e61aa8fc998b9e39cf51b92f'),
  },

  // Bundle catalogue and payment confirmations (the static Sci-Fi Data site's project).
  dataBackend: {
    url: val('VITE_DATA_SUPABASE_URL', 'https://zhinkuoqxsmotnbsjdue.supabase.co'),
    anon: val(
      'VITE_DATA_SUPABASE_ANON_KEY',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoaW5rdW9xeHNtb3RuYnNqZHVlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzOTc1MzIsImV4cCI6MjA4Nzk3MzUzMn0.Kw5BDJDH9WOAiE3a-P6ylQiseErYG-mHCFi5fgamnUY',
    ),
  },

  // Accounts, wallet and account orders (the Babor-Api React project).
  accountsBackend: {
    url: val('VITE_ACCOUNTS_SUPABASE_URL', 'https://zhinkuoqxsmotnbsjdue.supabase.co'),
    anon: val(
      'VITE_ACCOUNTS_SUPABASE_ANON_KEY',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoaW5rdW9xeHNtb3RuYnNqZHVlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzOTc1MzIsImV4cCI6MjA4Nzk3MzUzMn0.Kw5BDJDH9WOAiE3a-P6ylQiseErYG-mHCFi5fgamnUY',
    ),
  },

  wallet: {
    // Paystack's processing fee, added to what the customer pays when they put money into their wallet.
    // The wallet is credited with the amount they asked for; the fee is on top. Percent, 0 to 10.
    feePercent: Math.min(10, Math.max(0, Number.parseFloat(val('VITE_WALLET_FEE_PERCENT', '3')) || 0)),
  },

  // Reseller stores and the marketplace (the Store project). It has its own Supabase project, and the original code
  // kept its anon key in a .env that was not part of the upload, so there is no default key: the marketplace, the
  // store builder and the seller area stay switched off (and out of the menus) until VITE_STORES_SUPABASE_ANON_KEY is set.
  stores: {
    url: val('VITE_STORES_SUPABASE_URL', 'https://naneqdnezdtpksfwgyap.supabase.co'),
    anon: val('VITE_STORES_SUPABASE_ANON_KEY', 'sb_publishable_UKmkk4O6GhbT_YXsz97Qng_fFqrAdRL'),
    // Customers pay the store through the same Paystack account as data bundles unless you give stores their own key.
    paystackKey: val('VITE_STORES_PAYSTACK_PUBLIC_KEY', DATA_PAYSTACK_KEY),
    // Where store owners' share links point (for example https://shop.yourdomain.com). Empty: wherever this site is hosted.
    linkBase: /^https?:\/\//i.test(val('VITE_STORE_LINK_BASE')) ? val('VITE_STORE_LINK_BASE').replace(/[#?].*$/, '').replace(/\/+$/, '') : '',
    // Paystack needs an email for every payment. Customers see it in the payment window, so on a store domain
    // set this to that domain (the part after the @).
    payerDomain: val('VITE_STORES_PAYER_EMAIL_DOMAIN', 'scifidata.store'),
    enabled: false,
  },

  hooks: {
    ownerLookup: val(
      'VITE_OWNER_LOOKUP_URL',
      'https://cloud.activepieces.com/api/v1/webhooks/WLNh7E1Mchy9QiH55WuFA/sync',
    ),
    orderLookup: val(
      'VITE_ORDER_LOOKUP_URL', 
      'https://cloud.activepieces.com/api/v1/webhooks/XY1FTPVrRG1pm1W6907XR/sync',
    ),
    // Still a placeholder in the source project: wallet payment stays hidden until this is set.
    walletPurchase: val(
      'VITE_WALLET_PURCHASE_URL',
      'https://cloud.activepieces.com/api/v1/webhooks/N5VrgV6vek3UKqYiFHMBq/sync',
    ),
    walletDeliveryCheck: val('VITE_WALLET_DELIVERY_CHECK_URL', 'https://cloud.activepieces.com/api/v1/webhooks/akxF289zmuWGbP9e5sqEF'),
    // Still a placeholder in the source project: PIN delivery needs this backend.
    resultsVerify: val('VITE_RESULTS_VERIFY_URL', 'https://cloud.activepieces.com/api/v1/webhooks/W1K1oiTMwbfixKHN7dcfh/sync'),
    // Deliberately empty: the original admin webhook was publicly embedded in api.html.
    dataTransfer: val('VITE_DATA_TRANSFER_URL', ''),
  },

  contact: {
    whatsapp: val('VITE_WHATSAPP_NUMBER', '233540753328'),
    supportEmail: val('VITE_SUPPORT_EMAIL', 'support@scifidata.store'),
    privacyEmail: 'privacy@scifidata.store',
  },
};

config.stores.enabled = Boolean(config.stores.url && config.stores.anon);

/**
 * "stores" builds a storefront-only site: the pages of the main site are not compiled into it at all
 * (see vite.config.js). Use it on a separate domain that you give to customers of store owners.
 */
export const storesOnly = val('VITE_SITE_MODE') === 'stores';
