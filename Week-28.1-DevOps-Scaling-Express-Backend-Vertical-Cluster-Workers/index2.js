const target = 1_000_000_000_0; // 1 Billion

let ans = 0;
let startTime = Date.now();

for (let i = 0; i < target; i++) {
  ans += i;
}

let endTime = Date.now();
console.log(`Total sum: ${ans}`);
console.log(`Total time taken = ${endTime - startTime}ms`);
