// EDIT YOUR PERSONAL INFORMATION HERE.
const profile = {
    name: 'FAIJIN HAK',
    role: 'IT Graduate | Tech Enthusiast',
    location: 'Philippines',
    bio: 'IT graduate from MSU-Maguindanao with knowledge in basic programming, computer troubleshooting, and Microsoft Office.',
    photo: 'assets/profile.jpg',
    gallery: [
        'assets/photo1.JPG',
        'assets/photo2.JPG',
        'assets/photo3.JPG',
        'assets/photo4.JPG'
    ],
    phone: '09559064692',
    email: '',
    gcashName: 'FAIJIN HAK',
    gcash: [
        { label: 'GCash number', number: '09559064692' }
    ],
    gcashQR: 'assets/gcash.jpeg',
    // MariBank: enter your actual account number and save your QR in assets.
    mariBankName: 'FAIJIN HAK',
    mariBankNumber: '09559064692',
    mariBankQR: 'assets/maribank.jpg',
    socials: [
        { name: 'Facebook', icon: 'f', color: '#1877f2', url: 'https://www.facebook.com/FaijinDaudHak?mibextid=ZbWKwL' },
        { name: 'TikTok', icon: '♪', color: '#111111', url: 'https://www.tiktok.com/@z3nus_gamer?_r=1&_t=ZS-9CDDZmq8Z9C' },
        { name: 'Instagram', icon: '◎', color: '#c13584', url: 'https://www.instagram.com/faijinhak?gwpx=MW16YWs4YW9iaWlicA==' },
        { name: 'Viber', icon: '☎', color: '#7360f2', url: 'https://vb.me/letsChatOnViber' }
    ]
};

const $ = id => document.getElementById(id);
for (const key of ['name', 'role', 'location', 'bio']) {
    $(key).textContent = profile[key];
}
$('photo').src = profile.photo;
$('wallet-name').textContent = profile.gcashName;
$('qr').src = profile.gcashQR;
document.title = profile.name + ' | Digital Card';

let timer;
function notify(message) {
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => $('toast').classList.remove('show'), 2600);
}

async function copy(value) {
    try {
        await navigator.clipboard.writeText(value);
        notify('Copied to clipboard!');
    } catch {
        window.prompt('Copy this information:', value);
    }
}

function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
}

function contact(parent, label, value, icon) {
    if (!value) return;
    const row = node('div', 'contact');
    const main = node('div', 'contact-main');
    const details = node('div');
    details.append(node('small', '', label), node('strong', '', value));
    main.append(node('span', 'symbol', icon), details);
    const button = node('button', 'copy', 'Copy');
    button.addEventListener('click', () => copy(value));
    row.append(main, button);
    parent.append(row);
}

contact($('contacts'), 'Mobile number', profile.phone, '☎');
contact($('contacts'), 'Email address', profile.email, '@');
profile.gcash.forEach(wallet => contact($('wallets'), wallet.label, wallet.number, '₱'));

$('mari-name').textContent = profile.mariBankName;
if (profile.mariBankNumber.trim()) {
    contact($('mari-account'), 'Account number', profile.mariBankNumber, '₱');
} else {
    $('mari-account').append(node('p', 'mari-placeholder', 'Account number has not been added yet.'));
}
const mariQR = $('mari-qr');
mariQR.addEventListener('load', () => {
    mariQR.hidden = false;
    $('mari-zoom').hidden = false;
    $('mari-placeholder').hidden = true;
});
mariQR.addEventListener('error', () => {
    mariQR.hidden = true;
    $('mari-zoom').hidden = true;
    $('mari-placeholder').hidden = false;
});
if (profile.mariBankQR) mariQR.src = profile.mariBankQR;

profile.socials.forEach(social => {
    const link = node('a', 'social');
    link.href = social.url || '#';
    link.style.setProperty('--brand', social.color);
    link.append(node('span', 'symbol', social.icon), node('span', '', social.name), node('span', 'arrow', '↗'));
    if (social.url) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    } else {
        link.classList.add('pending');
        link.addEventListener('click', event => {
            event.preventDefault();
            notify(social.name + ' link has not been added yet.');
        });
    }
    $('socials').append(link);
});

$('call').href = 'tel:' + profile.phone;
$('sms').href = 'sms:' + profile.phone;
$('share').addEventListener('click', async () => {
    if (location.protocol === 'file:') return notify('Publish your website before sharing its link.');
    if (navigator.share) {
        try {
            await navigator.share({ title: document.title, url: location.href });
        } catch (error) {
            if (error.name !== 'AbortError') copy(location.href);
        }
    } else {
        copy(location.href);
    }
});

