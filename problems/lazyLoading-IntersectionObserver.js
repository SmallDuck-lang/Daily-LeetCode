//懒加载---IntersectionObserver(交叉观察器)实现
//原理：不直接给src放图片地址，把真实图片地址存在data-src；初始 src放占位图 / 空。
//用IntersectionObserver监听图片元素，元素快要进入视口时，再把data-src赋值给src加载图片。

const images = document.querySelectorAll('.lazy')
//回调函数：当被观察元素和 观察跟(默认视口) 发生相交变化时触发
function callback(entries) {//entries：数组，里面是本次发生相交状态变更的所有观察项（浏览器批量回调）
    for (const i of entries) {
        if (i.isIntersecting) {//属性isIntersecting：为true表示相交
            const img = i.target;//target：当前触发观察的DOM元素，即这张img
            const trueSrc = img.dataset.src;//读取自定义属性data-xx里真实图片地址//img.dataset.src等价于img.getAttribute('data-src')
            //如果没有真实图片地址，取消观察，跳过加载逻辑
            if (!trueSrc) {
                observer.unobserve(img);
                continue;
            }
            // 将真实图片地址赋值给 src，浏览器开始请求、渲染图片
            img.src = trueSrc;
            // 图片加载失败的兜底：地址错误/网络异常时，展示错误占位图
            img.onerror = () => {
                img.src = 'fallback.png'
            }
            // 已经加载完成，取消对这张图片的观察，节省浏览器性能
            observer.unobserve(img)
        }
    }
}
//创建观察器示例
const observer = new IntersectionObserver(callback, {
    rootMargin: '50px',//向外扩展检测区域，距离视口还有50px就提前触发加载，优化体验
    threshold: 0//相交比例，0代表只要出现一点点相交就触发回调
})
//循环把每一张懒加载图片交给观察器监听
images.forEach(img => observer.observe(img))