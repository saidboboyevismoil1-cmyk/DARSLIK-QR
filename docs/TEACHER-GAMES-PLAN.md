# O'qituvchi uchun o'yinli ta'lim platformasi — tahlil va reja

Maqsad: o'qituvchi darsni qiziqarli o'tkazadigan, vaqtini tejaydigan platforma. **Yo'nalish (siz tasdiqladingiz): o'qituvchi tomonida dars bloklash, davomat nazorati, «dars rejimi» va qoidabuzarlik so'rovlari YO'Q.** Faqat: o'yin yaratish, test tuzish, o'tkazish va natijani ko'rish. Ro'yxatdan o'tish — o'qituvchi hisobi (email + parol). Kahoot kabi o'yinlar + o'qituvchiga yordam beradigan vositalar, o'zbek va rus tilida yaxshi ishlaydigan, kam internetli telefonlarda ham yuradigan.

> **Eslatma (halol):** quyidagi raqobatchilar tahlili mening umumiy bilimimga asoslangan (bu sessiyada ularning saytlari jonli o'qilmadi). Funksiyalar va narxlar o'zgargan bo'lishi mumkin. Qaror qilishdan oldin 2–3 tasini o'zingiz ochib ko'ring.

## 1. Raqobatchilar nimani yaxshi qiladi

| Ilova | Asosiy g'oya | Biz undan nimani olamiz |
|---|---|---|
| **Kahoot!** | Jonli viktorina: PIN, vaqt, ball, podium, jamoa. Savol turlari: tanlov, to'g'ri/noto'g'ri, yozma javob, so'rovnoma, slayder, so'z buluti | Jonli oqim, katta ekran (proyektor), podium, tezlik uchun ball. *Biz buni qisman qilganmiz (serverdagi `server/game`).* |
| **Quizizz** | Har bir talaba o'z tezligida (uy vazifasi), mem va kuchaytirgichlar, hisobot | O'z tezligida rejim (uy vazifasi), batafsil hisobot |
| **Blooket** | Bir xil savollar, lekin turli *o'yin ichida* (qal'a himoyasi, oltin yig'ish, kafe...) | Bitta savollar to'plami — ko'p o'yin qobig'i. Eng arzon usul o'yin xilma-xilligini oshirish |
| **Gimkit** | Savolga javob = pul; pulga yangilanish sotib olinadi. Talabalar o'zi savol qo'shadi | Iqtisod/yangilanish mexanikasi; talaba yaratgan savollar |
| **Quizlet Live** | Jamoa: har a'zo javobning bir qismini ko'radi, hamkorlik majbur | Jamoaviy hamkorlik rejimi |
| **Wordwall** | Bir kontentdan ko'p shablon: moslashtirish, g'ildirak, anagramma, krossvord | Shablonlar: o'qituvchi 1 marta kiritadi, 5 xil faoliyat chiqadi |
| **Mentimeter / Slido / Socrative** | So'rovnoma, so'z buluti, dars oxiridagi «chiqish chiptasi» | Tez fikr yig'ish, dars oxirida 3 savolli tekshiruv |
| **Plickers / Baamboozle** | Talabada qurilma bo'lmasa ham: kartochka yoki bitta ekran, jamoalar | Bitta ekran/proyektor rejimi — **O'zbekistonda muhim** (hamma talabada telefon yoki internet yo'q) |

## 2. Bizning sharoit va farqimiz
- **Til:** o'zbek (lotin) + rus; yaxshi o'zbekcha AI savol generatsiyasi — raqobatchilarda odatda zaif joyi.
- **Qurilmalar:** arzon telefonlar, uzilib turadigan internet. Yengil sahifa, qayta ulanish, qisqa matnlar.
- **Katta sinflar:** 30–100 talaba (maksimum hozir 300).
- **Bizning kuchli tomonimiz:** guruhlar (CSV), natijalarni CSV/HEMIS'ga chiqarish, uch til, tayyor o'yin mexanikalari (boss, jamoa). Dars bloklash va diqqat nazorati — bu mahsulotda **yo'q** (alohida yo'nalish sifatida kodda qoladi, o'qituvchiga ko'rsatilmaydi).
- **O'qituvchi vaqti:** 5 daqiqada tayyor o'yin: matn/PDF/mavzudan AI savollar → bir bosishda o'yin.

## 3. Hozirgi holat (kodda)
Bu repoda (`server/game`, `public/play.html`, `public/js/play.js`, `public/teacher/js/screens/game.js`):
- Rejimlar: **klassik**, **blits** (5 tezkor savol), **boss** (butun sinf birga jonni urib tushiradi), **jamoaviy jang** (2–3 jamoa).
- 16 ta personaj (avatar), PIN bilan qo'shilish, podium va to'liq reyting, dars o'yini (taklif orqali), natijalarni saqlash.
- AI savol generatsiyasi va billing kodlari mavjud, lekin **bu repoda to'liq emas** (`server/ai`, billing, serverga ulash, o'qituvchi panelida «O'yin» sahifasi yo'q). To'liq versiya production serverda (`/var/www/edufocus`), siz yuklab olgan `edufocus-code.tgz` ichida bo'lishi kerak. Bu faylni men hali ko'rmadim.
- `tests/server/game.test.mjs` hozir yiqiladi (yetishmayotgan `server/ai`).

