// consent-init.js: harus dimuat SEBELUM Google Tag Manager di setiap halaman.
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
(function () {
    var state = 'denied';
    try {
        if (localStorage.getItem('fahlevithing_cookie_consent') === 'true') state = 'granted';
    } catch (e) { /* penyimpanan diblokir: tetap ditolak */ }
    gtag('consent', 'default', {
        ad_storage: state,
        analytics_storage: state,
        ad_user_data: state,
        ad_personalization: state
    });
})();
