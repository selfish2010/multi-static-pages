// 引入CSS文件
import './index.less';
import '@assets/css/bootstrap.min.css';
import '@assets/js/bootstrap.bundle.min.js';

// 页面特定的JavaScript代码
// 这里可以添加页面需要的交互逻辑
console.log('首页加载完成');

// 从common.js导入公共工具函数
import common from '@assets/js/common';


// 页面逻辑
console.log('首页加载完成');

// 添加页面交互
function init() {
    // 使用公共工具函数
    const heading = document.querySelector('h1');
    if (heading) {
        // 使用防抖函数
        heading.addEventListener('click', common.debounce(() => {
            // 使用公共的toast提示
            common.showToast('欢迎使用多页面开发脚手架！', 'success');
        }, 300));
    }
    
    // 存储示例
    common.storage.set('pageLoaded', {
        page: 'home',
        timestamp: new Date().toISOString()
    });
    
    // 获取存储的数据
    const pageData = common.storage.get('pageLoaded');
    console.log('Page loaded data:', pageData);
    
    // 为元素添加动画类
    const mainContent = document.querySelector('main');
    if (mainContent) {
        mainContent.classList.add('fade-in');
    }
    
    // 手动按需加载footer组件
    // 可以选择何时加载，以及加载到哪个元素中
    // setTimeout(() => {
    //     loadFooter(); // 默认加载到body末尾
    //     // 也可以指定目标元素：loadFooter(document.querySelector('#footer-container'));
    // }, 1000); // 延迟1秒加载，演示按需加载
}

// 页面加载完成后执行初始化
document.addEventListener('DOMContentLoaded', init);
