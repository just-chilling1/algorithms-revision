LEARN('b', [
['rec', 'Recursion', `
<p>method بتنادي نفسها على نسخة أصغر. لازم فيها <b>base case</b> بيوقفها، وكل call لازم يقرب منه.</p>
${CODE(`int sumDigits(int n) {
    if (n == 0) return 0;                   // base case
    return n % 10 + sumDigits(n / 10);      // last digit + the rest
}
int power(int base, int exp) {
    if (exp == 0) return 1;                 // anything ^ 0 = 1
    return base * power(base, exp - 1);
}`)}
<ul><li>$n % 10$ بيدي <b>آخر</b> رقم: $1234 % 10 = 4$.</li><li>$n / 10$ بيشيل آخر رقم: $1234 / 10 = 123$ (قسمة int).</li></ul>`, [
{ t: 'مجموع الأرقام', src: 'شيت 1 · س1', q: 'تتبع $sumDigits(1234)$.', idea: 'كل call بيقطع رقم من الآخر ويسيب الباقي للي بعده.', steps: ['$4 + sumDigits(123)$', '$4 + 3 + sumDigits(12)$', '$4 + 3 + 2 + sumDigits(1)$', '$4 + 3 + 2 + 1 + sumDigits(0)$', '$sumDigits(0) = 0$، فالناتج 10.'], end: 'عدد الـ calls = عدد الأرقام + 1 (بتاع الـ base case).' },
{ t: 'الأس', src: 'شيت 1 · س2', q: 'تتبع $power(2, 4)$.', idea: '$2⁴ = 2 × 2³$. كل call بينقص الأس 1.', steps: ['$2 × power(2, 3)$', '$2 × 2 × power(2, 2)$', '$2 × 2 × 2 × power(2, 1)$', '$2 × 2 × 2 × 2 × power(2, 0)$', '$power(2, 0) = 1$، فالناتج $16 × 1 = 16$.'], end: 'المعادلة $T(n) = T(n−1) + 1$، يعني $Θ(n)$. لو الـ base case رجع 0 بدل 1، كل الناتج هيبقى 0.' }]],
['arr', 'Arrays', `
<ul><li><b>1D</b>: صف واحد. درجات 5 طلبة.</li><li><b>2D</b>: كل الصفوف نفس الطول. 3 طلبة × 4 مواد.</li><li><b>Jagged</b>: array جواها arrays بأطوال مختلفة. كل طالب عدد مواده مختلف.</li></ul>
${CODE(`int[][] grades = new int[3][4];        // 2D: 3 rows, 4 columns
int[][] jagged = new int[3][];         // jagged: row sizes come later
jagged[0] = new int[2];
jagged[1] = new int[4];
jagged[2] = new int[3];`)}
<p>$jagged.length$ = عدد الصفوف، و$jagged[i].length$ = طول الصف $i$. في الـ jagged لازم تستخدم التانية في الـ loop الجوانية.</p>`, [
{ t: 'Jagged: مجموع كل طالب', src: 'شيت 1 · س3', q: '3 طلبة: الأول مادتين، والتاني 4، والتالت 3. اقرا الدرجات واطبع المجموع.', idea: 'نسأل عن العدد الأول، نحجز الصف، وبعدين نقرا.', steps: [CODE(`int[][] g = new int[3][];
for (int i = 0; i < 3; i++) {
    System.out.print("Subjects for student " + (i + 1) + ": ");
    g[i] = new int[in.nextInt()];              // this row's own size
    int total = 0;
    for (int j = 0; j < g[i].length; j++) {
        g[i][j] = in.nextInt();
        total += g[i][j];
    }
    System.out.println("Total = " + total);
}`), 'مثلًا الطالب الأول 80 و70: المجموع 150.', '$total = 0$ لازم <b>جوه</b> الـ loop البرانية، وإلا هتجمع كل الطلبة على بعض.'], end: 'لو كتبت $new int[3][4]$ هتحجز خانات زيادة للي عنده مادتين. ده فرق الـ jagged.' },
{ t: '5 طلبة: ناجح ولا راسب', src: 'شيت 1 · س4', q: 'اطبع كل درجة وحالتها، وعدد الناجحين. النجاح من 50.', idea: 'loop واحدة وعداد.', steps: [CODE(`int passed = 0;
for (int i = 0; i < 5; i++) {
    if (grades[i] >= 50) { System.out.println(grades[i] + " Passed"); passed++; }
    else                   System.out.println(grades[i] + " Failed");
}
System.out.println("Passed: " + passed);`), 'للدرجات $90, 45, 50, 30, 70$: الناجحين 90 و50 و70، يعني 3.'], end: '"50 or above" يعني $>=$ مش $>$. الدرجة 50 ناجحة.' },
{ t: '2D: مجموع الصف ومتوسط العمود', src: 'شيت 1 · س5', q: '3 طلبة × 4 مواد: مجموع كل طالب، ومتوسط كل مادة، والمادة صاحبة أعلى متوسط.', idea: 'مجموع الطالب = لف على <b>صف</b>. متوسط المادة = لف على <b>عمود</b>، يعني نبدل ترتيب الـ loops.', steps: [CODE(`for (int i = 0; i < 3; i++) {              // each student
    int total = 0;
    for (int j = 0; j < 4; j++) total += g[i][j];
    System.out.println("Student " + (i + 1) + ": " + total);
}
int best = 0;  double bestAvg = -1;
for (int j = 0; j < 4; j++) {              // each course
    double sum = 0;
    for (int i = 0; i < 3; i++) sum += g[i][j];
    double avg = sum / 3;
    if (avg > bestAvg) { bestAvg = avg; best = j; }
}
System.out.println("Best course: " + (best + 1));`), 'مثال:' + TBL(['', 'C1', 'C2', 'C3', 'C4', 'Total'], [['S1', '80', '70', '90', '60', '300'], ['S2', '75', '85', '95', '65', '320'], ['S3', '70', '70', '85', '85', '310'], ['Avg', '75', '75', '90', '70', '']], '3,3'), 'أعلى متوسط للمادة 3: 90.'], end: '$sum$ من نوع double عشان القسمة على 3 متبقاش int وتضيع الكسر.' }]],
['oop', 'OOP: Employee و Customer', `
<ul><li><b>Encapsulation</b>: الـ fields كلها $private$، والوصول بـ getters وsetters.</li><li><b>Inheritance</b>: $name$ و$id$ مشتركين، فبننقلهم لـ $Person$، و$Employee$ و$Customer$ يعملوا $extends$. كل واحد يفضل فيه الخاص بيه بس ($salary$ و$email$).</li><li><b>Constructor overloading</b>: أكتر من constructor بـ parameters مختلفة (default و parameterized).</li><li><b>Static</b>: نسخة واحدة مشتركة لكل الـ objects.</li></ul>
${CODE(`class Person {
    private String name;  private int id;
    Person() { }
    Person(String name, int id) { this.name = name; this.id = id; }
    String getName() { return name; }    void setName(String n) { name = n; }
    int getId() { return id; }           void setId(int i) { id = i; }
}
class Employee extends Person {
    private double salary;
    private static int count = 0;                 // shared by all employees
    Employee() { count++; }
    Employee(String name, int id, double salary) {
        super(name, id);                          // must be the first line
        this.salary = salary;
        count++;
    }
    static int getCount() { return count; }
    void printData() { System.out.println(getId() + " " + getName() + " " + salary); }
}
class Customer extends Person {
    private String email;
    Customer(String name, int id, String email) { super(name, id); this.email = email; }
    void printData() { System.out.println(getId() + " " + getName() + " " + email); }
}`)}
<ul><li>الـ subclass مش بتشوف $name$ مباشرة لأنها $private$، فبتستخدم $getName()$.</li><li>الـ constructors مش بتتورث، فلازم $super(...)$.</li><li>الـ static method بتتنادى باسم الـ class: $Employee.getCount()$.</li></ul>`, [
{ t: 'كام employee اتعمل؟', src: 'شيت 2 · Part 5', q: CODE(`Employee a = new Employee();
Employee b = new Employee("Ali", 1, 5000);
Employee c = new Employee("Mona", 2, 6000);
Customer d = new Customer("Omar", 3, "o@x.com");
System.out.println(Employee.getCount());`), idea: 'الـ $count$ بيزيد جوه <b>كل</b> constructor بتاع Employee، ومش بيزيد لما نعمل Customer.', steps: ['$a$: الـ default constructor، count = 1.', '$b$: الـ parameterized، count = 2.', '$c$: count = 3.', '$d$ من نوع Customer: مش بيلمس count.', 'بيطبع 3.'], end: 'لو constructor بينادي التاني بـ $this(...)$ والاتنين فيهم $count++$، الـ object الواحد هيتعد مرتين. زوده في واحد بس.' }]]
]);
