const express = require("express");
require("dotenv").config();

const app = express();
app.use(express.json({ limit: "20mb" }));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.FASHN_API_KEY;

const html = String.raw`<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>TRYLOOK AI</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#10101b;color:white;font-family:Arial,sans-serif}
main{max-width:520px;margin:auto;padding:20px}
.logo{text-align:center;font-size:38px;font-weight:900;margin:28px}
.logo span{color:#b58aff}
.card{background:#202033;padding:22px;border-radius:22px;margin:18px 0}
h1,h2{text-align:center}
p{text-align:center;color:#c9c9d9;line-height:1.6}
button,.upload{display:block;width:100%;padding:16px;margin-top:15px;border:0;border-radius:13px;background:#b58aff;color:#171020;font-weight:bold;font-size:17px;cursor:pointer;text-align:center}
button:disabled{opacity:.5}
select{width:100%;padding:15px;border-radius:12px;font-size:16px}
input[type=file]{display:none}
.preview{display:none;width:100%;max-height:350px;object-fit:contain;margin-top:15px;border-radius:14px;background:#111}
.price{text-align:center;font-size:38px;color:#c9a8ff;font-weight:bold}
.hidden{display:none}
#status{text-align:center;color:#d7c1ff;margin-top:18px;white-space:pre-wrap}
#result{width:100%;border-radius:15px;margin-top:15px}
.note{font-size:12px;color:#aaa}
</style>
</head>
<body>
<main>
<div class="logo">TRY<span>LOOK</span> AI</div>

<section id="languagePage" class="card">
<h1>ברוכים הבאים ל-TRYLOOK</h1>
<p>בחרו שפה</p>
<select id="language">
<option value="he">עברית</option>
<option value="en">English</option>
<option value="ar">العربية</option>
<option value="fr">Français</option>
<option value="es">Español</option>
<option value="de">Deutsch</option>
<option value="it">Italiano</option>
<option value="ru">Русский</option>
<option value="ja">日本語</option>
<option value="zh">中文</option>
</select>
<button id="languageNext">המשך</button>
</section>

<section id="subscriptionPage" class="card hidden">
<h1 id="subTitle">TRYLOOK Premium</h1>
<p id="subDescription">מדידת בגדים וירטואלית בעזרת בינה מלאכותית</p>
<div class="price">10 ₪ <small>/ חודש</small></div>
<p id="demoText">מחיר הדגמה בלבד. אין חיוב אמיתי.</p>
<button id="subNext">המשך להתנסות</button>
</section>

<section id="personPage" class="card hidden">
<h2 id="personTitle">שלב 1: צלם תמונה שלך</h2>
<p id="personDescription">בחר תמונה ברורה שבה רואים את פלג הגוף העליון.</p>
<label class="upload" for="personFile" id="personLabel">📸 צלם או בחר תמונה שלך</label>
<input id="personFile" type="file" accept="image/*" capture="user">
<img id="personPreview" class="preview" alt="התמונה שלך">
<button id="personNext" disabled>המשך</button>
</section>

<section id="clothesPage" class="card hidden">
<h2 id="clothesTitle">שלב 2: בחר חולצה</h2>
<p id="clothesDescription">צלם או העלה תמונה של החולצה.</p>
<label class="upload" for="clothesFile" id="clothesLabel">👕 צלם או בחר חולצה</label>
<input id="clothesFile" type="file" accept="image/*" capture="environment">
<img id="clothesPreview" class="preview" alt="תמונת החולצה">
<button id="tryButton" disabled>✨ הלבש אותי עם AI</button>
<div id="status"></div>
</section>

<section id="resultPage" class="card hidden">
<h2 id="resultTitle">התוצאה שלך!</h2>
<p id="resultDescription">כך הבגד נראה עליך.</p>
<img id="result" alt="תוצאת המדידה">
<button id="againButton">נסה חולצה אחרת</button>
</section>

<p class="note" id="privacy">
התמונות נשלחות לשירות AI חיצוני לצורך יצירת התוצאה.
יש להעלות תמונות רק באישור הורה או אפוטרופוס.
</p>
</main>

<script>
const $ = id => document.getElementById(id);

const texts = {
he:{
dir:"rtl",next:"המשך",sub:"TRYLOOK Premium",
subDesc:"מדידת בגדים וירטואלית בעזרת בינה מלאכותית",
demo:"מחיר הדגמה בלבד. אין חיוב אמיתי.",
person:"שלב 1: צלם תמונה שלך",
personDesc:"בחר תמונה ברורה שבה רואים את פלג הגוף העליון.",
personLabel:"📸 צלם או בחר תמונה שלך",
clothes:"שלב 2: בחר חולצה",
clothesDesc:"צלם או העלה תמונה של החולצה.",
clothesLabel:"👕 צלם או בחר חולצה",
try:"✨ הלבש אותי עם AI",result:"התוצאה שלך!",
resultDesc:"כך הבגד נראה עליך.",again:"נסה חולצה אחרת",
working:"ה-AI יוצר את התמונה. אנא המתן...",
error:"אירעה שגיאה. נסה שוב.",
privacy:"התמונות נשלחות לשירות AI חיצוני. יש להעלות תמונות רק באישור הורה או אפוטרופוס."
},
en:{
dir:"ltr",next:"Continue",sub:"TRYLOOK Premium",
subDesc:"Virtual clothing try-on powered by AI",
demo:"Demo price only. No real payment.",
person:"Step 1: Choose your photo",
personDesc:"Choose a clear upper-body photo.",
personLabel:"📸 Take or choose your photo",
clothes:"Step 2: Choose a shirt",
clothesDesc:"Take or upload a shirt photo.",
clothesLabel:"👕 Take or choose a shirt",
try:"✨ Try it on with AI",result:"Your result!",
resultDesc:"Your virtual outfit.",again:"Try another shirt",
working:"AI is creating your image. Please wait...",
error:"Something went wrong. Try again.",
privacy:"Photos are sent to an external AI service. Upload only with a parent or guardian's permission."
},
ar:{
dir:"rtl",next:"متابعة",sub:"TRYLOOK Premium",
subDesc:"تجربة الملابس افتراضيًا بالذكاء الاصطناعي",
demo:"سعر تجريبي فقط. لا يوجد دفع حقيقي.",
person:"الخطوة 1: اختر صورتك",
personDesc:"اختر صورة واضحة للجزء العلوي من جسمك.",
personLabel:"📸 التقط أو اختر صورتك",
clothes:"الخطوة 2: اختر قميصًا",
clothesDesc:"التقط أو ارفع صورة القميص.",
clothesLabel:"👕 التقط أو اختر قميصًا",
try:"✨ جرب بالذكاء الاصطناعي",result:"نتيجتك!",
resultDesc:"الملابس عليك.",again:"جرب قميصًا آخر",
working:"يتم إنشاء الصورة...",
error:"حدث خطأ. حاول مرة أخرى.",
privacy:"تُرسل الصور إلى خدمة ذكاء اصطناعي خارجية. اطلب إذن ولي الأمر."
},
fr:{
dir:"ltr",next:"Continuer",sub:"TRYLOOK Premium",
subDesc:"Essayage virtuel avec l'IA",
demo:"Prix de démonstration. Aucun paiement réel.",
person:"Étape 1 : Choisissez votre photo",
personDesc:"Choisissez une photo claire du haut du corps.",
personLabel:"📸 Prendre ou choisir une photo",
clothes:"Étape 2 : Choisissez un haut",
clothesDesc:"Prenez ou importez une photo.",
clothesLabel:"👕 Choisir un vêtement",
try:"✨ Essayer avec l'IA",result:"Votre résultat !",
resultDesc:"Votre tenue virtuelle.",again:"Essayer un autre vêtement",
working:"L'IA crée votre image...",
error:"Une erreur est survenue.",
privacy:"Les photos sont envoyées à un service d'IA externe. Demandez l'autorisation d'un parent."
},
es:{
dir:"ltr",next:"Continuar",sub:"TRYLOOK Premium",
subDesc:"Prueba virtual de ropa con IA",
demo:"Precio de demostración. Sin pago real.",
person:"Paso 1: Elige tu foto",
personDesc:"Elige una foto clara de la parte superior del cuerpo.",
personLabel:"📸 Elegir foto",
clothes:"Paso 2: Elige una camiseta",
clothesDesc:"Toma o sube una foto.",
clothesLabel:"👕 Elegir camiseta",
try:"✨ Probar con IA",result:"¡Tu resultado!",
resultDesc:"Tu ropa virtual.",again:"Probar otra camiseta",
working:"La IA está creando tu imagen...",
error:"Ha ocurrido un error.",
privacy:"Las fotos se envían a un servicio externo de IA. Pide permiso a un adulto."
},
de:{
dir:"ltr",next:"Weiter",sub:"TRYLOOK Premium",
subDesc:"Virtuelle Anprobe mit KI",
demo:"Demo-Preis. Keine echte Zahlung.",
person:"Schritt 1: Foto auswählen",
personDesc:"Wähle ein klares Oberkörperfoto.",
personLabel:"📸 Foto auswählen",
clothes:"Schritt 2: Shirt auswählen",
clothesDesc:"Nimm ein Foto auf oder lade es hoch.",
clothesLabel:"👕 Shirt auswählen",
try:"✨ Mit KI anprobieren",result:"Dein Ergebnis!",
resultDesc:"Dein virtuelles Outfit.",again:"Anderes Shirt probieren",
working:"Die KI erstellt dein Bild...",
error:"Ein Fehler ist aufgetreten.",
privacy:"Fotos werden an einen externen KI-Dienst gesendet. Bitte frage einen Erziehungsberechtigten."
},
it:{
dir:"ltr",next:"Continua",sub:"TRYLOOK Premium",
subDesc:"Prova virtuale dei vestiti con IA",
demo:"Prezzo demo. Nessun pagamento reale.",
person:"Passaggio 1: Scegli la tua foto",
personDesc:"Scegli una foto chiara della parte superiore del corpo.",
personLabel:"📸 Scegli una foto",
clothes:"Passaggio 2: Scegli una maglietta",
clothesDesc:"Scatta o carica una foto.",
clothesLabel:"👕 Scegli una maglietta",
try:"✨ Prova con IA",result:"Il tuo risultato!",
resultDesc:"Il tuo outfit virtuale.",again:"Prova un'altra maglietta",
working:"L'IA sta creando l'immagine...",
error:"Si è verificato un errore.",
privacy:"Le foto vengono inviate a un servizio IA esterno. Chiedi il permesso a un genitore."
},
ru:{
dir:"ltr",next:"Продолжить",sub:"TRYLOOK Premium",
subDesc:"Виртуальная примерка одежды с ИИ",
demo:"Демонстрационная цена. Без оплаты.",
person:"Шаг 1: Выберите фото",
personDesc:"Выберите чёткое фото верхней части тела.",
personLabel:"📸 Выбрать фото",
clothes:"Шаг 2: Выберите футболку",
clothesDesc:"Сделайте или загрузите фото.",
clothesLabel:"👕 Выбрать футболку",
try:"✨ Примерить с ИИ",result:"Ваш результат!",
resultDesc:"Ваш виртуальный образ.",again:"Другая футболка",
working:"ИИ создаёт изображение...",
error:"Произошла ошибка.",
privacy:"Фото отправляются внешнему ИИ-сервису. Сначала получите разрешение родителя."
},
ja:{
dir:"ltr",next:"続ける",sub:"TRYLOOK Premium",
subDesc:"AIによるバーチャル試着",
demo:"デモ価格です。実際の支払いはありません。",
person:"ステップ1：写真を選ぶ",
personDesc:"上半身がはっきり写った写真を選んでください。",
personLabel:"📸 写真を選ぶ",
clothes:"ステップ2：シャツを選ぶ",
clothesDesc:"シャツの写真を撮るかアップロード。",
clothesLabel:"👕 シャツを選ぶ",
try:"✨ AIで試着",result:"結果！",
resultDesc:"バーチャル試着の結果。",again:"別のシャツを試す",
working:"AIが画像を作成しています...",
error:"エラーが発生しました。",
privacy:"写真は外部AIサービスに送信されます。保護者の許可を得てください。"
},
zh:{
dir:"ltr",next:"继续",sub:"TRYLOOK Premium",
subDesc:"使用人工智能虚拟试穿衣服",
demo:"演示价格，不会真实扣款。",
person:"第一步：选择你的照片",
personDesc:"请选择一张清晰的上半身照片。",
personLabel:"📸 选择照片",
clothes:"第二步：选择衬衫",
clothesDesc:"拍摄或上传衬衫照片。",
clothesLabel:"👕 选择衬衫",
try:"✨ 使用AI试穿",result:"你的结果！",
resultDesc:"你的虚拟穿搭。",again:"试穿另一件",
working:"AI正在生成图片...",
error:"发生错误，请重试。",
privacy:"照片会发送到外部AI服务。请先获得家长许可。"
}
};

let language = "he";
let personImage = "";
let clothesImage = "";

function show(id){
  document.querySelectorAll("section").forEach(s=>s.classList.add("hidden"));
  $(id).classList.remove("hidden");
}

function setText(id,value){$(id).textContent=value;}

$("languageNext").onclick=()=>{
  language=$("language").value;
  const t=texts[language];
  document.documentElement.lang=language;
  document.documentElement.dir=t.dir;
  setText("languageNext",t.next);
  setText("subTitle",t.sub);
  setText("subDescription",t.subDesc);
  setText("demoText",t.demo);
  setText("subNext",t.next);
  setText("personTitle",t.person);
  setText("personDescription",t.personDesc);
  setText("personLabel",t.personLabel);
  setText("personNext",t.next);
  setText("clothesTitle",t.clothes);
  setText("clothesDescription",t.clothesDesc);
  setText("clothesLabel",t.clothesLabel);
  setText("tryButton",t.try);
  setText("resultTitle",t.result);
  setText("resultDescription",t.resultDesc);
  setText("againButton",t.again);
  setText("privacy",t.privacy);
  show("subscriptionPage");
};

$("subNext").onclick=()=>show("personPage");

function compressImage(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>{
   const img=new Image();
   img.onload=()=>{
    const scale=Math.min(1,1200/Math.max(img.width,img.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.round(img.width*scale);
    canvas.height=Math.round(img.height*scale);
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    resolve(canvas.toDataURL("image/jpeg",0.82));
   };
   img.onerror=reject;
   img.src=reader.result;
  };
  reader.onerror=reject;
  reader.readAsDataURL(file);
 });
}

$("personFile").onchange=async e=>{
 const file=e.target.files[0];
 if(!file)return;
 try{
  personImage=await compressImage(file);
  $("personPreview").src=personImage;
  $("personPreview").style.display="block";
  $("personNext").disabled=false;
 }catch(err){alert("לא הצלחתי לקרוא את התמונה");}
};

$("personNext").onclick=()=>show("clothesPage");

$("clothesFile").onchange=async e=>{
 const file=e.target.files[0];
 if(!file)return;
 try{
  clothesImage=await compressImage(file);
  $("clothesPreview").src=clothesImage;
  $("clothesPreview").style.display="block";
  $("tryButton").disabled=false;
 }catch(err){alert("לא הצלחתי לקרוא את התמונה");}
};

$("tryButton").onclick=async()=>{
 if(!personImage||!clothesImage)return;
 const button=$("tryButton");
 button.disabled=true;
 $("status").textContent=texts[language].working;

 try{
  const response=await fetch("/api/tryon",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({personImage,clothesImage})
  });

  const data=await response.json();
  if(!response.ok||!data.success)throw new Error(data.error||texts[language].error);

  $("result").src=data.imageUrl;
  show("resultPage");
 }catch(error){
  $("status").textContent=error.message||texts[language].error;
 }finally{
  button.disabled=false;
 }
};

$("againButton").onclick=()=>{
 clothesImage="";
 $("clothesFile").value="";
 $("clothesPreview").src="";
 $("clothesPreview").style.display="none";
 $("tryButton").disabled=true;
 $("status").textContent="";
 show("clothesPage");
};
</script>
</body>
</html>`;

