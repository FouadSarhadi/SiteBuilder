'use strict';
// Canonical composition catalogue and bilingual sample copy, including fallback labels from legacy master markup and translations.
const WPTemplateData={
  "sections": [
    {
      "id": "header",
      "en": "Header",
      "fa": "سربرگ",
      "variants": [
        {
          "id": "inline",
          "en": "Inline navigation",
          "fa": "ناوبری خطی"
        },
        {
          "id": "centered",
          "en": "Centered masthead",
          "fa": "سربرگ مرکزی"
        },
        {
          "id": "minimal",
          "en": "Minimal / menu-led",
          "fa": "مینیمال"
        },
        {
          "id": "editorial",
          "en": "Editorial utility bar",
          "fa": "سربرگ تحریریه"
        }
      ]
    },
    {
      "id": "home",
      "en": "Hero",
      "fa": "آغاز",
      "variants": [
        {
          "id": "split",
          "en": "Split signature",
          "fa": "دو بخشی"
        },
        {
          "id": "centered",
          "en": "Centered statement",
          "fa": "بیان مرکزی"
        },
        {
          "id": "immersive",
          "en": "Immersive / overlay",
          "fa": "فراگیر"
        },
        {
          "id": "manifesto",
          "en": "Typographic manifesto",
          "fa": "بیانیه تایپوگرافیک"
        },
        {
          "id": "asymmetric",
          "en": "Asymmetric index",
          "fa": "نمایه نامتقارن"
        }
      ]
    },
    {
      "id": "services",
      "en": "Services",
      "fa": "خدمات",
      "variants": [
        {
          "id": "cards",
          "en": "Equal cards",
          "fa": "کارت‌های هم‌وزن"
        },
        {
          "id": "list",
          "en": "Editorial list",
          "fa": "فهرست تحریریه"
        },
        {
          "id": "bento",
          "en": "Bento hierarchy",
          "fa": "شبکه بنتو"
        },
        {
          "id": "showcase",
          "en": "Interactive showcase",
          "fa": "نمایش تعاملی"
        }
      ]
    },
    {
      "id": "work",
      "en": "Portfolio",
      "fa": "نمونه‌کار",
      "variants": [
        {
          "id": "featured",
          "en": "Featured + supporting",
          "fa": "شاخص و مکمل"
        },
        {
          "id": "grid",
          "en": "Equal case grid",
          "fa": "شبکه هم‌وزن"
        },
        {
          "id": "exhibition",
          "en": "Sequential exhibition",
          "fa": "نمایشگاه پیوسته"
        },
        {
          "id": "index",
          "en": "Case index",
          "fa": "نمایه پروژه"
        }
      ]
    },
    {
      "id": "studio",
      "en": "Studio positioning",
      "fa": "معرفی استودیو",
      "variants": [
        {
          "id": "split",
          "en": "Statement + principles",
          "fa": "بیان و اصول"
        },
        {
          "id": "centered",
          "en": "Centered manifesto",
          "fa": "بیانیه مرکزی"
        },
        {
          "id": "visual",
          "en": "Material / portrait led",
          "fa": "تصویرمحور"
        },
        {
          "id": "editorial",
          "en": "Editorial essay",
          "fa": "مقاله تحریریه"
        }
      ]
    },
    {
      "id": "approach",
      "en": "Process",
      "fa": "روش کار",
      "variants": [
        {
          "id": "tabs",
          "en": "Stage tabs",
          "fa": "تب‌های مراحل"
        },
        {
          "id": "timeline",
          "en": "Horizontal timeline",
          "fa": "خط زمانی"
        },
        {
          "id": "vertical",
          "en": "Vertical steps",
          "fa": "مراحل عمودی"
        },
        {
          "id": "diagram",
          "en": "Process diagram",
          "fa": "نمودار فرایند"
        }
      ]
    },
    {
      "id": "pricing",
      "en": "Pricing / scope",
      "fa": "تعرفه و دامنه",
      "variants": [
        {
          "id": "cards",
          "en": "Comparable cards",
          "fa": "کارت‌های مقایسه"
        },
        {
          "id": "matrix",
          "en": "Comparison first",
          "fa": "مقایسه‌محور"
        },
        {
          "id": "editorial",
          "en": "Editorial packages",
          "fa": "بسته‌های تحریریه"
        },
        {
          "id": "focused",
          "en": "Featured engagement",
          "fa": "همکاری شاخص"
        }
      ]
    },
    {
      "id": "insights",
      "en": "Insights",
      "fa": "مجله",
      "variants": [
        {
          "id": "grid",
          "en": "Journal grid",
          "fa": "شبکه مجله"
        },
        {
          "id": "magazine",
          "en": "Magazine lead",
          "fa": "مجله با مطلب شاخص"
        },
        {
          "id": "list",
          "en": "Compact reading list",
          "fa": "فهرست مطالعه"
        },
        {
          "id": "editorial",
          "en": "Editorial columns",
          "fa": "ستون‌های تحریریه"
        }
      ]
    },
    {
      "id": "contact",
      "en": "Contact",
      "fa": "تماس",
      "variants": [
        {
          "id": "split",
          "en": "Copy + brief",
          "fa": "متن و فرم"
        },
        {
          "id": "centered",
          "en": "Centered brief",
          "fa": "فرم مرکزی"
        },
        {
          "id": "minimal",
          "en": "Minimal invitation",
          "fa": "دعوت مینیمال"
        },
        {
          "id": "steps",
          "en": "Guided brief",
          "fa": "شرح مرحله‌ای"
        }
      ]
    },
    {
      "id": "footer",
      "en": "Footer",
      "fa": "پابرگ",
      "variants": [
        {
          "id": "directory",
          "en": "Directory",
          "fa": "فهرست"
        },
        {
          "id": "minimal",
          "en": "Minimal strip",
          "fa": "نوار مینیمال"
        },
        {
          "id": "signature",
          "en": "Signature-led",
          "fa": "امضامحور"
        },
        {
          "id": "centered",
          "en": "Centered close",
          "fa": "پایان مرکزی"
        }
      ]
    }
  ],
  "presets": [
    {
      "id": "baseline",
      "en": "Structured baseline",
      "fa": "پایه ساختاری",
      "choices": {
        "header": "inline",
        "home": "split",
        "services": "cards",
        "work": "featured",
        "studio": "split",
        "approach": "tabs",
        "pricing": "cards",
        "insights": "grid",
        "contact": "split",
        "footer": "directory"
      }
    },
    {
      "id": "centered",
      "en": "Centered / minimal",
      "fa": "مرکزی و مینیمال",
      "choices": {
        "header": "centered",
        "home": "centered",
        "services": "list",
        "work": "grid",
        "studio": "centered",
        "approach": "vertical",
        "pricing": "editorial",
        "insights": "list",
        "contact": "centered",
        "footer": "centered"
      }
    },
    {
      "id": "editorial",
      "en": "Editorial / typographic",
      "fa": "تحریریه و تایپوگرافیک",
      "choices": {
        "header": "editorial",
        "home": "manifesto",
        "services": "list",
        "work": "index",
        "studio": "editorial",
        "approach": "vertical",
        "pricing": "matrix",
        "insights": "editorial",
        "contact": "minimal",
        "footer": "signature"
      }
    },
    {
      "id": "cinematic",
      "en": "Cinematic / exhibition",
      "fa": "سینمایی و نمایشگاهی",
      "choices": {
        "header": "minimal",
        "home": "immersive",
        "services": "showcase",
        "work": "exhibition",
        "studio": "visual",
        "approach": "diagram",
        "pricing": "focused",
        "insights": "magazine",
        "contact": "split",
        "footer": "signature"
      }
    },
    {
      "id": "graphic",
      "en": "Graphic / modular",
      "fa": "گرافیکی و ماژولار",
      "choices": {
        "header": "inline",
        "home": "asymmetric",
        "services": "bento",
        "work": "featured",
        "studio": "split",
        "approach": "timeline",
        "pricing": "cards",
        "insights": "magazine",
        "contact": "steps",
        "footer": "directory"
      }
    }
  ],
  "copy": {
    "heroLabel": [
      "01 / DIGITAL STUDIO",
      "۰۱ / استودیو دیجیتال"
    ],
    "heroTitle": [
      "Websites built to be found.",
      "وب‌سایت‌هایی برای دیده‌شدن."
    ],
    "heroBody": [
      "SudoMedia brings web design, search strategy and content together to help businesses reach the right audience and turn interest into enquiries.",
      "سودومدیا طراحی وب، راهبرد سئو و محتوا را کنار هم قرار می‌دهد تا کسب‌وکارها به مخاطبان مناسب برسند و توجه آن‌ها را به درخواست همکاری تبدیل کنند."
    ],
    "viewWork": [
      "Explore our concepts →",
      "مشاهده طرح‌ها ←"
    ],
    "servicesLabel": [
      "02 / EXPERTISE",
      "۰۲ / تخصص‌ها"
    ],
    "servicesTitle": [
      "Three connected disciplines.",
      "سه تخصص، یک مسیر مشترک."
    ],
    "servicesBody": [
      "Start with the challenge you face today. Connect the other disciplines when they add value.",
      "از مسئله امروز کسب‌وکارتان شروع کنید و در صورت نیاز، تخصص‌های دیگر را به آن پیوند بزنید."
    ],
    "seo": [
      "Search & SEO",
      "سئو و جستجو"
    ],
    "seoBody": [
      "Understand what people search for, remove technical barriers and build useful content around their needs.",
      "نیازهای جستجوی مخاطبان را بشناسید، موانع فنی را برطرف کنید و بر اساس نیاز آن‌ها محتوای مفید بسازید."
    ],
    "seoDetail": [
      "Technical audit, keyword and competitor research, information architecture, content planning and measurement.",
      "ممیزی فنی، تحقیق کلمات کلیدی و رقبا، معماری اطلاعات، برنامه‌ریزی محتوا و سنجش عملکرد."
    ],
    "web": [
      "Web design & development",
      "طراحی و توسعه وب"
    ],
    "webBody": [
      "Create a fast, responsive website that communicates your offer and makes the next step easy.",
      "وب‌سایتی سریع و واکنش‌گرا بسازید که خدمات شما را روشن معرفی کند و مسیر اقدام کاربر را ساده کند."
    ],
    "webDetail": [
      "Page structure, visual identity application, responsive interface design, implementation and quality checks.",
      "ساختار صفحات، پیاده‌سازی هویت بصری، طراحی رابط واکنش‌گرا، توسعه و بررسی کیفیت."
    ],
    "strategy": [
      "Growth strategy",
      "راهبرد رشد"
    ],
    "strategyBody": [
      "Set priorities based on your audience, current performance and the resources you can commit.",
      "اولویت‌ها را بر اساس مخاطبان، عملکرد فعلی و منابع در دسترس تعیین کنید."
    ],
    "strategyDetail": [
      "Discovery, positioning, a practical roadmap and a measurement plan for the next iteration.",
      "شناخت، جایگاه‌یابی، نقشه راه عملی و برنامه سنجش برای مرحله بعدی."
    ],
    "scope": [
      "What it includes",
      "جزئیات خدمات"
    ],
    "workLabel": [
      "03 / DESIGN STUDIES",
      "۰۳ / مطالعات طراحی"
    ],
    "workTitle": [
      "Ideas made tangible.",
      "ایده‌ها در قالب تجربه."
    ],
    "workBody": [
      "Three illustrative concepts exploring brand identity, analytical interfaces and architectural form. These are design studies, not commissioned client projects.",
      "سه طرح مفهومی در زمینه هویت بصری، رابط‌های تحلیلی و فرم معماری. این نمونه‌ها مطالعات طراحی هستند، نه پروژه‌های سفارش‌داده‌شده از سوی مشتریان."
    ],
    "forma": [
      "Forma — a visual identity system",
      "فرما — سیستم هویت بصری"
    ],
    "formaBody": [
      "A compact visual language built from a mark, a restrained palette and a consistent type system.",
      "زبان بصری منسجم بر پایه نشانه، پالت رنگی سنجیده و نظام تایپوگرافی هماهنگ."
    ],
    "orbit": [
      "Orbit — search intelligence",
      "اوربیت — تحلیل جستجو"
    ],
    "aperture": [
      "Aperture — form and material",
      "اپرچر — فرم و متریال"
    ],
    "concept": [
      "Explore the study",
      "بررسی طرح"
    ],
    "formaDetail": [
      "The study explores how a simple geometric mark extends across digital surfaces, typographic specimens and color applications.",
      "این مطالعه نشان می‌دهد چگونه یک نشانه هندسی ساده در صفحات دیجیتال، نمونه‌های نوشتاری و کاربردهای رنگی گسترش می‌یابد."
    ],
    "orbitDetail": [
      "A search-analysis interface organizes query groups, relative demand and visibility trends. All chart values are illustrative.",
      "رابط تحلیل جستجو، گروه‌های عبارت، تقاضای نسبی و روند دیده‌شدن را سامان می‌دهد. داده‌های نمودار صرفاً نمونه هستند."
    ],
    "apertureDetail": [
      "An isometric study explores how proportion, material and negative space can inform a digital visual system.",
      "مطالعه‌ای ایزومتریک درباره نقش تناسب، متریال و فضای خالی در شکل‌گیری یک سیستم بصری دیجیتال."
    ],
    "studioLabel": [
      "04 / OUR APPROACH",
      "۰۴ / رویکرد ما"
    ],
    "studioTitle": [
      "Design is a system, not a surface.",
      "طراحی، یک سیستم است؛ نه فقط ظاهر."
    ],
    "studioBody": [
      "We begin with the purpose of each page, the needs of its audience and the decisions it should support. Visual design, content and implementation follow from that foundation.",
      "از هدف هر صفحه، نیاز مخاطب و تصمیمی که باید برای او ساده شود شروع می‌کنیم. طراحی بصری، محتوا و پیاده‌سازی بر همین پایه شکل می‌گیرند."
    ],
    "principle1": [
      "Clarity before ornament",
      "وضوح پیش از تزئین"
    ],
    "principle2": [
      "Consistency across the experience",
      "انسجام در سراسر تجربه"
    ],
    "principle3": [
      "Measure, learn and improve",
      "سنجش، یادگیری و بهبود"
    ],
    "processLabel": [
      "05 / PROCESS",
      "۰۵ / فرایند"
    ],
    "processTitle": [
      "From first questions to the next release.",
      "از نخستین پرسش‌ها تا نسخه بعدی."
    ],
    "processBody": [
      "Four stages keep decisions visible, with a clear deliverable at each step.",
      "چهار مرحله برای شفاف نگه‌داشتن تصمیم‌ها، با خروجی مشخص در هر گام."
    ],
    "pricingLabel": [
      "06 / ENGAGEMENT",
      "۰۶ / همکاری"
    ],
    "pricingTitle": [
      "Choose the scope that fits.",
      "دامنه همکاری مناسب را انتخاب کنید."
    ],
    "pricingBody": [
      "Every project begins with a defined scope. We discuss requirements before preparing a proposal.",
      "هر پروژه با تعریف دامنه آغاز می‌شود. پیش از ارائه پیشنهاد، نیازها و الزامات را بررسی می‌کنیم."
    ],
    "plan1": [
      "Foundation",
      "پایه"
    ],
    "plan1Body": [
      "For a defined challenge: research, a focused audit and a prioritized action plan.",
      "برای مسئله‌ای مشخص: پژوهش، ارزیابی متمرکز و برنامه اقدام اولویت‌بندی‌شده."
    ],
    "plan2": [
      "Integrated project",
      "پروژه یکپارچه"
    ],
    "plan2Body": [
      "For a website or coordinated search and design project, from structure through implementation.",
      "برای طراحی وب‌سایت یا پروژه هماهنگ سئو و طراحی، از ساختار تا پیاده‌سازی."
    ],
    "plan3": [
      "Ongoing partnership",
      "همکاری مستمر"
    ],
    "plan3Body": [
      "For continuous improvement: agreed priorities, periodic measurement and iterative work.",
      "برای بهبود مستمر: اولویت‌های توافق‌شده، سنجش دوره‌ای و اجرای مرحله‌ای."
    ],
    "discuss": [
      "Discuss scope →",
      "گفتگو درباره همکاری ←"
    ],
    "compareScope": [
      "How scope is agreed",
      "نحوه تعیین دامنه همکاری"
    ],
    "scopeNote": [
      "We agree deliverables, responsibilities, schedule and fees in writing before work begins. The options above describe possible engagement types, not fixed packages or prices.",
      "پیش از شروع کار، خروجی‌ها، مسئولیت‌ها، زمان‌بندی و هزینه‌ها را به‌صورت مکتوب مشخص می‌کنیم. گزینه‌های بالا انواع احتمالی همکاری هستند، نه بسته‌ها یا قیمت‌های ثابت."
    ],
    "insightsLabel": [
      "07 / INSIGHTS",
      "۰۷ / دیدگاه‌ها"
    ],
    "insightsTitle": [
      "Notes from the studio.",
      "یادداشت‌های استودیو."
    ],
    "insightsBody": [
      "Short perspectives on search, design and the work of improving a website.",
      "نگاهی کوتاه به جستجو، طراحی و فرایند بهبود وب‌سایت."
    ],
    "note1": [
      "What a search query tells us",
      "یک عبارت جستجو چه می‌گوید؟"
    ],
    "note2": [
      "Why design needs a system",
      "چرا طراحی به یک سیستم نیاز دارد؟"
    ],
    "note3": [
      "Growth starts with a useful question",
      "رشد از یک پرسش مفید آغاز می‌شود"
    ],
    "read": [
      "Read the note",
      "مطالعه یادداشت"
    ],
    "searchNote": [
      "A query is more than a keyword. Its wording gives clues about intent, level of awareness and the next information a person needs. Grouping queries by purpose is a useful starting point for content planning.",
      "عبارت جستجو چیزی فراتر از کلمه کلیدی است. شیوه بیان آن سرنخ‌هایی درباره نیت، میزان آگاهی و اطلاعات مورد نیاز مخاطب می‌دهد. دسته‌بندی عبارت‌ها بر اساس هدف، نقطه شروع مناسبی برای برنامه‌ریزی محتواست."
    ],
    "designNote": [
      "Shared type, spacing and component rules make a website easier to extend. A system also gives individual pages room to vary when their purpose calls for it.",
      "قواعد مشترک تایپوگرافی، فاصله‌گذاری و اجزا، توسعه وب‌سایت را آسان‌تر می‌کنند. سیستم طراحی در عین حال به هر صفحه اجازه می‌دهد متناسب با هدف خود متفاوت باشد."
    ],
    "growthNote": [
      "Before choosing a metric, define the decision it will inform. A small set of useful indicators can guide improvements more effectively than a dashboard full of unrelated numbers.",
      "پیش از انتخاب شاخص، تصمیمی را مشخص کنید که آن شاخص باید به آن کمک کند. مجموعه کوچکی از شاخص‌های کاربردی می‌تواند بهبودها را بهتر از داشبوردی پر از اعداد نامرتبط هدایت کند."
    ],
    "contactLabel": [
      "08 / START A PROJECT",
      "۰۸ / شروع پروژه"
    ],
    "contactTitle": [
      "Tell us what you want to improve.",
      "بگویید چه چیزی را می‌خواهید بهتر کنید."
    ],
    "contactBody": [
      "Describe your website, your audience and the challenge you want to solve. A useful brief gives us a starting point for discussing scope and next steps.",
      "وب‌سایت، مخاطبان و مسئله‌ای را که می‌خواهید حل کنید توضیح دهید. شرح پروژه، نقطه شروعی برای گفتگو درباره دامنه و گام‌های بعدی است."
    ],
    "brief": [
      "Example project brief",
      "نمونه شرح پروژه"
    ],
    "message": [
      "What would you like to improve?",
      "چه چیزی را می‌خواهید بهتر کنید؟"
    ],
    "submit": [
      "Preview only — no message is sent",
      "فقط پیش‌نمایش — پیامی ارسال نمی‌شود"
    ],
    "footer": [
      "SudoMedia · Design, search and content",
      "سودومدیا · طراحی، سئو و محتوا"
    ],
    "navServices": [
      "Services",
      "خدمات"
    ],
    "navWork": [
      "Work",
      "نمونه کارها"
    ],
    "navApproach": [
      "Approach",
      "روش کار"
    ],
    "navPricing": [
      "Pricing",
      "تعرفه‌ها"
    ],
    "navInsights": [
      "Insights",
      "مجله"
    ],
    "navContact": [
      "Contact",
      "تماس"
    ],
    "studioAccess": [
      "Palette Studio ↗",
      "استودیو پالت ↗"
    ],
    "name": [
      "Name",
      "نام"
    ],
    "email": [
      "Email",
      "ایمیل"
    ],
    "interest": [
      "Service of interest",
      "خدمت مورد نظر"
    ],
    "start": [
      "Start a project",
      "شروع پروژه"
    ]
  },
  "stages": {
    "en": [
      [
        "Discover",
        "Review the audience, search landscape and existing website. Deliverable: a prioritized discovery summary."
      ],
      [
        "Define",
        "Agree positioning, page structure and project scope. Deliverable: a practical blueprint."
      ],
      [
        "Create",
        "Design and implement the agreed experience, then check quality. Deliverable: a reviewed implementation."
      ],
      [
        "Evolve",
        "Review the agreed indicators and plan the next iteration. Deliverable: a measurement and improvement plan."
      ]
    ],
    "fa": [
      [
        "شناخت",
        "مخاطب، فضای جستجو و وب‌سایت فعلی را بررسی می‌کنیم. خروجی: جمع‌بندی اولویت‌بندی‌شده شناخت."
      ],
      [
        "تعریف",
        "جایگاه، ساختار صفحات و دامنه پروژه را مشخص می‌کنیم. خروجی: نقشه اجرایی."
      ],
      [
        "خلق",
        "تجربه توافق‌شده را طراحی و پیاده‌سازی و کیفیت آن را بررسی می‌کنیم. خروجی: نسخه بررسی‌شده."
      ],
      [
        "بهبود",
        "شاخص‌های توافق‌شده را بررسی و مرحله بعدی را برنامه‌ریزی می‌کنیم. خروجی: برنامه سنجش و بهبود."
      ]
    ]
  }
};
