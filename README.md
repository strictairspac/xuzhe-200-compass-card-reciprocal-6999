# 绕针地学课·罗盘回合校核

绕针地学课的三位助教用已知教室基线练习罗盘读向。纸上直接平均会把 359 度和 1 度误读成南向，还可能忽视往返差或将不一致的站点并入总体。下一节课的展示员按复核单设置罗盘校正。

## 业务模块

1. 教学布点
2. 往返读向
3. 圆基准复核
4. 课程交接
5. 演算对照

核心数据包括 站点基线、往返读数、方向误差预算。

复核结果同时给出复测排期：一课只复测一条线。先保证每个练习组都能开练（没有组因选线而停练），再让本节练完整往返的组尽量多；下一节按同一口径排剩余站点。北门基线是甲组唯一的练习线，西梯口线由其余四组共用。

## 浏览器计算

回程读数旋转 180 度。先查正向与反向化读数的最短角距，再取向量合成均值，经参考方向换算带符号偏差。汇总只使用闭合和偏差都合格的样本，均值向量幅度过小时不给中心角。

预置方案和演示资料由 `src/domain/` 提供。记录、演算快照和交接凭证存入当前站点的浏览器存储。每次演算保存输入名称、参数和结果，已有签发记录可随结果导出 JSON。首次打开时装载样例，刷新时保留浏览器状态。

多个标签页可同时录入。每次保存先读回存储中的最新版本再合并本页要改的记录，因此两页先后保存不同站点不会互相覆盖；另一页保存后本页通过 `storage` 事件重新装载。演示身份存于标签页会话，切换身份只影响当前页。即使累积数百份演算，单次保存到录入页显示新读数也在浏览器本地完成，无需等待网络。

## 使用方式

```sh
docker compose up -d --build --wait
```

访问 http://localhost:18929。可在命令前添加 `FRONTEND_PORT=其他端口`。容器运行生产版静态页面，NGINX 对前端路由做回落。结束使用后执行 `docker compose down`。

本地开发使用 Node.js 22.23.4。执行 `npm ci` 和 `npm run dev`，生产构建执行 `npm run build`。

| 演示身份 | 录入记录 | 运行演算 | 签发 | 导出签发凭证 |
|---|---|---|---|---|
| 录入员 | 是 | 是 | 否 | 是 |
| 复核员 | 否 | 是 | 是 | 是 |
| 访客 | 否 | 否 | 否 | 否 |

这些身份用于离线演示流程和页面权限。同一浏览器站点上的人可通过页面切换身份，生产部署需要另行引入身份验证才能强制实施访问控制。

## 业务演练

1. 查看从北门到楼梯口的标准方向。
2. 分别录入正向和返程的角度。
3. 先用课堂门槛复查闭合差。
4. 改用讲台示范门槛查找不合格点。
5. 在对照页确认过零误差保留正确符号。
6. 由助教签发下一节课的复测清单。

## 技术栈

Vue 3.5.47, Vue Router 5.6.1, Pinia 4.1.0, Element Plus 2.14.9, Vite 8.4.1, TypeScript 6.0.3, Node.js 22.23.4, Web Storage, NGINX, Docker Compose

## 目录结构

```text
src/                         浏览器端应用
  main.ts                    挂载 Vue、Pinia、路由和 Element Plus 组件
  Shell.vue                  全局导航与演示身份切换
  router.ts                  五个业务页面的路由与默认跳转
  store.ts                   Pinia 工作区状态与更新订阅
  library.ts                 Element Plus 按钮与状态标签封装
  library-components.d.ts    全局组件的模板类型声明
  domain/                    本项目的业务数据和计算
    records.ts               「往返读向」的录入字段与初始样例
    controls.ts              「圆基准复核」的参数与对比方案
    analysis.ts              用对向化方位与圆均值分离过零读数的方向偏移并按离散度复核
    retest.ts                按练习组用线与整课容量排定本节、下节复测站点
  pages/                     路由页面
    Overview.vue             「教学布点」的示例图与当前进度
    Records.vue              「往返读向」的维护、检索和分组筛选
    Workbench.vue            「圆基准复核」的参数调整、选样与复核结果
    Handoff.vue              「课程交接」的历史、签发与凭证下载
    Compare.vue              「演算对照」对照两次演算的参数、输入、指标和发现
  components/                跨页面的界面组件
    FieldInput.vue           按字段类型显示数值、文本或选项输入
    MetricsStrip.vue         显示关键指标及读数口径
    PlotPanel.vue            把计算结果绘制成条形图或几何图
    RecordEditor.vue         编辑记录与确认删除
    RecordTable.vue          显示业务明细并进入编辑
    ResultPanel.vue          组织计算结论、指标、图表与逐项发现
    ScenarioPicker.vue       切换业务预设
    SectionHead.vue          统一页面标题与操作区
  core/                      共享数据模型与本地工作流
    types.ts                 录入记录、计算结果、快照和身份类型
    workspace.ts             项目信息、路由路径、角色权限与数字显示
    state.ts                 协调记录更新、演算与交接签发
    storage.ts               站点隔离存储、样例装载与读写保护
    validation.ts            字段范围、选项和输入转换规则
    records.ts               记录查找、分组与选样
    exports.ts               创建和下载交接 JSON
  styles/                    界面样式
    base.css                 配色、字体、表单元素与通用样式
    layout.css               导航、页面栅格和响应式布局
    results.css              指标、分析图和复核结果的样式
brief.json                   场景信息、页面标题、主题色与演示流程
index.html                   Vite 应用入口文档
package.json                 运行脚本与锁定的直接依赖
package-lock.json            npm ci 使用的完整依赖锁
vite.config.ts               Vue 插件及生产构建配置
tsconfig.json                TypeScript 和 Vue 模板类型检查配置
Dockerfile                   Node.js 构建与 NGINX 静态发布
compose.yaml                 前端服务、监听端口与健康检查
nginx.conf                   静态资源缓存、健康检查和前端路由回落
.env.example                 前端端口 FRONTEND_PORT 的配置样例
.dockerignore                排除依赖、日志和本地构建目录
.gitignore                   排除本地开发产物与环境文件
```
