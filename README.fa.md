<div dir="rtl" align="right">

<div align="center">

<!-- WATCHTOWER_2026_LOGO -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/sahifeh-borhan-logo.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/sahifeh-borhan-logo-light.svg" />
  <img alt="Sahifeh Borhan (صحیفه برهان) — 2026 Semantic Architectural Logotype" src="./assets/sahifeh-borhan-logo.svg" width="540" />
</picture>
<br />


<img src="./assets/sahifeh-borhan-hero-banner.png" width="100%" alt="صحیفه برهان — نفس دیجیتال و روح هوشمند نهج‌البلاغه" />

<br />

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/LANG-ENGLISH-00FFCC?style=for-the-badge&labelColor=161B22" alt="English Documentation" /></a>
  <a href="README.fa.md"><img src="https://img.shields.io/badge/مستندات_فارسی-PERSIAN_DOCS-FFB84D?style=for-the-badge&labelColor=161B22" alt="مستندات فارسی صحیفه برهان" /></a>
  <a href="assets/video/sahifeh-borhan-intro.mp4"><img src="https://img.shields.io/badge/ویدیو_معرفی-FULL_HD_MP4-38BDF8?style=for-the-badge&labelColor=161B22" alt="تماشای ویدیوی معرفی Full HD" /></a>
</p>

<p>
  <img src="assets/diagrams/sahifeh-heritage-banner.svg" width="100%" alt="صحیفه برهان — پروژه ملی و فرهنگی هوش مصنوعی" />
</p>

<a href="assets/video/sahifeh-borhan-intro.mp4" title="برای تماشای ویدیوی کامل 1280×720 با صدا کلیک کنید">
  <img src="assets/video/sahifeh-borhan-preview.webp" width="100%" alt="پیش‌نمایش متحرک ویدیوی معرفی صحیفه برهان" />
</a>

<p>
  <sub>▲ <strong>پیش‌نمایش زنده موشن‌گرافی</strong> — <a href="assets/video/sahifeh-borhan-intro.mp4"><strong>تماشا / دانلود ویدیوی کامل Full HD (با صدا) ↗</strong></a> &nbsp;·&nbsp; <a href="README.md"><strong>English Documentation ↗</strong></a></sub>
</p>

</div>

---

> ### طرح ملی و فرهنگی هوش مصنوعی — *نفس دیجیتال و روح هوشمند نهج‌البلاغه*
>
> **صحیفه برهان (Sahifeh Borhan)** پروژه‌ای ملی و فرهنگی برای برقراری **ارتباط زنده، هوشمند و مستند با روح کتاب نهج‌البلاغه** است؛ سامانه‌ای که به جای یک چت‌بات ساده، یک **شورای حکمت ۷عامله سلسله‌مراتبی** (متشکل از مدیر کل حکمت، روانشناس/طبیب روح، حقوقدان، کارشناس کودک‌پروری، زوج‌درمانگر، حقوق کودک و حقوق زنان) را بر پایه متن اصیل عربی، ترجمه فارسی و تحلیل لغوی و علمی نهج‌البلاغه هماهنگ می‌کند و قابلیت اتصال به **هر مدل محلی (Ollama / vLLM / LM Studio / حالت کاملاً آفلاین) یا هر API Key ابری و داخلی** را دارد.

---

## معماری فنی و شورای ۷عامله حکمت

<div align="center">
  <img src="assets/diagrams/sahifeh-architecture.svg" width="100%" alt="معماری فنی صحیفه برهان نسخه ۲.۰" />
</div>

### اتصال آزاد به هر مدل محلی و هر API Key (بدون قفل به یک سرویس)

- **مدل‌های ۱۰۰٪ محلی و آفلاین (بدون نیاز به API Key):** `Ollama` (`qwen2.5`، `aya-expanse`، `gemma3`)، `LM Studio`، `vLLM / llama.cpp` و حالت کاملاً آفلاین `offline` (گراف دانش نهج‌البلاغه بدون نیاز به اینترنت).
- **سرویس‌های ابری و درگاه‌های داخلی:** `Google Gemini`، `OpenAI`، `Anthropic Claude`، `OpenRouter` (۲۰۰+ مدل)، `DeepSeek`، `Groq` و حالت `custom` برای اتصال به هر درگاه سازگار با OpenAI (مانند **AvalAI**، **Liara**، **GapGPT** یا سرور سازمانی خصوصی).
- **دو لحن اصیل و هوشمند:** حالت **کلام حکیمانه و رسمی (`classical`)** و حالت **هم‌صحبتی صمیمی نسل جوان (`youth`)** برای ایجاد ارتباط زنده میان جوانان ایران و منظومه فکری امیرالمؤمنین (ع).

---

## تصویر زنده استودیوی Next.js 15 صحیفه برهان

<div align="center">
  <img src="assets/sahifeh-borhan-studio-ui.png" width="100%" alt="تصویر زنده استودیوی Next.js 15 صحیفه برهان" />
</div>

---

## راهنمای سریع اجرا (CLI و استودیوی وب)

<div dir="ltr" align="left">

```bash
git clone https://github.com/arshiaseyedjalili/Sahifeh-Borhan.git
cd Sahifeh-Borhan
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[web,dev]"

# نمایش ۱۱ پروایدر محلی/ابری و ساختار درخت ۷عامله نهج‌البلاغه
sahifeh providers
sahifeh tree

# اجرای کاملاً آفلاین بدون API Key (گراف دانش نهج‌البلاغه)
sahifeh ask "در تربیت فرزند و آرامش دل، نهج‌البلاغه چه توصیه‌ای دارد؟" --provider offline

# اتصال به Ollama محلی
sahifeh ask "آرامش روحی در نهج‌البلاغه" --provider ollama --model qwen2.5:14b --tone youth

# اتصال به هر کلید API ابری یا درگاه داخلی (AvalAI / Gemini / OpenAI / Claude / OpenRouter)
sahifeh ask "حقوق و کرامت زنان در نهج‌البلاغه" --provider custom --base-url https://api.avalai.ir/v1 --api-key "$KEY" --model gpt-4o-mini

# اجرای سرور FastAPI و استودیوی وب Next.js 15
sahifeh serve --port 8051
cd web && npm install && npm run dev
```

</div>

---

## طراح و توسعه‌دهنده

طراحی و پیاده‌سازی توسط **[عرشیا سیدجلیلی (`ArshiaAi`)](https://github.com/arshiaseyedjalili)** — پژوهشگر و مهندس هوش مصنوعی · *پسر هوش مصنوعی ایران*.  
منتشرشده تحت مجوز [MIT](LICENSE).

</div>
