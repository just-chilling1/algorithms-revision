CHAPTER({
id: 'b', icon: '☕', src: 'شيت 1 + شيت 2', title: 'Bonus: مراجعة Java و OOP',
desc: 'شيتات المراجعة. مش مربوطة بمحاضرة، ومش داخلة في الامتحان الشامل.',
topics: { rec: 'Recursion', arr: 'Arrays', oop: 'OOP' },
tricks: [
'أي recursive method: base case الأول، وبعدين recursive call بحجم أصغر.',
'آخر رقم: $n % 10$. شيل آخر رقم: $n / 10$.',
'الـ $static$ variable نسخة واحدة لكل الـ objects.',
'$this(...)$ و$super(...)$ لازم يكونوا أول سطر في الـ constructor.',
'الـ constructors مابتتورثش، بس بنناديها بـ $super(...)$.'],
notes: ['لو الـ constructor بينادي constructor تاني بـ $this(...)$ وكل واحد فيهم بيزود $count$، العداد هيزيد مرتين للـ object الواحد. زوّده في الـ constructor الأساسي بس.'],
cards: [
['$sumDigits(1234)$؟', '10'], ['$power(b, 0)$؟', '1، وده الـ base case'], ['Jagged array؟', '2D array صفوفها بأطوال مختلفة.'], ['Encapsulation؟', 'Private fields + getters/setters'], ['$super(...)$؟', 'بينادي constructor الـ parent.'], ['$this(...)$؟', 'بينادي constructor تاني في نفس الـ class.'], ['Static variable؟', 'نسخة واحدة لكل الـ class.'], ['Constructor overloading؟', 'أكتر من constructor بـ parameters مختلفة.']],
questions: [
['q1','rec',1,'trace','شيت 1','$sumDigits(1234)$ بترجع:',['10','4321','24','4'],'$4 + 3 + 2 + 1$.','24 لو ضربنا.','int sumDigits(int n) {\n    if (n == 0) return 0;\n    return n % 10 + sumDigits(n / 10);\n}'],
['q2','rec',1,'concept','شيت 1','في $sumDigits$، $n / 10$ بتعمل إيه لـ 1234؟',['تدي 123','تدي 4','تدي 123.4','تدي 234'],'قسمة integers بتشيل آخر رقم.','4 هي $n % 10$.'],
['q3','rec',1,'trace','شيت 1','$power(2, 4)$ بترجع:',['16','8','6','32'],'$2×2×2×2×1$.','8 هي $2×4$.','int power(int base, int exp) {\n    if (exp == 0) return 1;\n    return base * power(base, exp - 1);\n}'],
['q4','rec',2,'error','شيت 1','لو الـ base case في $power$ بقى $return 0$، الناتج هيبقى دايمًا:',['0','1','نفس الناتج الصح','infinite recursion'],'أي رقم × 0 = 0.','الـ base case في الضرب 1، وفي الجمع 0.'],
['q5','rec',2,'solve','شيت 1','$power(base, exp)$ الـ recursive وقتها:',['Θ(exp)','Θ(1)','Θ(exp²)','Θ(2^{exp})'],'$T(n) = T(n−1) + 1$ من فصل 2.','call واحدة بس في كل خطوة، فمش exponential.'],
['q6','arr',1,'concept','شيت 1','الـ jagged array هي:',['2D array كل صف فيها ممكن يبقى طوله مختلف','1D array مترتبة','2D array كل صفوفها متساوية','array من الـ strings بس'],'بنحدد عدد الصفوف الأول، وبعدين طول كل صف.','لو الصفوف متساوية تبقى rectangular.'],
['q7','arr',1,'code','شيت 1','إزاي نجيب طول الصف $i$ في jagged array؟',['a[i].length','a.length','a[0].length','a.length[i]'],'كل صف array لوحده.','$a.length$ عدد الصفوف.'],
['q8','arr',2,'solve','شيت 1','درجات 3 طلبة في 4 مواد في $int[3][4]$. عشان نحسب متوسط <b>مادة</b> نجمع:',['عمود ونقسم على 3','صف ونقسم على 4','عمود ونقسم على 4','صف ونقسم على 3'],'العمود فيه درجات المادة لكل الطلبة.','الصف هو مجموع طالب واحد.'],
['q9','arr',1,'trace','شيت 1','الكود بيعد الناجحين (من 50) في $[45, 50, 72, 30, 90]$:',['3','2','4','5'],'50 و72 و90.','$>=$ بتدخل الـ 50 نفسها.','for (int g : grades)\n    if (g >= 50) count++;'],
['q10','oop',1,'concept','شيت 2','الـ encapsulation بتتحقق بـ:',['private fields مع getters و setters','public fields','static methods بس','وراثة class تاني'],'بنخبي البيانات ونتحكم في الوصول ليها.','الوراثة مفهوم تاني (inheritance).'],
['q11','oop',1,'concept','شيت 2','$super(name)$ في constructor الـ $Employee$ بينادي:',['constructor الـ parent class','constructor تاني في نفس الـ class','method اسمها super','الـ destructor'],'ولازم يكون أول سطر.','نفس الـ class بتبقى $this(...)$.'],
['q12','oop',2,'concept','شيت 2','الـ constructors بتتورث للـ child class.',false,'الـ child لازم يعرّف بتوعه وينادي الـ parent بـ $super(...)$.','الـ methods العادية هي اللي بتتورث.'],
['q13','oop',2,'trace','شيت 2','عملنا 3 objects من class فيها $static int count$ بيزيد في الـ constructor. $getCount()$ بترجع:',['3','1','0','9'],'نسخة واحدة مشتركة بين كل الـ objects.','لو مش static كل object كان هيبقى عنده 1.'],
['q14','oop',3,'error','شيت 2','كل constructor فيهم $count++$. بعد $new Employee("Ali")$ قيمة $count$:',['2','1','0','compile error'],'الـ constructor الأول نادى التاني، والاتنين زودوا.','الحل: $count++$ في الـ constructor الأساسي بس.','Employee(String n, double s) { name = n; salary = s; count++; }\nEmployee(String n) { this(n, 0); count++; }'],
['q15','oop',1,'concept','شيت 2','constructor overloading معناها أكتر من constructor بـ parameters مختلفة في نفس الـ class.',true,'الـ compiler بيختار حسب الـ arguments.','نفس الاسم وparameters مختلفة.']
]});
