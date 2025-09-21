// 引入Node.js路径模块
const path = require('path');
// 引入HTML处理插件，用于生成HTML文件并自动注入打包后的资源
const HtmlWebpackPlugin = require('html-webpack-plugin');
// 引入CSS提取插件，用于将CSS从JS中分离出来
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
// 引入清理插件，用于在构建前清理dist目录
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
// 引入Node.js文件系统模块
const fs = require('fs');

/**
 * 处理HTML中的组件include标签
 * @param {string} htmlContent - HTML文件内容
 * @param {string} baseDir - 基础目录路径
 * @returns {string} - 处理后的HTML内容
 */
function processHtmlIncludes(htmlContent, baseDir) {
  // 匹配类似 <!-- include:components/header.html --> 的标签
  const includeRegex = /<!--\s*include:(.*?)\s*-->/g;
  
  return htmlContent.replace(includeRegex, (match, componentPath) => {
    try {
      // 解析组件路径
      let fullPath;
      if (componentPath.startsWith('/')) {
        fullPath = path.resolve(__dirname, componentPath.substring(1));
      } else if (componentPath.startsWith('components/')) {
        fullPath = path.resolve(__dirname, 'src', componentPath);
      } else {
        fullPath = path.resolve(baseDir, componentPath);
      }
      
      // 读取组件文件内容
      if (fs.existsSync(fullPath)) {
        const componentContent = fs.readFileSync(fullPath, 'utf8');
        console.log(`成功包含组件: ${fullPath}`);
        return componentContent;
      } else {
        console.error(`组件文件不存在: ${fullPath}`);
        return `<!-- 组件未找到: ${componentPath} -->`;
      }
    } catch (error) {
      console.error(`包含组件时出错: ${componentPath}`, error);
      return `<!-- 包含组件出错: ${componentPath} -->`;
    }
  });
}

/**
 * 自动获取pages目录下的所有页面配置
 * 生成对应的入口文件配置和HtmlWebpackPlugin实例
 */
function getEntryAndHtmlWebpackPlugins() {
  const entry = {}; // 存储所有入口文件配置
  const plugins = []; // 存储所有HtmlWebpackPlugin实例
  const pagesDir = path.resolve(__dirname, 'src/pages'); // 获取pages目录的绝对路径
  
  // 读取pages目录下的所有子目录
  const pageDirs = fs.readdirSync(pagesDir).filter(dir => 
    fs.statSync(path.join(pagesDir, dir)).isDirectory()
  );
  
  /**
   * 自定义HTML加载器
   * 用于处理HTML中的组件include标签，并让Webpack能够监控到文件变化
   */
  function processHtmlTemplate(htmlPath) {
    return {
      loader: 'html-loader',
      options: {
        preprocessor: (content, loaderContext) => {
          // 告诉Webpack监控原始HTML文件
          loaderContext.dependency(htmlPath);
          // 处理组件include
          const processedContent = processHtmlIncludes(content, path.dirname(htmlPath));
          return processedContent;
        },
        minimize: false
      }
    };
  }
  
  // 为每个页面创建入口和HtmlWebpackPlugin
  pageDirs.forEach(pageName => {
    const pagePath = path.join(pagesDir, pageName); // 页面目录的绝对路径
    const htmlPath = path.join(pagePath, `${pageName}.html`); // 页面HTML文件的路径
    const jsPath = path.join(pagePath, `${pageName}.js`); // 页面JS文件的路径
    
    // 如果HTML文件存在，则创建对应的入口配置和HtmlWebpackPlugin
    if (fs.existsSync(htmlPath)) {
      // 设置入口文件
      entry[pageName] = [];
      
      // 添加公共JS文件(如果存在)
      const commonJsPath = path.join(__dirname, 'src/assets/js/common.js');
      if (fs.existsSync(commonJsPath)) {
        entry[pageName].push(commonJsPath);
      }
      
      // 添加页面特定JS文件(如果存在)
      if (fs.existsSync(jsPath)) {
        entry[pageName].push(jsPath);
      }
      
      // 创建HtmlWebpackPlugin实例，用于处理当前页面的HTML
      plugins.push(
        new HtmlWebpackPlugin({
          template: htmlPath, // 使用原始HTML文件路径
          filename: `${pageName}.html`, // 输出的HTML文件名
          chunks: entry[pageName].length > 0 ? [pageName] : [], // 仅引入当前页面的JS资源
          inject: 'body', // 将脚本注入到body标签底部
          minify: {
            collapseWhitespace: false,
            removeComments: true,
            removeRedundantAttributes: true,
            removeScriptTypeAttributes: true,
            removeStyleLinkTypeAttributes: true,
            useShortDoctype: true
          }
        })
      );
    }
  });
  
  return { entry, plugins };
}

