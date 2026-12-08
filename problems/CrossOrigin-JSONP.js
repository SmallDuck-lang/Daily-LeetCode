//手写JSONP   利用<script>标签不受同源策略限制的漏洞实现跨域  只适用于GET请求
//1. 前端动态创建<script>,地址带上callback=xxx参数
//2. 后端拿到callback名字，不直接返回{...},而是返回一段js: xxx(后端数据)
//3. 浏览器加载这段脚本，就会执行这个全局函数，前端拿到数据
/**
 * @param {string} url 请求地址
 * @param {object} params 查询参数
 * @param {string} callbackName 回调函数名（可选）
 * @returns {Promise<any>}
 */
function jsonp(url, params = {}, callbackName) {
    return new Promise((resolve, reject) => {
        //如果外部没有传参数，就生成一个唯一的名字比如 `jsonp_1796765432100`
        const cbName = callbackName || `jsonp_${Date.now()}`;
        //拼接参数
        const searchParams = new URLSearchParams({ ...params, callback: cbName });
        const script = document.createElement('script');
        script.src = `${url}?${searchParams.toString()}`//`src` 指向这个跨域地址，浏览器请求这个地址，不受同源限制

        //挂载全局回调
        window[cbName] = function (data) {
            resolve(data);
            // 清理
            delete window[cbName];
            document.body.removeChild(script);
        }
        //加载失败处理
        script.onerror = () => {
            reject(new Error('jsonp request fail'));
            delete window[cbName];
            document.body.removeChild(script);
        }
        //把 script 插入页面，浏览器才会发起请求。
        document.body.appendChild(script);
    })
}
//使用示例
jsonp('https://example.com/api', { id: 1 })
    .then(res => console.log('jsonp返回', res))
    .catch(err => console.error('jsonp请求失败', err))



//后端代码node
// 前端请求https://example.com/api?id=1&callback=jsonp_1796765432100，后端拿到callback参数，返回js：jsonp_1796765432100({ "code": 200, "data": "hello" })
const express = require('express');
const app = express();
const port = 3000;

app.get('/api', (req, res) => {
  const callback = req.query.callback;//eg:jsonp_1796765432100
  if (!callback) {
    return res.status(400).send('缺少 callback 参数');
  }
  const data = { code: 200, data: 'hello jsonp' };
  // 返回一段 JS 代码
  res.type('application/javascript');
  res.send(`${callback}(${JSON.stringify(data)})`);//发给浏览器的是一段js语句jsonp_1796765432100({"code":200,"data":"hello"})
  //浏览器把它当成 `<script>` 内容直接执行，调用前端提前挂载在 `window` 上的同名函数，数据就传过去了。
});

app.listen(port, () => {
  console.log(`server run on http://localhost:${port}`);
});
