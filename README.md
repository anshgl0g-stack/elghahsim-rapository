# ML Learn - تعلم الآلة بالعربي

منصة تعليمية تفاعلية لتعلم Machine Learning بالعربي، مع 200+ درس، اختبارات عملية، محاكاة، ونظام gamification متقدم.

🌐 **الموقع الحي:** https://ml-learn-2026-elghashim.vercel.app

## ✨ المميزات

- 📚 **200+ درس** في Machine Learning بالعربي والإنجليزي
- 🎯 **اختبارات تفاعلية** بأسلوب Duolingo مع شرح فوري للإجابات، أصوات، تصحيح فوري، ومراجعة الأخطاء
- 🎮 **Gamification متقدم:** قلوب، streaks، إنجازات، نظام مستويات (XP)، تحدي يومي، تقويم دراسة
- 🤖 **AI Assistant** مدعوم بـ Gemini للمشتركين Premium
- 🧪 **محاكاة عملية:** TerminalLab + Simulator + Chess + Memory + Tic-Tac-Toe
- 📱 **PWA كامل:** يعمل offline، installable، push notifications ready
- 📥 **Offline Mode:** تحميل الدروس للمشتركين Premium مع IndexedDB sync
- 🔒 **أمان عالي:** scrypt hashing، rate limiting، CSP hardening، CSRF protection، SameSite=Strict
- 🌙 **Obsidian Glassmorphism Theme:** Dark mode مع عمق، زجاج، توهج، micro-interactions
- 🏆 **شهادات إتمام** للمشتركين Premium
- ⌨️ **Keyboard Shortcuts & Command Palette (Ctrl+K):** تنقل سريع، اختصارات لوحة مفاتيح
- 🔔 **Toast Notifications:** إشعارات أنيقة مع animations
- 📱 **Skeleton Loaders:** تجربة مستخدم سلسة أثناء التحميل
- 🔍 **SEO + Analytics:** Google Analytics، Structured Data (JSON-LD)، Sitemap، Open Graph، Twitter Cards

## 🚀 التقنيات

- **Frontend:** React 18, Vite, Hash-based Routing
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (Neon serverless)
- **Deployment:** Vercel
- **Security:** scrypt, HttpOnly + Secure + SameSite=Strict cookies, CSP, rate limiting, CSRF protection
- **Offline:** IndexedDB (lessons + attempts), Service Worker
- **AI:** Google Gemini 1.5 Flash (server-side only)

## 📦 التثبيت المحلي

```bash
git clone <repo-url>
cd ml-learn
npm install
cp .env.example .env
# عدّل .env بالقيم المناسبة
npm run dev
```

## 💰 الاشتراكات

| الباقة | السعر | المميزات |
|--------|-------|----------|
| Free | 0 | دروس online + كويزات + 10 قلوب |
| Monthly | 99 جنيه/شهر | Offline + قلوب ∞ + شهادات + AI Assistant + تحدي يومي |
| Yearly | 699 جنيه/سنة | كل مميزات Monthly + خصم 42% + أولوية دعم |

## 🛡️ الأمان

- كلمات المرور مشفرة بـ scrypt (cost factor 16)
- جلسات محمية بـ HttpOnly + Secure + SameSite=Strict cookies
- Rate limiting على كل endpoints الحساسة (login، register، quiz، exam، upgrade، AI)
- CSP headers لمنع XSS
- Parameterized queries لمنع SQL injection
- CSRF protection عبر Origin/Referer verification
- No secrets في الكود أو الـ repo
- API keys فقط في متغيرات البيئة (server-side فقط)

## 📄 الترخيص

جميع الحقوق محفوظة © 2026 Mohamed Mahmod Bakr (elghashim).
ممنوع نسخ أو إعادة نشر الكود أو المحتوى بدون إذن كتابي.
للاستفسارات والترخيص: anshgl0g+license@gmail.com
سياسة DMCA: سيتم ملاحقة أي انتهاك عبر DMCA takedown والقوانين المعمول بها.

