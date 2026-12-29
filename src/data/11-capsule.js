CAPSULE.push(
{ t: '⏱️ كل الـ complexities', head: ['Algorithm', 'Strategy', 'Time'], rows: [
['Binary search', 'D&C', '$Θ(log n)$'], ['Min/Max', 'D&C', '$Θ(n)$، بـ $3n/2 − 2$ مقارنة'], ['Merge sort', 'D&C', '$Θ(n log n)$'],
['ضرب مصفوفات عادي', 'Loops', '$O(n³)$'], ['ضرب مصفوفات بـ 8 calls', 'D&C', '$O(n³)$'], ['Strassen', 'D&C', '$O(n^{log₂ 7}) ≈ O(n^{2.807})$'], ['Karatsuba', 'D&C', '$O(n^{log₂ 3}) ≈ O(n^{1.58})$'], ['Closest pair', 'Brute force', '$O(n²)$'],
['Fractional knapsack', 'Greedy', '$Θ(n log n)$'], ['Job sequencing', 'Greedy', '$Θ(n²)$'], ['Huffman', 'Greedy', '$Θ(n log n)$'],
['Fibonacci عادي', 'Recursion', '$O(2ⁿ)$'], ['Fibonacci DP', 'DP', '$O(n)$'], ['0/1 knapsack', 'DP', '$Θ(n·W)$'], ['Coin change', 'DP', '$Θ(m·A)$'], ['LCS', 'DP', '$Θ(m·n)$'], ['Insertion sort (worst)', 'مش D&C', '$Θ(n²)$']] },
{ t: '📈 ترتيب النمو', head: ['من الأبطأ للأسرع نموًا'], rows: [['$1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < 3ⁿ < n! < nⁿ$']] },
{ t: '🔁 شكل الـ loop', head: ['الـ loop', 'الوقت'], rows: [
['$i++$ أو $i += c$', '$Θ(n)$'], ['$i *= 2$ أو $i /= 2$', '$Θ(log n)$'], ['$for i … for j ≤ i$', '$n(n+1)/2 = Θ(n²)$'], ['$i·i ≤ n$', '$Θ(√n)$'], ['loops ورا بعض', 'اجمع وخد الأكبر'], ['loops جوه بعض', 'اضرب']] },
{ t: '🧮 Master: dividing', head: ['المقارنة', 'p', 'الناتج'], rows: [
['$log_{b} a > k$', 'أي قيمة', '$Θ(n^{log_{b} a})$'], ['$log_{b} a = k$', '$p > −1$', '$Θ(nᵏ log^{p+1} n)$'], ['$log_{b} a = k$', '$p = −1$', '$Θ(nᵏ log log n)$'], ['$log_{b} a = k$', '$p < −1$', '$Θ(nᵏ)$'], ['$log_{b} a < k$', '$p ≥ 0$', '$Θ(nᵏ logᵖ n)$'], ['$log_{b} a < k$', '$p < 0$', '$O(nᵏ)$']] },
{ t: '🌳 Master: decreasing', head: ['a', 'الناتج', 'مثال'], rows: [
['$a < 1$', '$O(nᵏ)$', '$½T(n−1)+n → O(n)$'], ['$a = 1$', '$O(n^{k+1})$', '$T(n−1)+n → O(n²)$'], ['$a > 1$', '$O(nᵏ a^{n/b})$ كـ upper bound', '$2T(n−1)+1 → O(2ⁿ)$']] },
{ t: '➗ قوانين الـ log', head: ['القانون', 'ملحوظة'], rows: [
['$log(ab) = log a + log b$', 'الضرب بيبقى جمع'], ['$log(a/b) = log a − log b$', 'القسمة بتبقى طرح'], ['$log aᵇ = b log a$', 'الأس بينزل'], ['$log_{b} a = log a / log b$', 'تغيير الأساس'], ['$a^{log_{b} c} = c^{log_{b} a}$', 'تبديل'], ['$log² n = (log n)²$', 'غير $log(n²) = 2 log n$']] },
{ t: '➕ المجاميع', head: ['المجموع', 'الناتج'], rows: [
['$1 + 2 + … + n$', '$n(n+1)/2$'], ['$1² + 2² + … + n²$', '$n(n+1)(2n+1)/6$'], ['$1 + 2 + 4 + … + 2ⁿ$', '$2^{n+1} − 1$'], ['$1 + 1/2 + 1/3 + … + 1/n$', '$Θ(log n)$'], ['$log 1 + log 2 + … + log n$', '$log n! = Θ(n log n)$']] },
{ t: '⚖️ D&C ولا Greedy ولا DP؟', head: ['', 'D&C', 'Greedy', 'DP'], rows: [
['الـ subproblems', 'مستقلة', 'اختيار واحد كل خطوة', 'متداخلة'], ['بيرجع في القرار؟', 'لأ', 'لأ', 'بيقارن الكل'], ['الأمثل مضمون؟', 'مش للـ optimization', 'مش دايمًا', 'آه، مع optimal substructure'], ['أمثلة', 'Merge sort, Strassen', 'Huffman, Fractional knapsack', '0/1 knapsack, LCS']] },
{ t: '🎒 Fractional ولا 0/1؟', head: ['', 'Fractional', '0/1'], rows: [['تقسيم العنصر', 'مسموح', 'ممنوع'], ['الطريقة', 'Greedy بـ value/weight', 'DP'], ['الوقت', '$Θ(n log n)$', '$Θ(n·W)$']] },
{ t: '🧠 Memoization ولا Tabulation؟', head: ['', 'Memoization', 'Tabulation'], rows: [['الاتجاه', 'Top-down', 'Bottom-up'], ['الأداة', 'Recursion + cache', 'Loop + table'], ['بيحسب', 'المطلوب بس', 'كل الأصغر']] },
{ t: '🧾 معادلات الـ DP', head: ['المشكلة', 'المعادلة'], rows: [
['Fibonacci', '$F[i] = F[i−1] + F[i−2]$'], ['Matrix chain', '$min(cost[i,k] + cost[k+1,j] + d_{i−1} d_{k} d_{j})$'], ['0/1 knapsack', '$max(C[i−1][w], C[i−1][w−w_{i}] + P_{i})$'], ['Coin change', '$dp[a] = 1 + min(dp[a−c])$'], ['LCS (متساويين)', '$L[i−1][j−1] + 1$'], ['LCS (مختلفين)', '$max(L[i−1][j], L[i][j−1])$']] },
{ t: '✖️ معادلات Strassen و Karatsuba', head: ['الناتج', 'المعادلة'], rows: [
['C11', '$P + S − T + V$'], ['C12', '$R + T$'], ['C21', '$Q + S$'], ['C22', '$P + R − Q + U$'], ['Karatsuba', '$C1 = (A+B)(C+D) − C0 − C2$']] }
);
