# 个人动态空间 Lite

这是一个纯静态版本的个人动态网站，不需要后端、数据库、Render。

## 特点

- 注册 / 登录
- 发布文字动态
- 上传图片动态
- 动态列表按时间倒序
- 所有数据保存在浏览器 localStorage

## 适合场景

- 快速拿一个能打开的网页链接
- 做演示项目
- 不想配置服务器和数据库

## 本地打开

直接双击 `index.html` 即可。

## 推荐部署方式

### GitHub Pages

1. 新建 GitHub 仓库，例如 `personal-space-static`
2. 上传本目录全部文件
3. 打开仓库 `Settings`
4. 左侧进入 `Pages`
5. `Source` 选择 `Deploy from a branch`
6. `Branch` 选择 `main` 和 `/root`
7. 保存后等待几十秒
8. 会得到一个链接，例如：

`https://你的用户名.github.io/personal-space-static/`

### Netlify Drop

1. 打开 [https://app.netlify.com/drop](https://app.netlify.com/drop)
2. 把整个文件夹拖进去
3. 几秒后就会得到一个可访问链接

## 注意

- 这是静态演示版，不适合真正生产存储
- 数据只存在当前浏览器
- 换设备或清空浏览器数据后，内容会消失
