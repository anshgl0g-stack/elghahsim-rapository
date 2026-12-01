# ML Learn — منصة تعلّم تعلّم الآلة

تطبيق ويب متكامل لتعلّم **Machine Learning** بالعربية، مع دروس تفاعلية، كويزات،
وحفظ تلقائي لتقدّمك (لا يُمسح عند الخروج)، ودخول بحساب Google.

## المزايا

- **14 درساً** موزّعة على 5 مسارات (أساسيات، مُوجَّه، غير مُوجَّه، شبكات عصبية، تقييم).
- **42 سؤال كويز** مع تصحيح فوري وشرح للإجابات.
- **حفظ التقدّم تلقائياً** في قاعدة SQLite — يستمر بعد إغلاق المتصفح.
- **دخول بجوجل** (Google OAuth) + دخول تجريبي محلي للاختبار.
- **محفوظات (Bookmarks)**، إحصائيات، وسجل محاولات.
- واجهة RTL داكنة ومتجاوبة (تعمل على الموبايل والكمبيوتر).
- فتح سريع: نسخة الإنتاج تُقدَّم من نفس الخادم.

## التشغيل

المتطلبات: **Node.js 22+** (مبني على `node:sqlite` المدمج، لا يحتاج Visual Studio).

```bash
# 1) تثبيت الاعتماديات
npm install

# 2) (اختياري) إعداد Google OAuth — انظر أدناه
copy .env.example .env

# 3) وضع التطوير (خادم + واجهة معاً)
npm run dev
#    الخادم: http://localhost:3000
#    الواجهة: http://localhost:5173

# أو وضع الإنتاج (بناء + خادم واحد)
npm run build
npm start
#    افتح http://localhost:3000
```

بدون مفاتيح Google، استخدم **الدخول التجريبي** في شاشة الدخول (اسم + بريد).
الدخول التجريبي متاح فقط عندما لا تُضبط مفاتيح Google.

## إعداد الدخول بجوجل (Google OAuth)

1. افتح [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. أنشئ **OAuth client ID** من النوع *Web application*.
3. أضف **Authorized redirect URI**:
   `http://localhost:3000/auth/google/callback`
4. انسخ الـ Client ID والـ Secret إلى `.env`:

```env
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxx
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
SESSION_SECRET=نص-عشوائي-طويل
```

5. أعد تشغيل الخادم. سيظهر زر "الدخول بحساب Google".

> في الإنتاج: اضبط `COOKIE_SECURE=true` و `NODE_ENV=production` واستخدم HTTPS.

## البنية

```
ml-learn-app/
├─ server/
│  ├─ index.js         # Express + Google OAuth + API
│  ├─ db.js            # SQLite (node:sqlite) للمستخدمين والتقدّم
│  ├─ sessionStore.js  # مخزن جلسات SQLite مخصص
│  ├─ curriculum.js    # الدروس والكويزات (المحتوى)
│  └─ data/            # قواعد البيانات (تُنشأ تلقائياً)
├─ src/                # واجهة React
│  ├─ App.jsx
│  ├─ api.js
│  ├─ components/      # Login, Layout
│  ├─ pages/           # Dashboard, LessonList, LessonView, QuizView, ProgressPage
│  └─ styles.css
├─ dist/               # بناء الإنتاج (بعد npm run build)
└─ vite.config.js
```

## واجهات API

| الطريقة | المسار | الوصف |
|---|---|---|
| GET | `/api/categories` | المسارات |
| GET | `/api/lessons` | قائمة الدروس |
| GET | `/api/lessons/:id` | تفاصيل درس |
| GET | `/api/lessons/:id/quiz` | أسئلة الكويز (بدون إجابات) |
| POST | `/api/quiz/:id/submit` | تسليم الكويز (`{answers:{qid:idx}}`) |
| GET | `/api/progress` | تقدّم المستخدم |
| POST | `/api/progress/:id` | تحديث تقدّم درس |
| GET/POST | `/api/bookmarks[/:id]` | المحفوظات |
| GET | `/api/me` | المستخدم + الإحصائيات |
| POST | `/auth/demo` | دخول تجريبي |
| GET | `/auth/google` | بدء دخول جوجل |

## إضافة محتوى جديد

عدّل `server/curriculum.js`: أضف درساً إلى `lessons` وأسئلة إلى `quizzes` بنفس
مفتاح `id`. يُعاد تحميل المحتوى تلقائياً عند إعادة تشغيل الخادم.