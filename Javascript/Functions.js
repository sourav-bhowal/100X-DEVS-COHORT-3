// Sum of two number
function Sum(a, b){
    return a+b
}

const ans = Sum(2,5)
console.log(ans)

// Sum of n numbers
function SumN(n){
    let ans=0
    for(let i=0; i<=n; i++){
        ans+=i
    }
    return ans
}

output = SumN(5)
console.log(output)