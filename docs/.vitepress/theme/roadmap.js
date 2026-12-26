// 学习地图的数据：首页的地图从这里读。
// 状态按"网页能不能读"来标：
//   done  = 这一页写好了，可以读
//   doing = 正在写
//   todo  = 还没开始
// 能不能点由状态决定：todo 的不能点；开始写了就改成 doing，有 link 就能点进去。
// short 是曲线下面的短名字。
// pic 是入口页上那张小图的名字，画法在 demos/pixel/math.js 的 thumb。
// extra 是一章的附录，跳过不读也行，所以不算进度。
// children 是一章里的子页，状态规则一样；读者学完几个子页，小香蕉就走这一格的几分之几。

export const roadmap = [
  {
    short: '地基',
    title: '地基：从 NumPy 到手写回归',
    sub: '把香蕉变成数字，最后不调包，训练出一个会认香蕉的模型',
    status: 'doing',
    items: [
      {
        tag: '第 1 章', title: 'NumPy 入门', status: 'done', link: '/01-numpy',
        children: [
          { tag: '1.1', title: '数组和 shape', sub: '看见香蕉背后的数字', pic: 'digits', status: 'done', link: '/01-1-array-shape' },
          { tag: '1.2', title: '按位置取数', sub: '只裁下香蕉把', pic: 'crop', status: 'done', link: '/01-2-indexing' },
          { tag: '1.3', title: '筛选和修改', sub: '把香蕉从背景里抠出来', pic: 'mask', status: 'done', link: '/01-3-masking' },
          { tag: '1.4', title: '数组变形', sub: '数字不变，换个队形', pic: 'reshape', status: 'done', link: '/01-4-reshape' },
          { tag: '1.5', title: '沿着一个方向算', sub: '把整根香蕉压成一排', pic: 'sum', status: 'done', link: '/01-5-axis' },
          { tag: '1.6', title: '广播', sub: '一个数，调亮整张图', pic: 'add', status: 'done', link: '/01-6-broadcast' },
          { tag: '1.7', title: '动手写六个小工具', sub: '换你来写，当场运行', pic: 'bright', status: 'done', link: '/01-7-practice' }
        ],
        extra: { tag: '附', title: '零碎但有用的', sub: '列表、排序、拼接，用到再来查', status: 'done', link: '/01-8-extra' }
      },
      {
        tag: '第 2 章', title: '图像分类入门', status: 'done', link: '/02-vectorize',
        children: [
          { tag: '2.1', title: '欧氏距离', sub: '算出两张图差多远', pic: 'compare', status: 'done', link: '/02-1-nearest' },
          { tag: '2.2', title: '距离矩阵', sub: '不写循环，一次比一百张', pic: 'table', status: 'done', link: '/02-2-distance-matrix' },
          { tag: '2.3', title: '点积和矩阵乘法', sub: '换个算法，又快又省内存', pic: 'grid', status: 'done', link: '/02-3-matmul' },
          { tag: '2.4', title: '线性层', sub: '给每个答案打一个分', pic: 'weight', status: 'done', link: '/02-4-linear' },
          { tag: '2.5', title: 'softmax', sub: '把分数变成概率', pic: 'share', status: 'done', link: '/02-5-softmax' },
          { tag: '2.6', title: '数值稳定性', sub: '数太大，算出来全是 nan', pic: 'overflow', status: 'done', link: '/02-6-stability' },
          { tag: '2.7', title: '交叉熵', sub: '用一个数，说清猜得有多差', pic: 'loss', status: 'done', link: '/02-7-cross-entropy' },
          { tag: '2.8', title: '动手写 softmax 和交叉熵', sub: '换你来写，当场运行', pic: 'code', status: 'done', link: '/02-8-practice' }
        ]
      },
      {
        tag: '第 3 章', title: '梯度', status: 'done', link: '/03-gradient',
        children: [
          { tag: '3.1', title: '梯度', sub: '闭着眼睛，摸出哪边是下坡', pic: 'slope', status: 'done', link: '/03-1-gradient' },
          { tag: '3.2', title: '数值梯度', sub: '拧一点点，看损失变多少', pic: 'nudge', status: 'done', link: '/03-2-numeric' },
          { tag: '3.3', title: '链式法则', sub: '一关一关，把倍数乘起来', pic: 'chain', status: 'done', link: '/03-3-chain' },
          { tag: '3.4', title: '交叉熵和平方误差', sub: '错得最离谱，反而学不动', pic: 'flat', status: 'done', link: '/03-4-saturate' },
          { tag: '3.5', title: '梯度的矩阵形式', sub: '把三张图混成一张', pic: 'mix', status: 'done', link: '/03-5-matrix' },
          { tag: '3.6', title: '梯度检验', sub: '不报错的错，怎么抓', pic: 'check', status: 'done', link: '/03-6-check' },
          { tag: '3.7', title: '动手写梯度', sub: '换你来写，当场运行', pic: 'code', status: 'done', link: '/03-7-practice' }
        ]
      },
      {
        tag: '第 4 章', title: '最大似然', status: 'done', link: '/04-mle',
        children: [
          { tag: '4.1', title: '似然', sub: '看着结果，审问原因', pic: 'coin', status: 'done', link: '/04-1-likelihood' },
          { tag: '4.2', title: '最大似然估计', sub: '取个对数，爬到山顶', pic: 'peak', status: 'done', link: '/04-2-mle' },
          { tag: '4.3', title: '高斯分布', sub: '用一座钟，罩住一堆香蕉', pic: 'bell', status: 'done', link: '/04-3-gaussian' },
          { tag: '4.4', title: '损失函数的来历', sub: '交叉熵不是凑出来的', pic: 'origin', status: 'done', link: '/04-4-origin' },
          { tag: '4.5', title: '先验', sub: '常识和数据拔河', pic: 'tug', status: 'done', link: '/04-5-prior' },
          { tag: '4.6', title: '动手写似然', sub: '换你来写，当场运行', pic: 'code', status: 'done', link: '/04-6-practice' }
        ]
      },
      {
        tag: '第 5 章', title: '从零训练', status: 'done', link: '/05-regression',
        children: [
          { tag: '5.1', title: '线性回归', sub: '让所有正方形的面积最小', pic: 'fit', status: 'done', link: '/05-1-linear-regression' },
          { tag: '5.2', title: '正规方程', sub: '一步跳到碗底', pic: 'bowl', status: 'done', link: '/05-2-normal-equation' },
          { tag: '5.3', title: '梯度下降', sub: '步子太大，会飞出去', pic: 'hops', status: 'done', link: '/05-3-descent' },
          { tag: '5.4', title: '特征缩放', sub: '公里换成米，训练就垮了', pic: 'scale', status: 'done', link: '/05-4-scaling' },
          { tag: '5.5', title: '逻辑回归', sub: '一条线，分开熟的和没熟的', pic: 'split', status: 'done', link: '/05-5-logistic' },
          { tag: '5.6', title: '训练一个认香蕉的模型', sub: '从全 0 开始，看它自己学会', pic: 'grown', status: 'done', link: '/05-6-train' },
          { tag: '5.7', title: '动手写训练', sub: '换你来写，当场运行', pic: 'code', status: 'done', link: '/05-7-practice' }
        ]
      }
    ]
  },
  {
    short: '神经网络',
    title: '手搓神经网络',
    sub: '写一个会自己求导的小引擎，让模型学会拼出 banana',
    status: 'todo',
    items: [
      { tag: '1', title: '自动求导引擎 micrograd', status: 'todo' },
      { tag: '2', title: '多层感知机 MLP', status: 'todo' },
      { tag: '3', title: '字符级语言模型', status: 'todo' }
    ]
  },
  {
    short: 'Transformer',
    title: 'Transformer',
    sub: '读懂注意力，让模型能接着你的话往下写',
    status: 'todo',
    items: [
      { tag: '1', title: '注意力机制', status: 'todo' },
      { tag: '2', title: '位置编码与 LayerNorm', status: 'todo' },
      { tag: '3', title: '手写 decoder-only Transformer', status: 'todo' }
    ]
  },
  {
    short: '语言模型',
    title: '从零做语言模型',
    sub: '从分词到后训练，造出一个能陪你聊天的 banana',
    status: 'todo',
    items: [
      { tag: '1', title: '分词', status: 'todo' },
      { tag: '2', title: '模型架构', status: 'todo' },
      { tag: '3', title: 'GPU 与并行', status: 'todo' },
      { tag: '4', title: '扩展规律与数据', status: 'todo' },
      { tag: '5', title: '后训练', status: 'todo' }
    ]
  }
]

/** 没写的页面不给点。首页地图和顶部目录都用这一条规则。 */
export const canRead = (item) => Boolean(item.link) && item.status !== 'todo'

export const statusLabel = { done: '已完结', doing: '正在更新', todo: '未开始' }
