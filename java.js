

const elLength   = document.getElementById("length");    // حقل الطول
const elCount    = document.getElementById("count");      // حقل عدد كلمات المرور
const elLower    = document.getElementById("lower");      // checkbox حروف صغيرة
const elUpper    = document.getElementById("upper");      // checkbox حروف كبيرة
const elDigits   = document.getElementById("digits");     // checkbox أرقام
const elSymbols  = document.getElementById("symbols");    // checkbox رموز
const elExclude  = document.getElementById("exclude");    // checkbox استبعاد المتشابهة
const elGenerate = document.getElementById("generate");   // زر التوليد
const elResults  = document.getElementById("results");    // حاوية النتائج
const elCopyAll  = document.getElementById("copyAll");    // زر نسخ الكل


const LOWER   = "abcdefghijklmnopqrstuvwxyz";            // 26 حرف صغير
const UPPER   = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";            // 26 حرف كبير
const DIGITS  = "0123456789";                             // 10 أرقام
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/~`|<>";         // رموز خاصة
const SIMILAR = "O0lI1";


function pick(str) {
  const randomNumber = crypto.getRandomValues(new Uint32Array(1))[0];
  const index = randomNumber % str.length;
  return str[index];
}


function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}


function generatePassword(length, useLower, useUpper, useDigits, useSymbols, excludeSimilar) {


  const pools = [];

  if (useLower)   pools.push(LOWER);
  if (useUpper)   pools.push(UPPER);
  if (useDigits)  pools.push(DIGITS);
  if (useSymbols) pools.push(SYMBOLS);

  if (pools.length === 0) {
    throw new Error("Select at least one character type!");
  }

  // --- استبعاد الأحرف المتشابهة ---

  /*
    إذا فعّل خيار الاستبعاد:
    نفلتر كل pool ونشيل الأحرف الموجودة في SIMILAR

    pools.map(p => ...): تمر على كل pool وترجع نسخة معدّلة

    p.split(""): يحوّل string لـ array من أحرف
      مثال: "abc" → ["a", "b", "c"]

    .filter(c => !SIMILAR.includes(c)):
      يبقي فقط الأحرف الغير موجودة في SIMILAR
      includes(c): هل c موجود في SIMILAR؟
      !: ننفي (نبقي اللي مش موجود)

    .join(""): يرجع المصفوفة لـ string
      مثال: ["a", "b"] → "ab"
  */
  let finalPools = pools;

  if (excludeSimilar) {
    finalPools = pools.map(p =>
      p.split("").filter(c => !SIMILAR.includes(c)).join("")
    );
  }

  // --- ضمان حرف واحد من كل نوع ---

  /*
    out: مصفوفة ستحتوي أحرف كلمة المرور

    finalPools.map(p => pick(p)):
      من كل pool، نختار حرف عشوائي واحد
      هذا يضمن إن كلمة المرور تحتوي كل الأنواع المختارة

    مثال: إذا اختار lower + upper + digits
    out = ["g", "M", "7"] (3 أحرف مضمونة)
  */
  const out = finalPools.map(p => pick(p));

  // --- تجميع كل الأحرف المسموحة ---

  /*
    all: string واحد يحتوي كل الأحرف من كل المجموعات
    finalPools.join(""): يدمج كل الـ strings

    مثال: ["abc", "123"] → "abc123"
  */
  const all = finalPools.join("");

  // --- إكمال باقي الطول ---

  /*
    while (out.length < length):
      طالما عدد الأحرف أقل من الطول المطلوب
      أضف حرف عشوائي من all

    هذا يكمّل كلمة المرور للطول المطلوب
  */
  while (out.length < length) {
    out.push(pick(all));
  }

  // --- خلط الأحرف ---

  /*
    shuffle(out): نخلط المصفوفة
    بدون خلط، أول 3-4 أحرف ستكون دائماً
    (حرف صغير، حرف كبير، رقم، رمز) بالترتيب
    الخلط يزيل هذا النمط المتوقع
  */
  shuffle(out);

  // --- إرجاع النتيجة ---

  /*
    out.join(""): يحوّل المصفوفة لـ string
    مثال: ["a", "3", "Z", "!"] → "a3Z!"
  */
  return out.join("");
}

// ========================================
// 6) دالة قياس قوة كلمة المرور
// ========================================

/*
  strengthInfo(pw): تحلل كلمة المرور وترجع معلومات القوة

  Parameters: pw = كلمة المرور (string)

  Returns: object { label, cssClass }
    label: نص يوصف القوة ("Weak", "Medium", "Strong")
    cssClass: كلاس CSS لتلوين الشارة
*/
function strengthInfo(pw) {

  /*
    score: نقاط القوة (نبدأ من 0)
    كل معيار يتحقق يزيد نقطة
  */
  let score = 0;

  /*
    pw.length >= 12: إذا الطول 12 أو أكثر = نقطة
    الطول عامل مهم جداً بالأمان
  */
  if (pw.length >= 12) score++;

  /*
    pw.length >= 16: إذا الطول 16 أو أكثر = نقطة إضافية
  */
  if (pw.length >= 16) score++;

  /*
    /[a-z]/.test(pw): regex يفحص إذا فيه حرف صغير
    test(): ترجع true أو false
  */
  if (/[a-z]/.test(pw)) score++;

  /*
    /[A-Z]/: حرف كبير
  */
  if (/[A-Z]/.test(pw)) score++;

  /*
    /[0-9]/: رقم
  */
  if (/[0-9]/.test(pw)) score++;

  /*
    /[^a-zA-Z0-9]/: أي حرف ليس حرف أو رقم (= رمز)
    ^ داخل []: يعني "ليس" (negation)
  */
  if (/[^a-zA-Z0-9]/.test(pw)) score++;

  /*
    بناءً على المجموع (0-6):
    0-2: ضعيفة
    3-4: متوسطة  
    5-6: قوية
  */
  if (score <= 2) return { label: "Weak",   cssClass: "weak"   };
  if (score <= 4) return { label: "Medium", cssClass: "medium" };
  return              { label: "Strong", cssClass: "strong" };
}

// ========================================
// 7) دالة بناء صف نتيجة واحد (HTML)
// ========================================

/*
  createResultRow(pw): تنشئ عنصر HTML لعرض كلمة مرور واحدة

  Parameters: pw = كلمة المرور (string)
  Returns: HTMLElement (div.result-row)
*/
function createResultRow(pw) {

  /*
    document.createElement("div"): ينشئ عنصر <div> جديد
    لم يُضاف للصفحة بعد، فقط موجود بالذاكرة
  */
  const row = document.createElement("div");

  /*
    className: يعيّن كلاس CSS
  */
  row.className = "result-row";

  // --- عنصر كلمة المرور ---
  const code = document.createElement("code");

  /*
    textContent: يعيّن النص داخل العنصر
    أفضل من innerHTML لأنه لا يفسّر HTML (أمان)
  */
  code.textContent = pw;

  // --- شارة القوة ---
  const info = strengthInfo(pw);
  const badge = document.createElement("span");

  /*
    `strength ${info.cssClass}`:
    Template literal (backticks)
    ${}: يدرج قيمة متغير داخل النص
    النتيجة مثلاً: "strength strong"
  */
  badge.className = `strength ${info.cssClass}`;
  badge.textContent = info.label;

  // --- زر النسخ ---
  const btn = document.createElement("button");
  btn.className = "btn-copy";
  btn.textContent = "Copy";

  /*
    addEventListener("click", async () => {...}):
    يربط حدث "الضغط" بدالة
    async: لأن clipboard.writeText ترجع Promise

    navigator.clipboard.writeText(pw):
    Web API لنسخ نص للحافظة (clipboard)
    ترجع Promise (نستخدم await لانتظارها)

    بعد النسخ:
    - نغيّر نص الزر لـ "Copied!"
    - بعد 1000ms (ثانية) نرجعه لـ "Copy"
    
    setTimeout(callback, ms):
    ينفذ الـ callback بعد ms ميلي ثانية
  */
  btn.addEventListener("click", async () => {
    await navigator.clipboard.writeText(pw);
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = "Copy"; }, 1000);
  });

  // --- تجميع العناصر ---
  /*
    append(): يضيف عناصر أبناء داخل العنصر
    الترتيب: code (كلمة المرور) | badge (القوة) | btn (نسخ)
  */
  row.append(code, badge, btn);

  return row;
}

// ========================================
// 8) الحدث الرئيسي: زر التوليد
// ========================================

/*
  addEventListener("click", () => {...}):
  عند الضغط على زر Generate، تنفّذ هذه الدالة
*/
elGenerate.addEventListener("click", () => {

  // --- قراءة الإعدادات من الحقول ---

  /*
    parseInt(string, 10): يحوّل نص لرقم صحيح
    10: النظام العشري (base 10)
    || 16: إذا فشل التحويل (NaN)، استخدم 16 كافتراضي

    .value: قيمة حقل الإدخال (دائماً string)
  */
  const length  = parseInt(elLength.value, 10) || 16;
  const count   = parseInt(elCount.value, 10)  || 1;

  /*
    .checked: قيمة checkbox (true = مفعّل، false = غير مفعّل)
  */
  const lower   = elLower.checked;
  const upper   = elUpper.checked;
  const digits  = elDigits.checked;
  const symbols = elSymbols.checked;
  const exclude = elExclude.checked;

  // --- تنظيف النتائج السابقة ---

  /*
    innerHTML = "": يمسح كل المحتوى داخل العنصر
  */
  elResults.innerHTML = "";

  // --- مصفوفة لتخزين كل كلمات المرور (للنسخ الجماعي) ---
  const allPasswords = [];

  // --- حلقة التوليد ---

  /*
    try...catch: نحاول تنفيذ الكود
    إذا صار خطأ (throw Error)، نمسكه في catch
    ونعرض رسالة للمستخدم بدل ما البرنامج يتوقف

    for (let i = 0; i < count; i++):
    نكرر التوليد بعدد count مرة
  */
  try {
    for (let i = 0; i < count; i++) {

      // نولّد كلمة مرور واحدة
      const pw = generatePassword(length, lower, upper, digits, symbols, exclude);

      // نخزّنها بالمصفوفة
      allPasswords.push(pw);

      // ننشئ صف عرض ونضيفه للنتائج
      /*
        appendChild(element): يضيف عنصر كابن أخير
        الفرق عن append: يقبل عنصر واحد فقط (وليس نصوص)
      */
      elResults.appendChild(createResultRow(pw));
    }

    // --- إظهار زر "نسخ الكل" ---

    /*
      hidden = false: يُظهر العنصر
      hidden = true: يخفيه
    */
    elCopyAll.hidden = false;

    // --- ربط زر نسخ الكل ---

    /*
      onclick: طريقة أخرى لربط حدث الضغط
      الفرق عن addEventListener: يستبدل أي حدث سابق

      allPasswords.join("\n"):
      يدمج كل كلمات المرور بفاصل سطر جديد
      مثال: ["abc", "xyz"] → "abc\nxyz"
      \n: رمز السطر الجديد (new line)
    */
    elCopyAll.onclick = async () => {
      await navigator.clipboard.writeText(allPasswords.join("\n"));
      elCopyAll.textContent = "✅ All Copied!";
      setTimeout(() => { elCopyAll.textContent = "📋 Copy All"; }, 1200);
    };

  } catch (err) {
    /*
      alert(): نافذة تنبيه للمستخدم
      err.message: نص رسالة الخطأ
    */
    alert(err.message);
  }
});