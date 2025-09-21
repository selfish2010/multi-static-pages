
# 多页面开发脚手架

## 📦 包的用处

**多页面开发脚手架**是一个专为中小型多页面网站项目设计的快速开发工具包。它解决了传统多页面开发中的代码复用、样式管理、构建优化等痛点，提供了一套完整的现代化前端开发工作流。

该脚手架主要用于：
- 快速搭建企业官网、展示型网站等多页面项目
- 提供组件化开发能力，提高代码复用率
- 优化前端开发流程，提升开发效率
- 实现资源自动打包和优化，保证项目性能
- 支持现代JavaScript语法和CSS预处理，提高开发体验

## 📁 目录结构

### 环境要求

- Node.js (v14.0.0或更高版本)
- npm (v6.0.0或更高版本)

### 安装依赖

```bash
npm install
```

### 开发模式

启动开发服务器，支持热重载：

```bash
npm run dev
```

开发服务器启动后，可在浏览器中访问 http://localhost:8080 查看项目。

### 构建生产版本

```bash
npm run build
```

构建完成后，生产版本文件将生成在dist目录中。

### 清理构建文件

```bash
npm run clean
```

## 📝 使用指南

### 创建新页面

1. 在src/pages目录下创建新的页面文件夹（如：contact）
2. 在该文件夹中创建必要的文件：
   - contact.html (页面HTML结构)
   - contact.js (页面入口JavaScript)
   - contact.less 或 contact.css (页面样式)

Webpack会自动识别并处理新页面。

### 创建和使用组件

1. 在src/components目录下创建组件文件夹（如：nav）
2. 创建组件文件：
   - nav.html (组件HTML模板)
   - header.html (组件HTML模板)
   - footer.html (组件HTML模板)

3. 在页面中按需引入组件：

```include方式
<!-- include:components/meta.html -->
<!-- include:components/header.html -->
<!-- include:components/footer.html -->
```

### 使用LESS变量和混合

在.less文件中可以使用LESS的特性：

```less
// 定义变量
@primary-color: #3498db;
@secondary-color: #2c3e50;

// 使用变量
.header {
  background-color: @primary-color;
  color: white;
}

// 嵌套规则
.nav {
  ul {
    list-style: none;
    li {
      display: inline;
    }
  }
}

// 混合
.border-radius(@radius: 4px) {
  border-radius: @radius;
}

.card {
  .border-radius(8px);
}
```

## 🔧 配置说明

### Webpack配置

webpack.config.js包含了完整的构建配置，主要包括：
- 入口文件自动生成
- HTML模板处理
- CSS/LESS样式处理
- JavaScript转译
- 资源文件处理
- 代码分割
- 开发服务器设置

### Babel配置

.babelrc文件配置了@babel/preset-env预设，用于将ES6+代码转换为向后兼容的JavaScript版本，确保在不同浏览器中的兼容性。

## 📦 依赖说明

主要依赖包：
- webpack: 模块打包工具
- babel: JavaScript转译器
- less: CSS预处理器
- html-webpack-plugin: 生成HTML文件
- mini-css-extract-plugin: 提取CSS到单独文件
- webpack-dev-server: 开发服务器

## 📋 注意事项

- 所有页面必须放在src/pages目录下
- 组件必须通过JavaScript手动按需引入
- 样式文件可以使用.css或.less扩展名
- 图片等静态资源建议放在src/assets目录下

## 🔍 问题排查

如果遇到构建错误或开发服务器无法启动的问题：
1. 确保所有依赖都已正确安装（npm install）
2. 检查webpack.config.js配置是否正确
3. 检查文件路径和命名是否符合规范
4. 查看终端输出的错误信息以获取具体提示

## 📄 许可证

MIT
