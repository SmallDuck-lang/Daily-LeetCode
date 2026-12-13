//组合总和 2026/11/20
//回溯+剪枝问题
var combinationSum = function (candidates, target) {
    const res = [];
    candidates.sort((a, b) => a - b);
    function backtrack(start, sum, path) {
        if (sum === target) {
            res.push([...path])
            return;
        }
        for (let i = start; i < candidates.length; i++) {
            const num = candidates[i];
            if (sum + num > target) break;
            path.push(num);
            backtrack(i, sum + num, path);
            path.pop();
        }
    }
    backtrack(0, 0, [])
    return res;
}