// 调用函数获取入口和插件配置
const { entry, plugins } = getEntryAndHtmlWebpackPlugins();

// Webpack主配置导出
module.exports = {
  // 入口文件配置，由上面的函数自动生成
  entry,
  
  // 输出配置，控制打包后的文件生成规则
  output: {
    path: path.resolve(__dirname, 'dist'), // 输出目录的绝对路径
    filename: 'js/[name].[contenthash:8].js', // JS文件输出格式
    assetModuleFilename: 'assets/[hash][ext][query]', // 资源模块的默认输出格式
    clean: true // 自动清理输出目录
  },
  
  // 模块处理配置，定义各种文件类型的处理规则
  module: {
    rules: [
      // JavaScript文件处理规则
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: 'babel-loader'
      },
      
      // HTML文件处理规则
      {
        test: /\.html$/,
        use: [
          'html-loader',
          {
            loader: 'string-replace-loader',
            options: {
              search: /<!--\s*include:(.*?)\s*-->/g,
              replace: (match, componentPath) => {
                try {
                  // 解析组件路径
                  let fullPath;
                  if (componentPath.startsWith('/')) {
                    fullPath = path.resolve(__dirname, componentPath.substring(1));
                  } else if (componentPath.startsWith('components/')) {
                    fullPath = path.resolve(__dirname, 'src', componentPath);
                  } else {
                    // 获取当前处理的HTML文件路径
                    const htmlFilePath = this.resourcePath;
                    const htmlDir = path.dirname(htmlFilePath);
                    fullPath = path.resolve(htmlDir, componentPath);
                  }
                  
                  // 读取组件文件内容
                  if (fs.existsSync(fullPath)) {
                    const componentContent = fs.readFileSync(fullPath, 'utf8');
                    console.log(`成功包含组件: ${fullPath}`);
                    return componentContent;
                  } else {
                    console.error(`组件文件不存在: ${fullPath}`);
                    return `<!-- 组件未找到: ${componentPath} -->`;
                  }
                } catch (error) {
                  console.error(`包含组件时出错: ${componentPath}`, error);
                  return `<!-- 包含组件出错: ${componentPath} -->`;
                }
              }
            }
          }
        ]
      },
      
      // CSS文件处理规则
      {
        test: /\.(css|less)$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          'less-loader'
        ]
      },
      
      // 图片文件处理规则
      {
        test: /\.(png|jpe?g|gif|svg)$/,
        type: 'asset',
        generator: {
          filename: 'images/[name].[hash:8][ext]'
        },
        parser: {
          dataUrlCondition: {
            maxSize: 8 * 1024
          }
        }
      },
      
      // 字体文件处理规则
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/,
        type: 'asset',
        generator: {
          filename: 'fonts/[name].[hash:8][ext]'
        }
      }
    ]
  },
  
  // 插件配置，扩展Webpack功能
  plugins: [
    new CleanWebpackPlugin(),
    new MiniCssExtractPlugin({
      filename: 'css/[name].[contenthash:8].css'
    }),
    ...plugins
  ],
  
  // 开发服务器配置，用于本地开发环境
  devServer: {
    static: [
      {
        directory: path.join(__dirname, 'dist'),
        publicPath: '/'
      },
      {
        directory: path.join(__dirname, 'src'),
        publicPath: '/src'
      }
    ],
    compress: true,
    port: 9000,
    hot: true,
    open: true,
    watchFiles: [
      'src/**/*.html',
      'src/components/**/*.html',
      'src/**/*.css',
      'src/**/*.less',
      'src/**/*.js'
    ],
    client: {
      overlay: {
        errors: true,
        warnings: false
      }
    }
  },
  
  // 解析配置，控制模块的解析规则
  resolve: {
    extensions: ['.js', '.css'],
    alias: {
      '@assets': path.resolve(__dirname, 'src/assets'),
      '@pages': path.resolve(__dirname, 'src/pages')
    }
  }
};
