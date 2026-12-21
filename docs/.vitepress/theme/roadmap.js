// 学习地图的数据：首页的地图从这里读。
// 状态按"网页能不能读"来标：
//   done  = 这一页写好了，可以读
//   doing = 正在写
//   todo  = 还没开始
// 小块有 link 才能点进去。

export const roadmap = [
  {
    tag: 'stage 0',
    title: '地基：从 NumPy 到手写回归',
    sub: 'NumPy、向量化、梯度、最大似然，最后不调包写出线性回归和逻辑回归',
    status: 'doing',
    items: [
      { tag: '第 1 页', title: 'NumPy：shape、axis 和广播', status: 'doing', link: '/01-numpy-shape' },
      { tag: '第 2 页', title: '向量化：softmax 和交叉熵', status: 'todo', link: '/02-vectorize' },
      { tag: '第 3 页', title: '梯度和数值梯度检验', status: 'todo', link: '/03-gradient' },
      { tag: '第 4 页', title: '最大似然就是交叉熵', status: 'todo', link: '/04-mle' },
      { tag: '第 5 页', title: '从零训练线性回归和逻辑回归', status: 'todo', link: '/05-regression' }
    ]
  },
  {
    tag: 'stage 1',
    title: '手搓神经网络',
    sub: '写一个能自动求导的小引擎，用它训练一个小的多层网络',
    status: 'todo',
    items: [
      { tag: '1', title: '自动求导引擎 micrograd', status: 'todo' },
      { tag: '2', title: '多层感知机 MLP', status: 'todo' },
      { tag: '3', title: '字符级语言模型', status: 'todo' }
    ]
  },
  {
    tag: 'stage 2',
    title: 'Transformer',
    sub: '读懂注意力机制，自己实现一个能生成文本的小 Transformer',
    status: 'todo',
    items: [
      { tag: '1', title: '注意力机制', status: 'todo' },
      { tag: '2', title: '位置编码与 LayerNorm', status: 'todo' },
      { tag: '3', title: '手写 decoder-only Transformer', status: 'todo' }
    ]
  },
  {
    tag: 'stage 3',
    title: 'CS336：从零做语言模型',
    sub: '分词、架构、GPU 与并行、扩展规律、数据、后训练',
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

export const statusLabel = { done: '已完结', doing: '正在更新', todo: '未开始' }