## 4. Reja (bosqichlar)
**0-bosqich — poydevor va soddalashtirish (1–2 kun).** Production kodni (`edufocus-code.tgz`) asos qilib olish, o'qituvchi panelidan (`public/teacher`) **dars rejimi/bloklash/so'rovlar/himoya darajalari ko'rinishlarini olib tashlash** (kod o'chirilmaydi, faqat panel va menyudan yashiriladi), pastki navigatsiya: **Bosh | O'yinlar | Testlar | Natijalar | Yana**. «Darsni boshlash» o'rniga «O'yin boshlash» (test tanlash → PIN/QR). Ro'yxatdan o'tish va kirish o'sha qoladi. O'yinni panelga ulash, testlarni yashil qilish.
**1-bosqich — Kahoot bilan tenglashish.**
- Savol turlari: tanlov, to'g'ri/noto'g'ri, qisqa javob (bor) + **rasmli savol, tartiblash, moslashtirish, so'rovnoma, so'z buluti**.
- Proyektor ekrani: katta PIN/QR, savol, javoblar taqsimoti, podium, ovoz/musiqa o'chirgich.
- **O'z tezligida** rejim (uy vazifasi): muddat, qayta urinish, o'qituvchi natijani kuzatadi.
- Pauza/davom, qayta ulanish, talabani chiqarish, taxallus filtri.
**2-bosqich — o'yin xilma-xilligi (Blooket usulida).** Bir savollar to'plami + 2–3 yangi o'yin qobig'i: masalan **«Poyga»** (yo'lakda yugurish), **«Xazina»** (to'g'ri javob = oltin, tasodifiy hodisalar), **«Qal'a»** (jamoa qal'ani himoya qiladi). Har biri alohida, kichik; birin-ketin chiqariladi.
**3-bosqich — o'qituvchiga yordam.**
- AI: matn, PDF yoki mavzu → savollar (o'zbekcha, qiyinlik darajasi, tushuntirish bilan); o'qituvchi tahrir qiladi.
- Savollar banki: teg/fan/daraja bo'yicha qidiruv, nusxalash, muassasa ichida almashish.
- Shablonlar (Wordwall): bir kontentdan flashkartochka, moslashtirish, g'ildirak, anagramma.
- «Chiqish chiptasi» (dars oxiri 3 savol) va tezkor so'rovnoma.
- Talaba savol qo'shadi (o'qituvchi tasdiqlaydi).
**4-bosqich — tahlil.** Qaysi savol qiyin chiqdi, qaysi mavzu bo'sh, talaba dinamikasi, guruh solishtirmasi; CSV/HEMIS; dars hisobotiga o'yin balli.
**5-bosqich — mobil.** O'qituvchi ilovasi (WebView + Face ID; push endi qoidabuzarlik haqida emas, **o'yin tugadi/natijalar tayyor** haqida), o'yinni telefondan boshqarish. Eslatma: avvalgi Android/iOS ish bu konteynerda yo'qolgan; push yuborilmagani uchun qayta yoziladi (soddalashgan holda).

## 5. Muvaffaqiyat o'lchovi
O'yinni boshlash ≤ 3 bosish va ≤ 1 daqiqa (savollar tayyor bo'lsa); AI bilan 10 savolli o'yin ≤ 5 daqiqa; 60 talaba bir vaqtda tashqi serverda uzilishsiz; arzon Android'da yuklanish ≤ 3 s; o'qituvchi 2-darsda qaytib o'ynaydi (qo'llab-quvvatlash so'rovlari kam).

## 6. Qarorlar (tasdiqlangan) va ochiq savollar
**Tasdiqlandi:**
- Auditoriya: **universitet va kollej**.
- 2-bosqichdagi o'yinlar: **Poyga**, **Xazina**, **Qal'a himoyasi**; shuningdek **o'z tezligida (uy vazifasi)** rejimi.
- O'qituvchi tomonida dars bloklash/davomat nazorati yo'q; ro'yxatdan o'tish — email + parol (hozirgi).
**Ochiq:**
1. **Asos kod:** production nusxa (`edufocus-code.tgz`, Desktop'da) kerak. Bu repodagi o'yin moduli to'liq emas: yetishmaydi `server/ai`, billing, `config.ai/billing`, `game_results` jadvali migratsiyasi va serverga ulash. Ularni taxmin bilan yozish o'rniga production kodni olish to'g'riroq (aks holda sizdagi ishlayotgan versiya bilan ziddiyat chiqadi).
2. **Pullik qism:** billing/AI narxi qanday bo'lsin (hozir production kodda bor)? Birinchi versiyada bepul qoldirish mumkin.