## 👨‍💻 المطور

**Mohamed Mahmod Bakr (elghashim)**
- GitHub: github.com/anshgl0g-stack
- Email: anshgl0g+license@gmail.com
- LinkedIn: linkedin.com/in/elghashim-elmaftol

---

# ML Learn - Machine Learning in Arabic

Interactive educational platform for learning Machine Learning in Arabic, with 200+ lessons, practical quizzes, simulations, and advanced gamification.

🌐 **Live Site:** https://ml-learn-2026-elghashim.vercel.app

## ✨ Features

- 📚 **200+ lessons** in Arabic and English
- 🎯 **Duolingo-style quizzes** with instant explanations, sounds, instant feedback, wrong-answer review
- 🎮 **Advanced Gamification:** hearts, streaks, achievements, level system (XP), daily challenge, study calendar
- 🤖 **AI Assistant** powered by Gemini for Premium users
- 🧪 **Hands-on labs:** TerminalLab + Simulator + Chess + Memory + Tic-Tac-Toe
- 📱 **Full PWA:** works offline, installable, push notifications ready
- 📥 **Offline Mode:** download lessons for Premium users with IndexedDB sync
- 🔒 **Security hardened:** scrypt, rate limiting, CSP, CSRF, SameSite=Strict
- 🌙 **Obsidian Glassmorphism Theme:** Dark mode with depth, glassmorphism, glow, micro-interactions
- 🏆 **Completion certificates** for Premium users
- ⌨️ **Keyboard Shortcuts & Command Palette (Ctrl+K):** quick navigation, keyboard shortcuts
- 🔔 **Toast Notifications:** elegant notifications with animations
- 📱 **Skeleton Loaders:** smooth UX during loading
- 🔍 **SEO + Analytics:** Google Analytics, Structured Data (JSON-LD), Sitemap, Open Graph, Twitter Cards

## 🚀 Tech Stack

- **Frontend:** React 18, Vite, Hash-based Routing
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (Neon serverless)
- **Deployment:** Vercel
- **Security:** scrypt, HttpOnly + Secure + SameSite=Strict cookies, CSP, rate limiting, CSRF
- **Offline:** IndexedDB (lessons + attempts), Service Worker
- **AI:** Google Gemini 1.5 Flash (server-side only)

## 📦 Local Setup

