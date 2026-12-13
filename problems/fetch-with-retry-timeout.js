//封装 fetch 超时 + 重试（Promise.race + AbortController）
function fetchWithRetryAndTimeout(url, option = {}, maxRetry = 2, timeout = 5000) {
    let retryCount = 0;
    //内部单次请求函数
    function fetchOne() {
        //signal传给fetch,调用controller.abort()可以主动终止fetch;如果不手动取消，让promise报错的话，fetch请求还在后台继续跑
        const controller = new AbortController();
        const signal = controller.signal;//AbortController是控制器，singal是它发给fetch的信号通道，用来通知fetch取消这个请求
    
        let timer;
         //1.超时promise
        const timeoutPromise = new Promise((_, reject) => {//一般_这个位置是写resolve.一般不用的参数就起名叫_，所以这个只是占个位置
            timer = setTimeout(() => {
                controller.abort();//超时主动终止fetch
                reject(new Error('请求超时'));
            }, timeout)
        })
        //2.fetch请求
        const fetchPromise = fetch(url, {
            ...option,
            signal//fetch内部会监听这个signal：一旦controller调用abort()，fetch 就会立刻终止网络请求，抛出AbortError
        }).then(res => {
            clearTimeout(timer);
            if (!res.ok) throw new Error(`http error: ${res.status}`)//如果是4xx 5xx报错，当前这个then就会变成rejected,会顺着流跑到后面的catch//后续可以改进，不是所有的都要重试
            return res;
        });
       
        //3.两个promise赛跑：请求成功返回res，请求超时取消请求
        return Promise.race([fetchPromise, timeoutPromise])
            .catch(err => {
                clearTimeout(timer);
                //请求重试
                if (retryCount < maxRetry) {
                    retryCount++;
                    return fetchOne();
                }
                throw err;
            });
    }
    return fetchOne();
}


//使用示例
fetchWithRetryAndTimeout('https://xxx/api', {
    method: 'GET'
}, 3, 3000)
    .then(res => res.json())
    .then(data => console.log(data))
    .catch(e => console.log(e.message))