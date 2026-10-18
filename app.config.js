// Extends app.json with the RevenueCat keys, picked per environment:
//  - Test Store key (test_…) → `.env.development.local` (git-ignored), which
//    only `expo start` / `expo run` load. The SDK deliberately crashes a
//    Release build (TestFlight included) configured with a Test Store key.
//  - Everything else — EAS builds and `eas update` alike — gets the App Store
//    key below. It's RevenueCat's *public* SDK key, safe to ship in the app.
const APP_STORE_KEY = 'appl_qCfbGYjNkSEsPGxOylzSBpVtUSh';

module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    revenueCat: {
      iosApiKey: process.env.REVENUECAT_IOS_API_KEY ?? APP_STORE_KEY,
      androidApiKey: process.env.REVENUECAT_ANDROID_API_KEY ?? '',
    },
  },
});