function vesc(value) {
    return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

$('save').addEventListener('click', () => {
    const lines = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + vesc(profile.name), 'N:HAK;FAIJIN;;;'];
    if (profile.phone) lines.push('TEL;TYPE=CELL:' + vesc(profile.phone));
    if (profile.email) lines.push('EMAIL:' + vesc(profile.email));
    lines.push('END:VCARD');
    const url = URL.createObjectURL(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/vcard' }));
    const a = node('a');
    a.href = url;
    a.download = 'Faijin-Hak.vcf';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$('zoom').addEventListener('click', () => {
    openQR($('qr'), 'Confirm the recipient and account before sending. The displayed mobile number differs from the QR image.');
});
function openQR(source, message) {
    $('large-qr').src = source.src;
    $('large-qr').alt = source.alt;
    $('dialog-note').textContent = message;
    $('qr-dialog').showModal();
}
$('mari-zoom').addEventListener('click', () => {
    openQR(mariQR, 'Verify the MariBank recipient and account before sending.');
});
$('close').addEventListener('click', () => $('qr-dialog').close());
$('qr-dialog').addEventListener('click', event => {
    if (event.target === $('qr-dialog')) $('qr-dialog').close();
});

// Four-photo slideshow. Replace photo1.JPG to photo4.JPG in assets.
let slide = 0;
let slideshowTimer;
let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const galleryPhoto = $('gallery-photo');
const dots = profile.gallery.map((_, index) => {
    const button = node('button', 'gallery-dot');
    button.type = 'button';
    button.setAttribute('aria-label', 'Show photo ' + (index + 1));
    button.addEventListener('click', () => { showSlide(index); restartSlides(); });
    $('gallery-dots').append(button);
    return button;
});
function showSlide(index) {
    slide = (index + profile.gallery.length) % profile.gallery.length;
    galleryPhoto.src = profile.gallery[slide];
    galleryPhoto.alt = `Photo ${slide + 1} of ${profile.gallery.length}`;
    $('gallery-count').textContent = `${String(slide + 1).padStart(2, '0')} / ${String(profile.gallery.length).padStart(2, '0')}`;
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === slide);
        dot.setAttribute('aria-pressed', String(i === slide));
    });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && galleryPhoto.animate) {
        galleryPhoto.animate([{opacity: .35}, {opacity: 1}], {duration: 450});
    }
}
function restartSlides() {
    clearInterval(slideshowTimer);
    $('gallery-pause').textContent = playing ? 'Pause' : 'Play';
    $('gallery-pause').setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    if (playing && !document.hidden) slideshowTimer = setInterval(() => showSlide(slide + 1), 4000);
}
$('gallery-prev').addEventListener('click', () => { showSlide(slide - 1); restartSlides(); });
$('gallery-next').addEventListener('click', () => { showSlide(slide + 1); restartSlides(); });
$('gallery-pause').addEventListener('click', () => { playing = !playing; restartSlides(); });
document.addEventListener('visibilitychange', restartSlides);
let touchStart = 0;
$('gallery-stage').addEventListener('touchstart', event => { touchStart = event.changedTouches[0].clientX; }, {passive: true});
$('gallery-stage').addEventListener('touchend', event => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 45) { showSlide(slide + (distance < 0 ? 1 : -1)); restartSlides(); }
}, {passive: true});
showSlide(0);
restartSlides();

// Install only when hosted on HTTPS or localhost.
if (location.protocol !== 'file:') {
    const statusLine = $('offline-status');
    function showStatus(message) {
        statusLine.textContent = message;
    }
    if ('serviceWorker' in navigator && window.isSecureContext) {
        const worker = navigator.serviceWorker;
        const ready = () => showStatus(navigator.onLine ? 'Ready offline' : 'Offline • Saved copy');
        const sync = () => {
            if (worker.controller) {
                ready();
                if (navigator.onLine) worker.controller.postMessage('refresh');
            }
        };
        showStatus('Saving for offline use…');
        worker.addEventListener('controllerchange', ready);
        worker.addEventListener('message', ({data}) => {
            if (data === 'updated') showStatus('Update saved • Reload to view');
            if (data === 'incomplete' && navigator.onLine)
                showStatus('Update incomplete • Using last saved copy');
        });
        window.addEventListener('online', sync);
        window.addEventListener('offline', () => { if (worker.controller) ready(); });
        sync();
        worker.register('./sw.js', {updateViaCache: 'none'}).then(reg => {
            const check = () => {
                if (!worker.controller && !reg.active && !reg.installing)
                    showStatus('Offline setup failed • Check connection and assets, then reload');
            };
            reg.installing?.addEventListener('statechange', check);
            check();
        }).catch(() => {
            if (!worker.controller) showStatus('Offline setup failed • Check sw.js and reload');
        });
    } else showStatus('Offline saving unavailable in this browser');
}
