//组合 2026/11/20
//回溯+剪枝问题
var combine = function(n, k) {
    const res = [];
    function backtrack(start,path){
        if(path.length === k){
            res.push([...path]);
            return;
        } 
        for(let i = start; i <= n-(k-path.length)+1; i++){
            path.push(i);
            backtrack(i+1,path);//不能重复选，传i+1
            path.pop();
        }
    }
    backtrack(1,[]);
    return res;
};