```bash
git clone <repo-url>
cd ml-learn
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

## 💰 Pricing

| Plan | Price | Features |
|------|-------|----------|
| Free | 0 | Online lessons + quizzes + 10 hearts |
| Monthly | 99 EGP/month | Offline + unlimited hearts + certificates + AI Assistant + Daily challenge |
| Yearly | 699 EGP/year | All Monthly features + 42% discount + Priority support |

## 🛡️ Security

- Passwords hashed with scrypt (cost factor 16)
- Sessions protected with HttpOnly + Secure + SameSite=Strict cookies
- Rate limiting on all sensitive endpoints (login, register, quiz, exam, upgrade, AI)
- CSP headers to prevent XSS
- Parameterized queries to prevent SQL injection
- CSRF protection via Origin/Referer verification
- No secrets in code or repo
- API keys only in environment variables (server-side only)

## 📄 License

All rights reserved © 2026 Mohamed Mahmod Bakr (elghashim).
No copying or redistribution without written permission.
Contact: anshgl0g+license@gmail.com
DMCA policy: Unauthorized use will be pursued via DMCA takedown and applicable law.

## 👨‍💻 Developer

**Mohamed Mahmod Bakr (elghashim)**
- GitHub: github.com/anshgl0g-stack
- Email: anshgl0g+license@gmail.com
- LinkedIn: linkedin.com/in/elghashim-elmaftol

---

## 🆕 What's New (December 2026)
- 🎨 Obsidian Glassmorphism theme with depth and glow
- 🎯 Duolingo-style quiz with instant feedback and sounds
- 🤖 AI Assistant powered by Gemini (Premium)
- 📥 Offline library with IndexedDB
- 📊 Google Analytics + structured data
- 🎮 Daily challenges, streak calendar, level system
- ⌨️ Command palette (Ctrl+K) and keyboard shortcuts
- 🍞 Skeleton loaders and toast notifications
- 📄 Custom 404 with ML jokes, About, Contact pages

## 📄 License
Proprietary. All rights reserved © 2026 Mohamed Mahmod Bakr (elghashim).
Contact: anshgl0g+license@gmail.com

---

# ML Learn - Machine Learning in Arabic

Interactive educational platform for learning Machine Learning in Arabic, with 200+ lessons, practical quizzes, simulations, and advanced gamification.

🌐 **Live Site:** https://ml-learn-2026-elghashim.vercel.app

## ✨ Features

- 📚 **200+ lessons** in Arabic and English
- 🎯 **Duolingo-style quizzes** with instant explanations, sounds, instant feedback, wrong-answer review
- 🎮 **Advanced Gamification:** hearts, streaks, achievements, level system (XP), daily challenge, study calendar
- 🤖 **AI Assistant** powered by Gemini for Premium users
- 🧪 **Hands-on labs:** TerminalLab + Simulator + Chess + Memory + Tic-Tac-Toe
- 📱 **Full PWA:** works offline, installable, push notifications ready
- 📥 **Offline Mode:** download lessons for Premium users with IndexedDB sync
- 🔒 **Security hardened:** scrypt, rate limiting, CSP, CSRF, SameSite=Strict
- 🌙 **Obsidian Glassmorphism Theme:** Dark mode with depth, glassmorphism, glow, micro-interactions
- 🏆 **Completion certificates** for Premium users
- ⌨️ **Keyboard Shortcuts & Command Palette (Ctrl+K):** quick navigation, keyboard shortcuts
- 🔔 **Toast Notifications:** elegant notifications with animations
- 📱 **Skeleton Loaders:** smooth UX during loading
- 🔍 **SEO + Analytics:** Google Analytics, Structured Data (JSON-LD), Sitemap, Open Graph, Twitter Cards

## 🚀 Tech Stack

- **Frontend:** React 18, Vite, Hash-based Routing
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (Neon serverless)
- **Deployment:** Vercel
- **Security:** scrypt, HttpOnly + Secure + SameSite=Strict cookies, CSP, rate limiting, CSRF
- **Offline:** IndexedDB (lessons + attempts), Service Worker
- **AI:** Google Gemini 1.5 Flash (server-side only)

## 📦 Local Setup

```bash
git clone <repo-url>
cd ml-learn
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

## 💰 Pricing

| Plan | Price | Features |
|------|-------|----------|
| Free | 0 | Online lessons + quizzes + 10 hearts |
| Monthly | 99 EGP/month | Offline + unlimited hearts + certificates + AI Assistant + Daily challenge |
| Yearly | 699 EGP/year | All Monthly features + 42% discount + Priority support |

## 🛡️ Security

- Passwords hashed with scrypt (cost factor 16)
- Sessions protected with HttpOnly + Secure + SameSite=Strict cookies
- Rate limiting on all sensitive endpoints (login, register, quiz, exam, upgrade, AI)
- CSP headers to prevent XSS
- Parameterized queries to prevent SQL injection
- CSRF protection via Origin/Referer verification
- No secrets in code or repo
- API keys only in environment variables (server-side only)

## 📄 License

All rights reserved © 2026 Mohamed Mahmod Bakr (elghashim).
No copying or redistribution without written permission.
Contact: anshgl0g+license@gmail.com
DMCA policy: Unauthorized use will be pursued via DMCA takedown and applicable law.

## 👨‍💻 Developer

**Mohamed Mahmod Bakr (elghashim)**
- GitHub: github.com/anshgl0g-stack
- Email: anshgl0g+license@gmail.com
- LinkedIn: linkedin.com/in/elghashim-elmaftol