app.get("/", (req, res) => {
  res.type("html").send(html);
});

app.post("/api/tryon", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({
        error: "חסר מפתח FASHN_API_KEY בהגדרות השרת."
      });
    }

    const { personImage, clothesImage } = req.body || {};

    const validImage = value =>
      typeof value === "string" &&
      /^data:image\/(jpeg|png|webp);base64,/.test(value);

    if (!validImage(personImage) || !validImage(clothesImage)) {
      return res.status(400).json({
        error: "צריך לבחור תמונה שלך ותמונה של חולצה."
      });
    }

    const startResponse = await fetch("https://api.fashn.ai/v1/run", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model_name: "tryon-max",
        inputs: {
          model_image: personImage,
          product_image: clothesImage,
          prompt: "Put the exact shirt from the product image on the person. Preserve the person's identity, face, pose and background.",
          resolution: "1k",
          generation_mode: "fast",
          output_format: "jpeg"
        }
      })
    });

    const started = await startResponse.json();

    if (!startResponse.ok || !started.id) {
      return res.status(502).json({
        error: started.error || started.detail || "שירות יצירת התמונה לא הצליח להתחיל."
      });
    }

    for (let i = 0; i < 90; i++) {
      await new Promise(resolve => setTimeout(resolve, 2000));

      const statusResponse = await fetch(
        `https://api.fashn.ai/v1/status/${started.id}`,
        {
          headers: { Authorization: `Bearer ${API_KEY}` }
        }
      );

      const result = await statusResponse.json();

      if (!statusResponse.ok) {
        return res.status(502).json({
          error: result.error || "לא הצלחתי לבדוק את מצב יצירת התמונה."
        });
      }

      if (result.status === "completed") {
        const imageUrl = Array.isArray(result.output)
          ? result.output[0]
          : null;

        if (!imageUrl) {
          return res.status(502).json({
            error: "לא התקבלה תמונה מהשירות."
          });
        }

        return res.json({ success: true, imageUrl });
      }

      if (result.status === "failed" || result.status === "canceled") {
        return res.status(502).json({
          error: result.error || "יצירת התמונה נכשלה."
        });
      }
    }

    return res.status(504).json({
      error: "יצירת התמונה ארכה יותר מדי זמן."
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "שגיאת שרת. בדוק את החיבור ונסה שוב."
    });
  }
});

app.listen(PORT, () => {
  console.log(`TRYLOOK פועל: http://localhost:${PORT}`);
});
