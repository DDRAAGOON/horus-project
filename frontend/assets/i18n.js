/*
 * i18n for the static build — mirror of src/lib/i18n.ts.
 * Same keys, same Arabic/English strings, same fallback behaviour.
 */
(function (global) {
  var LANGS = ["en", "ar"];
  var LANG_KEY = "horus_lang";

  var en = {
    "nav.home": "Home",
    "nav.about": "About",
    "nav.services": "Services",
    "nav.portfolio": "Portfolio",
    "nav.blog": "Insights",
    "nav.contact": "Contact",
    "nav.startProject": "Start a project",
    "nav.menu": "Menu",
    "nav.skip": "Skip to content",
    "lang.switch": "العربية",
    "lang.label": "Switch language",

    "hero.eyebrow": "Software Development Company",
    "hero.title1": "Engineering software",
    "hero.title2": "with vision.",
    "hero.cta": "Start your project",
    "hero.secondary": "Explore our services",
    "hero.scroll": "Scroll",

    "home.introEyebrow": "Who we are",
    "home.introTitle": "A focused team building digital products with precision and care.",
    "home.introBody":
      "HORUS partners with organisations to design, build and support software that is secure, fast and genuinely useful. We combine strategy, design and engineering in one accountable team.",
    "home.introCta": "More about HORUS",
    "home.servicesEyebrow": "What we do",
    "home.servicesTitle": "End-to-end services for ambitious digital products",
    "home.servicesAll": "View all services",
    "home.projectsEyebrow": "Selected work",
    "home.projectsTitle": "Featured projects",
    "home.projectsAll": "View portfolio",
    "home.projectsEmpty": "Our featured projects will be showcased here soon.",
    "home.whyEyebrow": "Why HORUS",
    "home.whyTitle": "Built on clarity, craft and long-term thinking",
    "home.techEyebrow": "Technology",
    "home.techTitle": "Modern tools, chosen for the job",
    "home.testimonialsEyebrow": "Client words",
    "home.testimonialsTitle": "What our clients say",
    "home.insightsEyebrow": "Insights",
    "home.insightsTitle": "Latest from our blog",

    "why.1.title": "Clear communication",
    "why.1.body": "A dedicated point of contact, transparent progress updates and honest estimates from day one.",
    "why.2.title": "Engineering quality",
    "why.2.body": "Clean architecture, code reviews and automated testing so your product stays maintainable.",
    "why.3.title": "Security by design",
    "why.3.body": "Access control, data protection and secure defaults are part of every build, not an afterthought.",
    "why.4.title": "Bilingual by default",
    "why.4.body": "Arabic and English experiences with proper right-to-left layouts and localisation.",
    "why.5.title": "Performance focused",
    "why.5.body": "Fast-loading interfaces and efficient backends that scale with your users.",
    "why.6.title": "Long-term partnership",
    "why.6.body": "Support, maintenance and continuous improvement long after launch.",

    "cta.eyebrow": "Let’s build together",
    "cta.title": "Have a project in mind?",
    "cta.body": "Tell us about your idea and we will get back to you with clear next steps.",
    "cta.primary": "Send a project inquiry",
    "cta.secondary": "Contact us",

    "about.eyebrow": "About HORUS",
    "about.title": "Vision-led software, engineered to last.",
    "about.overviewTitle": "Company overview",
    "about.vision": "Our vision",
    "about.mission": "Our mission",
    "about.valuesEyebrow": "Values",
    "about.valuesTitle": "What guides our work",
    "about.v1.title": "Precision",
    "about.v1.body": "We sweat the details — in code, design and communication.",
    "about.v2.title": "Integrity",
    "about.v2.body": "Honest advice, realistic timelines and transparent pricing.",
    "about.v3.title": "Ownership",
    "about.v3.body": "We treat every product as if it were our own.",
    "about.v4.title": "Curiosity",
    "about.v4.body": "We keep learning so our clients benefit from modern, proven technology.",
    "about.methodEyebrow": "Methodology",
    "about.methodTitle": "How we work",
    "about.m1.title": "Discover",
    "about.m1.body": "Workshops to understand goals, users, constraints and success metrics.",
    "about.m2.title": "Design",
    "about.m2.body": "Information architecture, prototypes and a consistent visual system.",
    "about.m3.title": "Build",
    "about.m3.body": "Iterative development in short cycles with regular demos and reviews.",
    "about.m4.title": "Launch & grow",
    "about.m4.body": "Deployment, monitoring, support and continuous improvement.",
    "about.capEyebrow": "Capabilities",
    "about.capTitle": "What our team delivers",

    "services.eyebrow": "Services",
    "services.title": "Software services, end to end.",
    "services.subtitle": "From first idea to long-term support, HORUS covers every stage of building a digital product.",
    "services.empty": "Our services will be listed here soon.",
    "services.learnMore": "Learn more",
    "services.features": "What’s included",
    "services.inquire": "Inquire about this service",
    "services.other": "Other services",
    "services.notFound": "Service not found",

    "portfolio.eyebrow": "Portfolio",
    "portfolio.title": "Selected projects",
    "portfolio.subtitle": "A look at products and platforms crafted by HORUS.",
    "portfolio.search": "Search projects…",
    "portfolio.all": "All",
    "portfolio.empty": "No projects match your search yet.",
    "portfolio.emptyAll": "Projects will be published here soon.",
    "portfolio.featured": "Featured",
    "portfolio.client": "Client",
    "portfolio.category": "Category",
    "portfolio.completed": "Completed",
    "portfolio.technologies": "Technologies",
    "portfolio.features": "Key features",
    "portfolio.visit": "Visit project",
    "portfolio.gallery": "Gallery",
    "portfolio.back": "Back to portfolio",
    "portfolio.notFound": "Project not found",

    "cat.web": "Websites",
    "cat.webapp": "Web apps",
    "cat.mobile": "Mobile apps",
    "cat.software": "Custom software",
    "cat.ai": "AI & automation",
    "cat.design": "UI/UX design",
    "cat.ecommerce": "E-commerce",
    "cat.backend": "Backend",

    "blog.eyebrow": "Insights",
    "blog.title": "Ideas on software, design and AI.",
    "blog.subtitle": "Practical articles and technology notes from the HORUS team.",
    "blog.search": "Search articles…",
    "blog.all": "All topics",
    "blog.empty": "No articles found.",
    "blog.read": "Read article",
    "blog.minRead": "min read",
    "blog.back": "Back to insights",
    "blog.tags": "Tags",
    "blog.related": "Keep reading",
    "blog.notFound": "Article not found",
    "blog.clearTag": "Clear tag",

    "contact.eyebrow": "Contact",
    "contact.title": "Let’s talk about your next product.",
    "contact.subtitle": "Send us a message or a detailed project inquiry — we usually reply within two business days.",
    "contact.tabContact": "General message",
    "contact.tabProject": "Project inquiry",
    "contact.name": "Full name",
    "contact.email": "Email",
    "contact.phone": "Phone (optional)",
    "contact.phoneRequired": "Phone number",
    "contact.company": "Company (optional)",
    "contact.subject": "Subject",
    "contact.message": "Message",
    "contact.projectMessage": "Tell us about your project",
    "contact.service": "Service",
    "contact.servicePlaceholder": "Select a service",
    "contact.budget": "Estimated budget",
    "contact.timeline": "Timeline",
    "contact.select": "Select…",
    "contact.send": "Send message",
    "contact.sendProject": "Send project inquiry",
    "contact.sending": "Sending…",
    "contact.success": "Thank you! Your message has been received. We’ll be in touch soon.",
    "contact.failed": "Your message could not be sent. Please try again.",
    "contact.error": "Something went wrong. Please try again.",
    "contact.infoTitle": "Contact information",
    "contact.follow": "Follow us",
    "contact.address": "Address",
    "contact.another": "Send another message",
    "budget.1": "Under $5,000",
    "budget.2": "$5,000 – $15,000",
    "budget.3": "$15,000 – $50,000",
    "budget.4": "$50,000+",
    "budget.5": "Not sure yet",
    "timeline.1": "As soon as possible",
    "timeline.2": "1 – 3 months",
    "timeline.3": "3 – 6 months",
    "timeline.4": "Flexible",

    "v.nameMin": "Please enter your name (at least 2 characters).",
    "v.nameMax": "Name is too long.",
    "v.email": "Please enter a valid email address.",
    "v.phone": "Please enter a valid phone number.",
    "v.phoneRequired": "Please enter a valid phone number (at least 6 digits).",
    "v.subjectMin": "Please enter a subject.",
    "v.messageMin": "Message must be at least 10 characters.",
    "v.messageMax": "Message is too long (max 4000 characters).",
    "v.tooLong": "This field is too long.",

    "footer.rights": "All rights reserved.",
    "footer.explore": "Explore",
    "footer.services": "Services",
    "footer.contact": "Get in touch",
    "footer.admin": "Admin",

    "account.signIn": "Sign in",
    "account.signOut": "Sign out",
    "account.dashboard": "Dashboard",
    "account.menu": "Account menu",
    "account.signedInAs": "Signed in as",
    "account.signedOut": "You’re signed out.",
    "gate.title": "Sign in to continue",
    "gate.body": "Please sign in to send a message or request a project.",
    "welcome.title": "Welcome to HORUS",
    "welcome.body": "Sign in or create an account to keep your session. You can also browse without signing in.",
    "welcome.skip": "Continue browsing without signing in",
    "auth.title.signin": "Sign in",
    "auth.title.signup": "Create account",
    "auth.title.forgot": "Reset password",
    "auth.sub": "Sign in to your HORUS account.",
    "auth.subSignup": "Create an account to keep your HORUS session.",
    "auth.subForgot": "We’ll email you a secure reset link.",
    "auth.or": "or",
    "auth.name": "Full name",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.forgot": "Forgot password?",
    "auth.sendReset": "Send reset link",
    "auth.noAccount": "No account?",
    "auth.createOne": "Create one",
    "auth.hasAccount": "Already have an account?",
    "auth.back": "Back to sign in",
    "auth.backSite": "Back to website",
    "auth.invalidEmail": "Enter a valid email",
    "auth.shortPassword": "Password must be at least 8 characters",
    "auth.invalidName": "Enter a name with at least 2 characters.",
    "auth.emailExists": "An account with this email already exists. Sign in instead.",
    "auth.invalidCredentials": "The email or password is incorrect.",
    "auth.passwordWeak": "Choose a stronger password that meets the security requirements.",
    "auth.requestFailed": "We could not complete the request. Please try again.",
    "auth.working": "Please wait…",
    "auth.googleFailed": "Google sign-in failed. Please try again.",
    "auth.googleUnavailable": "Google sign-in is unavailable. Please try again later.",
    "auth.googleReload": "Reload this page and try Google sign-in again.",
    "auth.googleAccountMismatch": "This HORUS account is linked to a different Google account.",
    "auth.resetSent": "If an account exists for that email, a reset link is on its way.",
    "auth.confirm": "Check your inbox to confirm your email, then sign in.",
    "auth.signedIn": "Signed in",

    "common.loading": "Loading…",
    "common.error": "Something went wrong while loading this page.",
    "common.retry": "Try again",
    "common.home": "Go home",
    "common.notFound": "Page not found",
    "common.notFoundBody": "The page you’re looking for doesn’t exist or has been moved.",
  };

  var ar = {
    "nav.home": "الرئيسية",
    "nav.about": "من نحن",
    "nav.services": "خدماتنا",
    "nav.portfolio": "أعمالنا",
    "nav.blog": "المدونة",
    "nav.contact": "تواصل معنا",
    "nav.startProject": "ابدأ مشروعك",
    "nav.menu": "القائمة",
    "nav.skip": "انتقل إلى المحتوى",
    "lang.switch": "English",
    "lang.label": "تغيير اللغة",

    "hero.eyebrow": "شركة تطوير برمجيات",
    "hero.title1": "نهندس البرمجيات",
    "hero.title2": "برؤية.",
    "hero.cta": "ابدأ مشروعك",
    "hero.secondary": "استكشف خدماتنا",
    "hero.scroll": "مرّر",

    "home.introEyebrow": "من نحن",
    "home.introTitle": "فريق متخصص يبني منتجات رقمية بدقة وعناية.",
    "home.introBody":
      "تعمل حورس مع المؤسسات لتصميم وبناء ودعم برمجيات آمنة وسريعة ومفيدة فعلاً. نجمع بين الاستراتيجية والتصميم والهندسة في فريق واحد مسؤول.",
    "home.introCta": "المزيد عن حورس",
    "home.servicesEyebrow": "ماذا نقدم",
    "home.servicesTitle": "خدمات متكاملة للمنتجات الرقمية الطموحة",
    "home.servicesAll": "عرض جميع الخدمات",
    "home.projectsEyebrow": "أعمال مختارة",
    "home.projectsTitle": "مشاريع مميزة",
    "home.projectsAll": "عرض أعمالنا",
    "home.projectsEmpty": "سيتم عرض مشاريعنا المميزة هنا قريباً.",
    "home.whyEyebrow": "لماذا حورس",
    "home.whyTitle": "مبنيون على الوضوح والإتقان والتفكير طويل الأمد",
    "home.techEyebrow": "التقنيات",
    "home.techTitle": "أدوات حديثة نختارها بعناية لكل مشروع",
    "home.testimonialsEyebrow": "آراء العملاء",
    "home.testimonialsTitle": "ماذا يقول عملاؤنا",
    "home.insightsEyebrow": "المدونة",
    "home.insightsTitle": "أحدث المقالات",

    "why.1.title": "تواصل واضح",
    "why.1.body": "مسؤول تواصل مخصص وتحديثات شفافة عن التقدم وتقديرات صادقة منذ اليوم الأول.",
    "why.2.title": "جودة هندسية",
    "why.2.body": "بنية نظيفة ومراجعات للكود واختبارات مؤتمتة ليبقى منتجك سهل الصيانة.",
    "why.3.title": "أمان منذ التصميم",
    "why.3.body": "التحكم في الصلاحيات وحماية البيانات والإعدادات الآمنة جزء من كل مشروع.",
    "why.4.title": "ثنائي اللغة افتراضياً",
    "why.4.body": "تجارب بالعربية والإنجليزية مع تخطيط صحيح من اليمين لليسار.",
    "why.5.title": "تركيز على الأداء",
    "why.5.body": "واجهات سريعة التحميل وأنظمة خلفية فعالة تتوسع مع مستخدميك.",
    "why.6.title": "شراكة طويلة الأمد",
    "why.6.body": "دعم وصيانة وتحسين مستمر بعد الإطلاق بوقت طويل.",

    "cta.eyebrow": "لنبنِ معاً",
    "cta.title": "لديك فكرة مشروع؟",
    "cta.body": "أخبرنا عن فكرتك وسنعود إليك بخطوات واضحة للبدء.",
    "cta.primary": "أرسل طلب مشروع",
    "cta.secondary": "تواصل معنا",

    "about.eyebrow": "عن حورس",
    "about.title": "برمجيات تقودها الرؤية وتُبنى لتدوم.",
    "about.overviewTitle": "نبذة عن الشركة",
    "about.vision": "رؤيتنا",
    "about.mission": "رسالتنا",
    "about.valuesEyebrow": "القيم",
    "about.valuesTitle": "ما يوجّه عملنا",
    "about.v1.title": "الدقة",
    "about.v1.body": "نهتم بالتفاصيل في الكود والتصميم والتواصل.",
    "about.v2.title": "النزاهة",
    "about.v2.body": "نصيحة صادقة وجداول زمنية واقعية وتسعير شفاف.",
    "about.v3.title": "المسؤولية",
    "about.v3.body": "نتعامل مع كل منتج كأنه منتجنا.",
    "about.v4.title": "الشغف بالتعلم",
    "about.v4.body": "نتعلم باستمرار ليستفيد عملاؤنا من تقنيات حديثة ومجربة.",
    "about.methodEyebrow": "المنهجية",
    "about.methodTitle": "كيف نعمل",
    "about.m1.title": "الاكتشاف",
    "about.m1.body": "ورش عمل لفهم الأهداف والمستخدمين والقيود ومعايير النجاح.",
    "about.m2.title": "التصميم",
    "about.m2.body": "هيكلة المعلومات والنماذج الأولية ونظام بصري متسق.",
    "about.m3.title": "التطوير",
    "about.m3.body": "تطوير تكراري على دورات قصيرة مع عروض ومراجعات منتظمة.",
    "about.m4.title": "الإطلاق والنمو",
    "about.m4.body": "النشر والمراقبة والدعم والتحسين المستمر.",
    "about.capEyebrow": "القدرات",
    "about.capTitle": "ما يقدمه فريقنا",

    "services.eyebrow": "خدماتنا",
    "services.title": "خدمات برمجية متكاملة.",
    "services.subtitle": "من الفكرة الأولى إلى الدعم طويل الأمد، تغطي حورس كل مراحل بناء المنتج الرقمي.",
    "services.empty": "ستُعرض خدماتنا هنا قريباً.",
    "services.learnMore": "اعرف المزيد",
    "services.features": "ما تتضمنه الخدمة",
    "services.inquire": "استفسر عن هذه الخدمة",
    "services.other": "خدمات أخرى",
    "services.notFound": "الخدمة غير موجودة",

    "portfolio.eyebrow": "أعمالنا",
    "portfolio.title": "مشاريع مختارة",
    "portfolio.subtitle": "نظرة على المنتجات والمنصات التي صممتها حورس.",
    "portfolio.search": "ابحث في المشاريع…",
    "portfolio.all": "الكل",
    "portfolio.empty": "لا توجد مشاريع تطابق بحثك.",
    "portfolio.emptyAll": "سيتم نشر المشاريع هنا قريباً.",
    "portfolio.featured": "مميز",
    "portfolio.client": "العميل",
    "portfolio.category": "التصنيف",
    "portfolio.completed": "تاريخ الإنجاز",
    "portfolio.technologies": "التقنيات",
    "portfolio.features": "أبرز الميزات",
    "portfolio.visit": "زيارة المشروع",
    "portfolio.gallery": "معرض الصور",
    "portfolio.back": "العودة إلى الأعمال",
    "portfolio.notFound": "المشروع غير موجود",

    "cat.web": "مواقع إلكترونية",
    "cat.webapp": "تطبيقات ويب",
    "cat.mobile": "تطبيقات جوال",
    "cat.software": "برمجيات مخصصة",
    "cat.ai": "ذكاء اصطناعي وأتمتة",
    "cat.design": "تصميم واجهات",
    "cat.ecommerce": "تجارة إلكترونية",
    "cat.backend": "أنظمة خلفية",

    "blog.eyebrow": "المدونة",
    "blog.title": "أفكار حول البرمجيات والتصميم والذكاء الاصطناعي.",
    "blog.subtitle": "مقالات عملية وملاحظات تقنية من فريق حورس.",
    "blog.search": "ابحث في المقالات…",
    "blog.all": "كل المواضيع",
    "blog.empty": "لا توجد مقالات.",
    "blog.read": "اقرأ المقال",
    "blog.minRead": "دقائق قراءة",
    "blog.back": "العودة إلى المدونة",
    "blog.tags": "الوسوم",
    "blog.related": "تابع القراءة",
    "blog.notFound": "المقال غير موجود",
    "blog.clearTag": "إزالة الوسم",

    "contact.eyebrow": "تواصل معنا",
    "contact.title": "لنتحدث عن منتجك القادم.",
    "contact.subtitle": "أرسل لنا رسالة أو طلب مشروع مفصلاً، وعادةً نرد خلال يومي عمل.",
    "contact.tabContact": "رسالة عامة",
    "contact.tabProject": "طلب مشروع",
    "contact.name": "الاسم الكامل",
    "contact.email": "البريد الإلكتروني",
    "contact.phone": "رقم الهاتف (اختياري)",
    "contact.phoneRequired": "رقم الهاتف",
    "contact.company": "الشركة (اختياري)",
    "contact.subject": "الموضوع",
    "contact.message": "الرسالة",
    "contact.projectMessage": "أخبرنا عن مشروعك",
    "contact.service": "الخدمة",
    "contact.servicePlaceholder": "اختر خدمة",
    "contact.budget": "الميزانية التقديرية",
    "contact.timeline": "المدة الزمنية",
    "contact.select": "اختر…",
    "contact.send": "إرسال الرسالة",
    "contact.sendProject": "إرسال طلب المشروع",
    "contact.sending": "جارٍ الإرسال…",
    "contact.success": "شكراً لك! تم استلام رسالتك وسنتواصل معك قريباً.",
    "contact.failed": "تعذّر إرسال رسالتك. يُرجى المحاولة مرة أخرى.",
    "contact.error": "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    "contact.infoTitle": "معلومات التواصل",
    "contact.follow": "تابعنا",
    "contact.address": "العنوان",
    "contact.another": "إرسال رسالة أخرى",
    "budget.1": "أقل من 5,000$",
    "budget.2": "5,000$ – 15,000$",
    "budget.3": "15,000$ – 50,000$",
    "budget.4": "أكثر من 50,000$",
    "budget.5": "لم أحدد بعد",
    "timeline.1": "في أقرب وقت",
    "timeline.2": "1 – 3 أشهر",
    "timeline.3": "3 – 6 أشهر",
    "timeline.4": "مرن",

    "v.nameMin": "يرجى إدخال اسمك (حرفان على الأقل).",
    "v.nameMax": "الاسم طويل جداً.",
    "v.email": "يرجى إدخال بريد إلكتروني صحيح.",
    "v.phone": "يرجى إدخال رقم هاتف صحيح.",
    "v.phoneRequired": "يرجى إدخال رقم هاتف صحيح (٦ أرقام على الأقل).",
    "v.subjectMin": "يرجى إدخال الموضوع.",
    "v.messageMin": "يجب ألا تقل الرسالة عن 10 أحرف.",
    "v.messageMax": "الرسالة طويلة جداً (الحد الأقصى 4000 حرف).",
    "v.tooLong": "هذا الحقل طويل جداً.",

    "footer.rights": "جميع الحقوق محفوظة.",
    "footer.explore": "استكشف",
    "footer.services": "الخدمات",
    "footer.contact": "تواصل معنا",
    "footer.admin": "لوحة التحكم",

    "account.signIn": "تسجيل الدخول",
    "account.signOut": "تسجيل الخروج",
    "account.dashboard": "لوحة التحكم",
    "account.menu": "قائمة الحساب",
    "account.signedInAs": "مسجّل الدخول باسم",
    "account.signedOut": "تم تسجيل الخروج.",
    "gate.title": "سجّل الدخول للمتابعة",
    "gate.body": "من فضلك سجّل الدخول عشان تبعت رسالة أو تطلب مشروع.",
    "welcome.title": "أهلاً بك في حورس",
    "welcome.body": "سجّل الدخول أو أنشئ حساباً لحفظ جلستك. ويمكنك أيضاً تصفح الموقع دون تسجيل الدخول.",
    "welcome.skip": "متابعة التصفح بدون تسجيل",
    "auth.title.signin": "تسجيل الدخول",
    "auth.title.signup": "إنشاء حساب",
    "auth.title.forgot": "استعادة كلمة المرور",
    "auth.sub": "سجّل الدخول إلى حسابك في حورس.",
    "auth.subSignup": "أنشئ حساباً للاحتفاظ بجلستك في حورس.",
    "auth.subForgot": "سنرسل لك رابطاً آمناً لإعادة التعيين.",
    "auth.or": "أو",
    "auth.name": "الاسم الكامل",
    "auth.email": "البريد الإلكتروني",
    "auth.password": "كلمة المرور",
    "auth.forgot": "نسيت كلمة المرور؟",
    "auth.sendReset": "إرسال رابط الاستعادة",
    "auth.noAccount": "ليس لديك حساب؟",
    "auth.createOne": "أنشئ حساباً",
    "auth.hasAccount": "لديك حساب بالفعل؟",
    "auth.back": "العودة لتسجيل الدخول",
    "auth.backSite": "العودة إلى الموقع",
    "auth.note": "لوحة التحكم متاحة فقط لأعضاء الفريق الذين منحهم المسؤول صلاحية.",
    "auth.invalidEmail": "أدخل بريداً إلكترونياً صحيحاً",
    "auth.shortPassword": "كلمة المرور يجب ألا تقل عن 8 أحرف",
    "auth.invalidName": "أدخل اسماً لا يقل عن حرفين.",
    "auth.emailExists": "يوجد حساب بهذا البريد بالفعل. سجّل الدخول بدلاً من ذلك.",
    "auth.invalidCredentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    "auth.passwordWeak": "اختر كلمة مرور أقوى وتوافق متطلبات الأمان.",
    "auth.requestFailed": "تعذّر إكمال الطلب. حاول مرة أخرى.",
    "auth.working": "جارٍ التنفيذ…",
    "auth.googleFailed": "تعذّر تسجيل الدخول باستخدام Google. حاول مرة أخرى.",
    "auth.googleUnavailable": "تسجيل الدخول باستخدام Google غير متاح حالياً.",
    "auth.googleReload": "أعد تحميل الصفحة ثم حاول تسجيل الدخول باستخدام Google.",
    "auth.googleAccountMismatch": "هذا الحساب في حورس مرتبط بحساب Google مختلف.",
    "auth.resetSent": "إذا كان هناك حساب بهذا البريد، فسيصلك رابط الاستعادة.",
    "auth.confirm": "افتح بريدك لتأكيد الحساب، ثم سجّل الدخول.",
    "auth.signedIn": "تم تسجيل الدخول",

    "common.loading": "جارٍ التحميل…",
    "common.error": "حدث خطأ أثناء تحميل هذه الصفحة.",
    "common.retry": "حاول مرة أخرى",
    "common.home": "الرئيسية",
    "common.notFound": "الصفحة غير موجودة",
    "common.notFoundBody": "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
  };

  var dictionaries = { en: en, ar: ar };

  function isLang(v) {
    return v === "en" || v === "ar";
  }

  function translate(lang, key) {
    var table = dictionaries[lang] || en;
    var value = table[key];
    return value != null ? value : en[key] != null ? en[key] : key;
  }

  function pickLocalized(row, field, lang) {
    if (!row) return "";
    var v = row[field + "_" + lang];
    if (typeof v === "string" && v.trim()) return v;
    var fallback = row[field + "_en"];
    return typeof fallback === "string" ? fallback : "";
  }

  function pickLocalizedList(row, field, lang) {
    if (!row) return [];
    var v = row[field + "_" + lang];
    if (Array.isArray(v) && v.length) return v;
    var fallback = row[field + "_en"];
    return Array.isArray(fallback) ? fallback : [];
  }

  var PROJECT_CATEGORIES = ["web", "webapp", "mobile", "software", "ai", "design", "ecommerce", "backend"];

  function categoryLabel(lang, cat) {
    var key = "cat." + cat;
    return key in en ? translate(lang, key) : cat;
  }

  function formatDate(lang, iso) {
    if (!iso) return "";
    try {
      return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(iso));
    } catch (e) {
      return iso;
    }
  }

  function readingMinutes(html) {
    var words = String(html || "")
      .replace(/<[^>]+>/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  function readStoredLang() {
    try {
      var v = global.localStorage.getItem(LANG_KEY);
      return isLang(v) ? v : null;
    } catch (e) {
      return null;
    }
  }

  function writeStoredLang(lang) {
    try {
      global.localStorage.setItem(LANG_KEY, lang);
    } catch (e) {
      /* ignore */
    }
    try {
      document.cookie = LANG_KEY + "=" + lang + "; path=/; max-age=31536000; samesite=lax";
    } catch (e) {
      /* ignore */
    }
  }

  global.HorusI18n = {
    LANGS: LANGS,
    LANG_KEY: LANG_KEY,
    dictionaries: dictionaries,
    isLang: isLang,
    translate: translate,
    pickLocalized: pickLocalized,
    pickLocalizedList: pickLocalizedList,
    PROJECT_CATEGORIES: PROJECT_CATEGORIES,
    categoryLabel: categoryLabel,
    formatDate: formatDate,
    readingMinutes: readingMinutes,
    readStoredLang: readStoredLang,
    writeStoredLang: writeStoredLang,
  };
})(window);
