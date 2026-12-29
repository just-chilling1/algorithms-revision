LEARN(6, [
['greedy', 'يعني إيه Greedy؟', `
<p>الـ greedy algorithm بياخد دايمًا <b>الاختيار اللي شكله أحسن دلوقتي</b> (<b>locally optimal</b>)، على أمل إنه يوصله لأحسن حل للمشكلة كلها (<b>globally optimal</b>). ومابيرجعش في قراره.</p>
${WHY(`<p>زي ما تكون بتطلع جبل في الضباب، وكل خطوة بتختار الاتجاه اللي بيطلع أكتر. غالبًا هتوصل لقمة، بس ممكن تكون قمة صغيرة مش أعلى واحدة.</p>`)}
<p>بنستخدمه في الـ <b>optimization problems</b>: أي مشكلة المطلوب فيها <b>Min</b> أو <b>Max</b>. زي أكبر ربح، أو أقل تكلفة، أو أقصر طريق.</p>
<h4>المميزات والعيوب</h4>
<ul><li>✔ سهل في التنفيذ.</li><li>✔ محتاج موارد (resources) أقل.</li><li>✔ سريع جدًا.</li><li>✘ مش دايمًا بيوصل للحل الأمثل.</li><li>✘ حتى لو الـ algorithm صح، صعب تثبت <b>ليه</b> هو صح.</li></ul>`, [
{ t: 'مرة بيصيب ومرة بيخيب', src: 'محاضرة 6 + شيت 9 · س3', q: 'عايز أقل عدد عملات. جرب "أكبر عملة الأول" على: عملات $1, 5, 10$ ومبلغ 18، وعملات $1, 3, 4$ ومبلغ 6.', idea: 'نفس القاعدة بالظبط، بس بيانات مختلفة. شوف هل فيه حل أحسن.', steps: ['$18 = 10 + 5 + 1 + 1 + 1$ = 5 عملات. وده فعلًا أحسن حل.', '$6$: الـ greedy ياخد 4، فاضل 2، يبقى $1 + 1$. المجموع 3 عملات.', 'بس $3 + 3 = 6$ بعملتين! الـ greedy خسر.', 'السبب: أول ما خد الـ 4 مبقاش يقدر يرجع في كلامه.'], end: 'ده معنى "do not always yield optimal solutions". ولما الـ greedy يفشل، بنروح للـ Dynamic Programming (شابتر 9).' }]],

['steps', 'الخطوات التلاتة: Candidate → Feasible → Optimal', `
<ol><li><b>Candidate set</b>: اجمع <b>كل</b> الحلول الممكنة.</li><li><b>Feasible set</b>: سيب بس اللي بيحقق <b>الشرط</b> (constraint).</li><li><b>Optimal solution</b>: من اللي فاضل، خد اللي بيحقق <b>الهدف</b> (أقل أو أكبر).</li></ol>
${WARN(`<p>فرّق بين الشرط والهدف: "أقل من 12 ساعة" ده <b>شرط</b>، يا يتحقق يا لأ. "أقل تكلفة" ده <b>هدف</b>، بنقارن بيه.</p>`)}
${CODE(`Greedy(P) {
    (a, N) = FindAllSolution and their count    // candidate set
    For i := 1 to N
        X := Select(a)                          // pick one
        If Feasible(X) then                     // meets the constraint?
            Sol = Sol + X
    End Loop
    Optimal(Sol)                                // best of the feasible
}`)}
<p>الـ $Select$ هي قلب الـ greedy: القاعدة اللي بتختار بيها. لو غلط، الناتج كله غلط.</p>`, [
{ t: 'مثال السلايد: السفر من A لـ B', src: 'محاضرة 6', q: 'عايز تروح من مدينة A لـ B في <b>أقل من 12 ساعة</b> وبـ<b>أقل تكلفة</b>.', idea: 'الشرط = الوقت، والهدف = التكلفة. نمشي بالتلات خطوات.', steps: [TBL(['الخطوة', 'المتبقي'], [['1. Candidate', 'Walking, Bike, Car, Train, Airplane'], ['2. Feasible (< 12 hrs)', 'Train, Airplane'], ['3. Optimal (min cost)', 'Train']]), 'المشي والعجلة والعربية طلعوا من السباق لأنهم أبطأ من 12 ساعة، <b>حتى لو أرخص</b>.', 'القطر أرخص من الطيارة، يبقى هو الـ optimal.'], end: 'المشي هو الأرخص على الإطلاق، بس مش feasible. الـ optimal دايمًا بيتختار من الـ feasible، مش من كل المرشحين.' },
{ t: 'شراء موبايل', src: 'نوتس محاضرة 6', q: 'معاك 10 آلاف، وعايز أحسن كاميرا. المعروض: X (8 آلاف، 48MP)، وY (12 ألف، 108MP)، وZ (9 آلاف، 64MP). (الأرقام للتوضيح.)', idea: 'حدد مين الشرط ومين الهدف الأول.', steps: ['Candidate: $X, Y, Z$.', 'الشرط: السعر $≤ 10$ آلاف. Feasible: $X, Z$. الـ $Y$ خرج رغم إن كاميرته الأحسن.', 'الهدف: أكبر كاميرا. $64 > 48$ يبقى Optimal هو $Z$.'], end: 'أي مشكلة optimization في الدنيا ينفع تتكتب بالشكل ده: مرشحين، شرط، هدف.' }]],

['frac', 'مشكلة الـ Knapsack', `
<p>عندك شنطة (knapsack) ليها <b>وزن أقصى</b>، ومجموعة عناصر كل واحد له <b>weight</b> و<b>value</b>. اختار اللي تحطه بحيث إن الوزن الكلي $≤$ الحد، والقيمة الكلية <b>أكبر ما يمكن</b>. الاسم جاي من حد معاه شنطة حجمها ثابت ولازم يملاها بأغلى حاجات.</p>
${TBL(['', 'Fractional Knapsack', '0/1 Knapsack'], [['العناصر', 'divisible: ينفع تاخد جزء', 'not divisible: كله أو لأ'], ['مثال', 'دهب بودرة، رز، زيت', 'لابتوب، موبايل'], ['بيتحل بـ', 'Greedy', 'Dynamic Programming'], ['الوقت', 'Θ(n log n)', 'Θ(n·W)'], ['فين', 'هنا', 'شابتر 9']])}
<h4>الخطوات في السلايد</h4>
${CODE(`FracKnapsack(items with weight and value) {
    Step 1: for each item, compute its value / weight ratio
    Step 2: arrange the items in decreasing order of the ratio
    Step 3: start putting items, from the highest ratio
    Step 4: put as many items as you can
            (if the next one does not fit, take a fraction of it)
}`)}
${WHY(`<p>الـ $value / weight$ هو "<b>سعر الكيلو</b>". لو الشنطة محدودة بالوزن، يبقى كل كيلو فيها لازم يكون أغلى كيلو متاح. تبدأ بالأغلى للكيلو، ولما يخلص تروح للي بعده.</p>`)}
<p>وعنصر <b>واحد بس على الأكثر</b> بيتقسم: الأخير اللي مادخلش كله.</p>`, [
{ t: 'أبسط مثال من النوتس', src: 'نوتس محاضرة 6', q: 'شنطة 5 كيلو. عنصر A: وزن 5 وprofit 15. عنصر B: وزن 1 وprofit 5.', idea: 'A شكله أحسن (15 أكبر من 5). بس احسب سعر الكيلو.', steps: ['A: $15/5 = 3$ للكيلو. B: $5/1 = 5$ للكيلو.', 'B الأول: كيلو واحد، profit 5. فاضل 4 كيلو.', 'من A ناخد 4 من 5 كيلو: $15 × 4/5 = 12$.', 'المجموع $5 + 12 = 17$.', 'لو خدنا A كله الأول: 15 بس، والشنطة اتملت.'], end: 'الـ profit الكبير لوحده بيخدع. الـ ratio هو الحكم.' },
{ t: 'عنصر بيتقسم', src: 'شيت 8 · س1', q: 'الشنطة 30، والعناصر (value, weight): $K1(18, 6), K2(50, 10), K3(48, 12), K4(77, 14)$.', idea: 'احسب الـ ratio، رتب، واملا.', steps: ['الـ ratios: $K1 = 3$، $K2 = 5$، $K3 = 4$، $K4 = 5.5$.', 'الترتيب: $K4, K2, K3, K1$.', TBL(['Item', 'الوزن المتاخد', 'فاضل', 'كسبنا', 'المجموع'], [['K4', '14 (كله)', '16', '77', '77'], ['K2', '10 (كله)', '6', '50', '127'], ['K3', '6 من 12', '0', '24', '151'], ['K1', '0', '0', '0', '151']]), '$K3$: ناخد نصه، يعني $48 × 6/12 = 24$.', 'الناتج 151.'], end: 'القانون للجزء: $value × (left / weight)$. واملا العمود "فاضل" أول بأول عشان متغلطش.' },
{ t: 'مسألة تانية بـ pseudocode', src: 'شيت 8 · س2', q: 'الشنطة 20: $P1(28, 7), P2(45, 9), P3(40, 20)$.' + CODE(`FractionalKnapsack(value, weight, n, W)
    for i = 1 to n:  ratio[i] = value[i] / weight[i]
    sort the items by ratio, largest first
    left = W;  total = 0
    for i = 1 to n
        if weight[i] <= left            // whole item fits
            total = total + value[i]
            left  = left - weight[i]
        else                            // take a fraction
            total = total + value[i] * left / weight[i]
            left  = 0
            break                       // the bag is full
    return total`), idea: 'نتتبع الـ pseudocode سطر سطر.', steps: ['الـ ratios: $P1 = 4$، $P2 = 5$، $P3 = 2$. الترتيب $P2, P1, P3$.', '$P2$: $9 ≤ 20$ كله. left = 11، total = 45.', '$P1$: $7 ≤ 11$ كله. left = 4، total = 73.', '$P3$: $20 > 4$ جزء: $40 × 4/20 = 8$. left = 0، total = 81. وبعدين break.', 'الناتج 81، و$P3$ متاخد منه $1/5$.'], end: 'الوقت: الـ ratios $Θ(n)$، والـ sort $Θ(n log n)$، والمرور $Θ(n)$. المجموع $Θ(n log n)$، والـ sort هو المسيطر.' }]],

['wrong', 'ليه value/weight بالذات؟ مقارنة التلات طرق', `
<p>السلايد بيجرب 3 قواعد على <b>نفس المسألة</b> عشان يثبت مين الأحسن. الشنطة 15:</p>
${TBL(['Object', '1', '2', '3', '4', '5', '6', '7'], [['Profit', '5', '10', '15', '7', '8', '9', '4'], ['Weight', '1', '3', '5', '4', '1', '3', '2'], ['P / W', '5', '3.33', '3', '1.75', '8', '3', '2']])}
<ul><li><b>Max profit</b>: العنصر الغالي ممكن يكون تقيل جدًا وياكل الشنطة.</li><li><b>Min weight</b>: بتاخد عناصر أكتر، بس ممكن تكون رخيصة.</li><li><b>Max profit/weight</b>: بيوازن الاتنين، وهو الصح.</li></ul>
${TBL(['القاعدة', 'الناتج'], [['Max profit first', '47.25'], ['Min weight first', '46'], ['Max profit / weight first', '51']], '2,1')}`, [
{ t: 'Approach 1: أكبر profit الأول', src: 'محاضرة 6', q: 'حل مسألة السلايد بأكبر profit الأول.', idea: 'رتب بالـ profit: $15, 10, 9, 8, 7, 5, 4$ يعني objects $3, 2, 6, 5, 4, 1, 7$.', steps: [TBL(['Object', 'Profit', 'Weight', 'فاضل'], [['3', '15', '5', '10'], ['2', '10', '3', '7'], ['6', '9', '3', '4'], ['5', '8', '1', '3'], ['4', '7 × 3/4 = 5.25', '3 من 4', '0']]), 'المجموع $15 + 10 + 9 + 8 + 5.25 = 47.25$.'], end: 'خسرنا لأن object 4 (تقيل ورخيص للكيلو) خد 3 كيلو كان أولى بيهم 1 و7.' },
{ t: 'Approach 2: أقل weight الأول', src: 'محاضرة 6', q: 'حل نفس المسألة بأقل وزن الأول.', idea: 'رتب بالـ weight: objects $1, 5$ (وزن 1)، $7$ (وزن 2)، $2, 6$ (وزن 3)، $4$، $3$.', steps: [TBL(['Object', 'Profit', 'Weight', 'فاضل'], [['1', '5', '1', '14'], ['5', '8', '1', '13'], ['7', '4', '2', '11'], ['2', '10', '3', '8'], ['6', '9', '3', '5'], ['4', '7', '4', '1'], ['3', '15 × 1/5 = 3', '1 من 5', '0']]), 'المجموع $5 + 8 + 4 + 10 + 9 + 7 + 3 = 46$.'], end: 'خدنا 7 عناصر (أكتر عدد) وطلعنا بأقل ربح. العدد مش هو الهدف.' },
{ t: 'Approach 3: أكبر profit/weight (الصح)', src: 'محاضرة 6', q: 'حل نفس المسألة بأكبر ratio الأول.', idea: 'رتب بالـ P/W: $8, 5, 3.33, 3, 3, 2, 1.75$ يعني objects $5, 1, 2, 3, 6, 7, 4$.', steps: [TBL(['Object', 'Profit', 'Weight', 'فاضل', 'المجموع'], [['5', '8', '1', '14', '8'], ['1', '5', '1', '13', '13'], ['2', '10', '3', '10', '23'], ['3', '15', '5', '5', '38'], ['6', '9', '3', '2', '47'], ['7', '4', '2', '0', '51']]), 'الشنطة اتملت بالظبط، و object 4 (أقل ratio) هو الوحيد اللي بره.', 'الناتج 51، الأكبر.'], end: 'objects 3 و6 الاتنين ratio = 3، فترتيبهم بينهم مش بيفرق في الناتج.' },
{ t: 'قاعدة غلط على مسألة الشيت', src: 'شيت 8 · س1', q: 'مسألة $K1..K4$ (الشنطة 30) بس طالب اختار الأخف الأول. طلع كام؟', idea: 'نفس الخطوات بترتيب مختلف، ونقارن بـ 151.', steps: ['الترتيب: $K1 (6), K2 (10), K3 (12), K4 (14)$.', '$K1$: فاضل 24، مجموع 18. $K2$: فاضل 14، مجموع 68. $K3$: فاضل 2، مجموع 116.', '$K4$: 2 من 14: $77 × 2/14 = 11$.', 'المجموع 127، أقل من 151.'], end: 'أغلى عنصر للكيلو ($K4$) خدنا منه أقل حاجة. "Light items do not mean valuable items".' }]],

['frac', 'كود Java بتاع السلايد', `
<p>class بتشيل العنصر وتحسب الـ ratio (اسمه $cost$) أول ما يتعمل:</p>
${CODE(`public class KnapsackPackage {
    private double weight, value;
    private Double cost;                         // value per weight
    public KnapsackPackage(double w, double v) {
        weight = w;  value = v;
        cost = new Double(v / w);
    }
    public double getWeight() { return weight; }
    public double getValue()  { return value; }
    public Double getCost()   { return cost; }
}`)}
<p>وبعدين الترتيب والـ loop:</p>
${CODE(`public static void knapsackGreProc(int W[], int V[], int M, int n) {
    KnapsackPackage[] packs = new KnapsackPackage[n];
    for (int i = 0; i < n; i++)
        packs[i] = new KnapsackPackage(W[i], V[i]);
    Arrays.sort(packs, (kPackA, kPackB) ->
        kPackB.getCost().compareTo(kPackA.getCost()));   // B first = descending
    int remain = M;  double result = 0d;  int i = 0;
    boolean stopProc = false;
    while (!stopProc) {                                  // safer: && i < n
        if (packs[i].getWeight() <= remain) {            // whole item
            remain -= packs[i].getWeight();
            result += packs[i].getValue();
            i++;
        } else if (remain > 0) {                         // fraction
            result += packs[i].getValue() * remain / packs[i].getWeight();
            remain = 0;
            stopProc = true;
        } else
            stopProc = true;                             // bag is full
    }
    System.out.println("Max Value:  " + result);
}`)}
<ul><li>الترتيب التنازلي جاي من إن $B$ مكتوبة قبل $A$ في الـ $compareTo$. لو عكستهم يبقى تصاعدي.</li><li>التلات فروع: دخل كله، أو دخل جزء منه، أو الشنطة مليانة.</li></ul>
${WARN(`<p>الـ $while$ مش بتفحص $i < n$. لو الشنطة تكفي <b>كل</b> العناصر، $packs[n]$ هيرمي $ArrayIndexOutOfBoundsException$. الصح $while (!stopProc && i < n)$.</p>`)}`, [
{ t: 'تتبع الـ loop', src: 'محاضرة 6', q: 'شغّل الكود على مثال السلايد ($M = 15$). مين آخر فرع اتنفذ؟', idea: 'بعد الـ sort الترتيب بالـ ratio: objects $5, 1, 2, 3, 6, 7, 4$. راقب $remain$.', steps: ['$i = 0..5$: كلهم بيدخلوا من الفرع الأول. $remain$: $14, 13, 10, 5, 2, 0$.', '$result = 8 + 5 + 10 + 15 + 9 + 4 = 51$.', '$i = 6$ (object 4 وزنه 4): $4 <= 0$ غلط. $remain > 0$ غلط. يبقى الـ else: $stopProc = true$.', 'بيطبع $Max Value: 51.0$.'], end: 'الفرع التالت هو اللي قفل هنا لأن الشنطة اتملت بالظبط. لو $M = 16$ كان الفرع التاني هياخد $7 × 1/4 = 1.75$.' }]],

['greedy', 'تطبيقات الـ Greedy', `
<p>السلايد ذاكر القايمة دي. اللي عليهم علامة شرحناهم بالتفصيل، والباقي بالاسم والفكرة بس:</p>
${TBL(['التطبيق', 'المشكلة', 'القاعدة الـ greedy'], [['Knapsack ✔', 'املا شنطة بأكبر قيمة', 'أكبر value / weight'], ['Job sequencing ✔', 'jobs بمواعيد نهائية', 'أكبر profit في آخر slot فاضي'], ['Huffman coding ✔', 'اضغط نص', 'ادمج أقل تكرارين'], ['Optimal merge pattern', 'ادمج ملفات مترتبة بأقل تكلفة', 'ادمج أصغر ملفين'], ['Prim و Kruskal', 'أرخص شبكة توصل كل النقط (MST)', 'أرخص edge متاحة'], ['Dijkstra', 'أقصر طريق من نقطة', 'أقرب نقطة لسه متزارتش']])}`, [
{ t: 'Optimal merge pattern في سطرين', src: 'مثال إضافي', q: '3 ملفات أحجامها $5, 10, 20$. دمج ملفين تكلفته مجموعهم. إيه أقل تكلفة لدمج الكل؟', idea: 'القاعدة: ادمج أصغر اتنين الأول، لأن اللي بيتدمج بدري بيتعد تاني في كل دمج بعده.', steps: ['ادمج $5 + 10 = 15$ (تكلفة 15).', 'ادمج $15 + 20 = 35$ (تكلفة 35). المجموع 50.', 'لو بدأنا بـ $10 + 20 = 30$ وبعدين $30 + 5 = 35$: المجموع 65.'], end: 'نفس فكرة Huffman بالظبط، اللي جاية في شابتر 7.' }]]
]);
