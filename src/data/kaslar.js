import EGZ from './egzersizler.json';

export const EKIPMAN = { barbell: 'Halter', dumbbell: 'Dambıl', 'body weight': 'Vücut ağırlığı', cable: 'Kablo', 'leverage machine': 'Makine', band: 'Direnç bandı', kettlebell: 'Kettlebell', 'ez barbell': 'EZ bar', 'sled machine': 'Makine', weighted: 'Ek ağırlık', assisted: 'Destekli', 'smith machine': 'Smith makinesi', 'wheel roller': 'Karın tekeri' };

const bacak = (e) => e.muscleGroup === 'upper legs';
export const KASLAR = [
  {
    slug: 'gogus', ad: 'Göğüs', gorsel: 'chest', sec: (e) => e.target === 'pectorals',
    ozet: 'Göğüs kası kolu öne ve içe doğru iter. Düz, eğimli ve ters eğimli press ile fly hareketleri kasın farklı bölgelerine ağırlık verir.',
    gorev: 'Göğsün büyük kısmını pectoralis major oluşturur. Üst lifleri köprücük kemiğinden, geri kalanı göğüs kemiğinden ve kaburga kıkırdaklarından başlar; hepsi üst kol kemiğinde birleşir. Bu yüzden kolu vücudun önüne getiren her itiş göğsü çalıştırır.',
    secim: 'Bir itiş ve bir açış hareketi çoğu program için yeterli bir başlangıçtır. İtişte bench press ya da şınav, açışta kablo veya dambıl fly seçebilirsiniz. Triceps ve ön omuz itişlerde zaten yorulur; aynı gün onlara ayıracağınız seti buna göre azaltın.',
    parca: [['Üst göğüs', 'Eğimli sehpada yapılan press ve fly hareketlerinde daha çok yük alır.'], ['Orta göğüs', 'Düz bench press, şınav ve makine press bu bölgenin temel hareketleridir.'], ['Alt göğüs', 'Ters eğimli press, dip ve aşağı doğru çekilen kablo hareketleri öne çıkar.']],
    komsu: ['arka-kol', 'omuz', 'sirt'], yazi: ['bench-press-kac-kilo-ile-baslanmali', 'progressive-overload-nedir'],
  },
  {
    slug: 'sirt', ad: 'Sırt', gorsel: 'back', sec: (e) => e.muscleGroup === 'back' && e.target !== 'traps',
    ozet: 'Sırt antrenmanı iki temel çekişten oluşur: yukarıdan aşağıya çekiş sırtı genişletir, önden geriye çekiş kürek kemiklerinin arasını çalıştırır.',
    gorev: 'Sırtın en geniş kası latissimus dorsi, kolu yukarıdan aşağıya ve geriye çeker. Kürek kemiklerinin arasındaki kaslar omuzları geriye toplar. Omurga boyunca uzanan doğrultucu kaslar ise gövdeyi dik tutar; deadlift sırasında en çok onlar zorlanır.',
    secim: 'Her sırt gününe bir dikey, bir yatay çekiş koyun. Barfiks henüz zorsa bantlı barfiks ya da lat pulldown aynı yönde çalışır. Çekişlerde pazu ve ön kol da yorulur, kavrama sizi erken bırakıyorsa ağır setleri antrenmanın başına alın.',
    parca: [['Kanat (lat)', 'Barfiks ve pulldown gibi dikey çekişlerin ana kası.'], ['Üst sırt', 'Row hareketlerinde kürek kemikleri birbirine yaklaşırken çalışır.'], ['Bel', 'Deadlift ve gövdeyi doğrultan hareketlerde yük alır.'], ['Rotator manşet', 'Omuz eklemini yerinde tutan küçük kaslar. Hafif ağırlıkla dış ve iç rotasyon yapılır.']],
    komsu: ['pazu', 'boyun-trapez', 'gogus'], yazi: ['split-mi-full-body-mi', 'kas-gruplari-kac-gun-dinlenmeli'],
  },
  {
    slug: 'omuz', ad: 'Omuz', gorsel: 'delts', sec: (e) => e.target === 'delts',
    ozet: 'Omuz kası ön, yan ve arka olmak üzere üç bölümden oluşur. Press önü, yana açış yanı, face pull ve ters fly arkayı çalıştırır.',
    gorev: 'Deltoid, omuz eklemini bir apolet gibi sarar. Ön bölüm kolu öne, orta bölüm yana, arka bölüm geriye taşır. Tek bir hareket üçüne birden eşit yük bindirmez, bu yüzden omuz günü genellikle birden fazla açıdan kurulur.',
    secim: 'Bench press yapan biri ön omzunu zaten çalıştırıyor. Bu durumda ek setleri yan ve arka omza ayırmak daha dengeli olur. Yana açışlarda ağırlığı değil kontrolü büyütün: kolu savurmadan kaldırabildiğiniz kilo doğru kilodur.',
    parca: [['Ön omuz', 'Omuz press, Arnold press ve ön kaldırış.'], ['Yan omuz', 'Lateral raise ve dik çekiş.'], ['Arka omuz', 'Face pull ve arka omuz fly.']],
    komsu: ['gogus', 'arka-kol', 'boyun-trapez'], yazi: ['set-arasi-dinlenme-suresi', 'haftada-kac-gun-antrenman'],
  },
  {
    slug: 'pazu', ad: 'Pazu', gorsel: 'biceps', sec: (e) => e.target === 'biceps',
    ozet: 'Pazu dirseği büker ve avuç içini yukarı çevirir. Curl çeşitleri dirseği bükerken elin tutuşunu değiştirerek yükün yerini kaydırır.',
    gorev: 'Biceps brachii iki başlı bir kastır ve hem omuz hem dirsek ekleminden geçer. Altındaki brachialis yalnız dirseği büker. Avuç içiniz birbirine bakarken yaptığınız hammer curl, yükün daha büyük kısmını brachialis ve ön kola verir.',
    secim: 'Sırt gününde her row ve barfiks pazuyu da çalıştırır. Bu setleri haftalık hesabınıza katın, sonra eksik kalanı bir ya da iki curl çeşidiyle tamamlayın. Gövdenizi sallamaya başladığınız tekrar, setin bittiği tekrardır.',
    parca: [['Uzun baş', 'Kol gövdenin gerisindeyken, örneğin incline curl sırasında gerilir.'], ['Kısa baş', 'Kol gövdenin önündeyken, örneğin preacher curl sırasında daha çok çalışır.'], ['Brachialis', 'Hammer curl ve ters curl ile öne çıkar.']],
    komsu: ['arka-kol', 'on-kol', 'sirt'], yazi: ['progressive-overload-nedir', 'set-arasi-dinlenme-suresi'],
  },
  {
    slug: 'arka-kol', ad: 'Arka kol', gorsel: 'triceps', sec: (e) => e.target === 'triceps',
    ozet: 'Arka kol (triceps) dirseği açar. Pushdown, baş üstü extension ve dip hareketleri üç başını farklı açılardan yükler.',
    gorev: 'Triceps, adından anlaşıldığı gibi üç başlıdır. Üçü de dirseği açar. Uzun baş kürek kemiğinden başladığı için omuz ekleminden de geçer; kollar baş üstündeyken bu baş daha çok gerilir.',
    secim: 'Bir pushdown ve bir baş üstü hareket üç başı da çalıştırmak için iyi bir ikilidir. Bench press ve omuz press triceps için de iştir. İtiş gününün sonunda gücünüz düşüyorsa sorun ağırlık değil, sıradır.',
    parca: [['Uzun baş', 'Kollar baş üstündeyken yapılan extension hareketleri.'], ['Yan baş', 'Kablo pushdown ve dar tutuş itişler.'], ['İç baş', 'Dirseğin açıldığı bütün hareketlerde çalışır.']],
    komsu: ['pazu', 'gogus', 'omuz'], yazi: ['bench-press-kac-kilo-ile-baslanmali', 'split-mi-full-body-mi'],
  },
  {
    slug: 'on-kol', ad: 'Ön kol', gorsel: 'forearm', sec: (e) => e.muscleGroup === 'lower arms',
    ozet: 'Ön kol kasları bileği büker, açar, çevirir ve barı elinizde tutar. Bilek curl ve taşıma hareketleri kavramayı güçlendirir.',
    gorev: 'Ön kolun avuç tarafındaki kaslar bileği ve parmakları büker, sırt tarafındakiler açar. Avuç içini yukarı ve aşağı çeviren kaslar da buradadır. Deadlift ya da barfikste elinizin açılması çoğu zaman bu kasların yorulduğunu gösterir.',
    secim: 'Ön kol zaten her çekişte çalışır. Ayrı hareket ekleyecekseniz antrenmanın sonuna bırakın, yoksa kavramanız sırt setlerinizi kısaltır. Küçük kaslarda küçük artışlar yapın: bir üst dambıla geçmeden önce tekrarı artırın.',
    parca: [['Bükücüler', 'Bilek curl ve parmak curl.'], ['Açıcılar', 'Ters bilek curl ve ters curl.'], ['Çeviriciler', 'Yatarak pronasyon ve supinasyon.']],
    komsu: ['pazu', 'sirt', 'boyun-trapez'], yazi: ['progressive-overload-nedir', 'kas-gruplari-kac-gun-dinlenmeli'],
  },
  {
    slug: 'karin', ad: 'Karın', gorsel: 'abs', sec: (e) => e.target === 'abs',
    ozet: 'Karın kasları gövdeyi öne büker, yana eğer, döndürür ve sabit tutar. Mekik, bacak kaldırma, plank ve dönüş hareketleri birbirini tamamlar.',
    gorev: 'Önde boydan boya uzanan rectus abdominis gövdeyi öne büker. Yanlardaki oblik kaslar gövdeyi döndürür ve yana eğer. En içteki transversus abdominis ise karnı bir kuşak gibi sıkar ve squat gibi hareketlerde gövdeyi sabitler.',
    secim: 'Bir bükme, bir sabit durma ve bir dönüş hareketi seçin. Karın da diğer kaslar gibi zamanla artan yük ister: tekrar sayısı çok yükseldiyse kablo mekik ya da ağırlıklı plank gibi yüklenebilen bir harekete geçin.',
    parca: [['Düz karın', 'Mekik, kablo mekik ve asılı bacak kaldırma.'], ['Yan karın', 'Rus bükmesi, bisiklet mekik ve yana eğilme.'], ['Derin karın', 'Plank ve dead bug gibi gövdeyi sabit tutan hareketler.']],
    komsu: ['kalca', 'sirt', 'on-bacak'], yazi: ['haftada-kac-gun-antrenman', 'progressive-overload-nedir'],
  },
  {
    slug: 'kalca', ad: 'Kalça', gorsel: 'glutes', sec: (e) => ['glutes', 'abductors', 'adductors', 'hip flexors'].includes(e.target),
    ozet: 'Kalça kasları bacağı geriye iter ve yana açar. Hip thrust, squat, lunge ve Romanya deadlift bu bölgenin temel hareketleridir.',
    gorev: 'Gluteus maximus kalçayı geriye doğru açar; yerden kalkarken, merdiven çıkarken ve squat’tan doğrulurken çalışır. Daha küçük olan gluteus medius bacağı yana açar ve tek ayak üzerindeyken leğen kemiğini düz tutar. İç bacak kasları ise bacağı içe toplar.',
    secim: 'Bir squat ya da lunge çeşidi ile bir kalça açma hareketi, örneğin hip thrust veya Romanya deadlift, iyi bir temeldir. Yan kalça için abduction makinesi kullanılabilir. İki bacak arasında güç farkı varsa tek bacak hareketleri farkı görünür kılar.',
    parca: [['Büyük kalça', 'Hip thrust, squat, lunge ve deadlift çeşitleri.'], ['Yan kalça', 'Hip abduction hareketi.'], ['İç bacak', 'Hip adduction hareketi ve geniş duruşlu sumo deadlift.'], ['Kalça bükücüler', 'Asılı ya da oturarak bacak kaldırma.']],
    komsu: ['on-bacak', 'arka-bacak', 'karin'], yazi: ['split-mi-full-body-mi', 'haftada-kac-gun-antrenman'],
  },
  {
    slug: 'on-bacak', ad: 'Ön bacak', gorsel: 'quads', sec: (e) => bacak(e) && (e.target === 'quads' || (e.secondaryMuscles || []).includes('quads')), ana: (e) => e.target === 'quads',
    ozet: 'Ön bacak (quadriceps) dizi açar. Squat, leg press ve lunge kalçayla birlikte, leg extension ise yalnız ön bacağı çalıştırır.',
    gorev: 'Quadriceps dört ayrı kasın ortak adıdır ve dördü de dizi açar. İçlerinden rectus femoris kalça ekleminden de geçtiği için bacağı öne kaldırmaya yardım eder. Diziniz ne kadar çok bükülürse ön bacağın payı o kadar artar.',
    secim: 'Antrenmanın başına squat, front squat ya da leg press gibi çok eklemli bir hareket koyun, ardından leg extension ile bitirin. Aşağıdaki listede kalçanın ana kas olduğu hareketler de var; ön bacak o hareketlerde birlikte çalışır.',
    parca: [['Diz açma', 'Leg extension, ön bacağı tek başına yükler.'], ['Çömelme', 'Squat, front squat ve goblet squat.'], ['Tek bacak', 'Lunge ve Bulgar squat.']],
    komsu: ['arka-bacak', 'kalca', 'baldir'], yazi: ['progressive-overload-nedir', 'split-mi-full-body-mi'],
  },
  {
    slug: 'arka-bacak', ad: 'Arka bacak', gorsel: 'hamstring', sec: (e) => bacak(e) && (e.target === 'hamstrings' || (e.secondaryMuscles || []).includes('hamstrings')) && e.target !== 'quads', ana: (e) => e.target === 'hamstrings',
    ozet: 'Arka bacak (hamstring) dizi büker ve kalçayı açar. Leg curl ilk görevi, Romanya deadlift ikinci görevi çalıştırır.',
    gorev: 'Hamstring grubu üç kastan oluşur ve büyük bölümü hem kalça hem diz ekleminden geçer. Bu yüzden iki ayrı işi vardır: topuğu kalçaya çekmek ve öne eğilmiş gövdeyi doğrultmak. Tek hareketle ikisini birden tam çalıştırmak zordur.',
    secim: 'Bir diz bükme ve bir kalçadan eğilme hareketi seçin. Romanya deadlift’te amaç yere değmek değil, arka bacağın gerildiğini hissettiğiniz yere kadar inmektir. Sırtınız yuvarlanıyorsa kiloyu düşürün, hareket boyunu kısaltın.',
    parca: [['Diz bükme', 'Leg curl.'], ['Kalça açma', 'Romanya deadlift, bantlı deadlift ve kettlebell swing.']],
    komsu: ['on-bacak', 'kalca', 'baldir'], yazi: ['kas-gruplari-kac-gun-dinlenmeli', 'haftada-kac-gun-antrenman'],
  },
  {
    slug: 'baldir', ad: 'Baldır', gorsel: 'calves', sec: (e) => e.muscleGroup === 'lower legs',
    ozet: 'Baldır kası ayak ucunda yükselmenizi sağlar. Diz düzken gastrocnemius, diz bükülüyken soleus daha çok çalışır.',
    gorev: 'Dıştan görünen gastrocnemius diz ekleminden de geçer, altındaki soleus geçmez. Oturarak yapılan baldır kaldırmada diz büküldüğü için yük soleusa kayar. Kaval kemiğinin önündeki tibialis anterior ise ayağı yukarı çeker.',
    secim: 'Ayakta ve oturarak birer hareket iki kası da kapsar. Topuğu tam indirip altta kısa bir an beklemek, yarım tekrarlarla ağır kaldırmaktan daha dürüst bir settir. Tekrarı kaydederken yalnız tam boy tekrarları sayın.',
    parca: [['Gastrocnemius', 'Ayakta baldır kaldırma ve leg press üzerinde baldır itme.'], ['Soleus', 'Oturarak baldır kaldırma.'], ['Tibialis', 'Parmak ucu kaldırma ve ters baldır kaldırma.']],
    komsu: ['arka-bacak', 'on-bacak', 'kalca'], yazi: ['kas-gruplari-kac-gun-dinlenmeli', 'set-arasi-dinlenme-suresi'],
  },
  {
    slug: 'boyun-trapez', ad: 'Boyun ve trapez', gorsel: 'neck', sec: (e) => e.muscleGroup === 'neck' || (e.muscleGroup === 'back' && e.target === 'traps'),
    ozet: 'Trapez omuzları yukarı ve geriye çeker. Shrug ve taşıma hareketleri trapezi çalıştırır, hafif esnemeler boynu rahatlatır.',
    gorev: 'Trapez, ense kökünden sırtın ortasına uzanan geniş bir kastır. Üst lifleri omzu yukarı kaldırır, orta lifleri kürek kemiğini geriye çeker, alt lifleri aşağı indirir. Shrug yalnız üst kısmı çalıştırır; geri kalanı row hareketleriyle gelişir.',
    secim: 'Shrug yaparken omzu döndürmeyin, düz yukarı kaldırıp kontrollü indirin. Farmer’s walk hem trapezi hem kavramayı çalıştırır. Boyun esnemelerini zorlamadan yapın; ağrı, uyuşma ya da baş dönmesi olursa bırakın ve hekime danışın.',
    parca: [['Üst trapez', 'Shrug çeşitleri ve upright row.'], ['Taşıma', 'Farmer’s walk.'], ['Boyun', 'Yana ve öne esneme hareketleri.']],
    komsu: ['sirt', 'omuz', 'on-kol'], yazi: ['set-arasi-dinlenme-suresi', 'split-mi-full-body-mi'],
  },
];

const sira = ['barbell', 'dumbbell', 'cable', 'leverage machine', 'sled machine', 'smith machine', 'body weight'];
export const egzersizler = (k) => EGZ.filter(k.sec).map((e) => ({ id: e.id, ad: e.nametr, en: e.name, ekipman: EKIPMAN[e.equipment] || e.equipment, ana: k.ana ? k.ana(e) : true, adim: e.instructions, s: sira.indexOf(e.equipment) < 0 ? 9 : sira.indexOf(e.equipment) }))
  .sort((a, b) => Number(b.ana) - Number(a.ana) || a.s - b.s);
export const kas = (slug) => KASLAR.find((k) => k.slug === slug);
export const TOPLAM = EGZ.length;
