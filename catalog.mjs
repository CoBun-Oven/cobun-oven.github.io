import {products} from './content/products.mjs'
import {updates} from './content/journal.mjs'
export {products,updates}
export const topics = [
 {slug:'spatial-intelligence',featured:true,mode:1,title:['Spatial intelligence','空间智能'],
  description:['What if a model had an innate sense of space?','如果模型生来就懂空间呢？'],
  body:[
   ['Most multimodal models still treat the physical world as flat grids of pixels or strings of tokens. Once objects occlude each other or shift in scale, the spatial relationship often falls apart','今天的大多数多模态模型，依然习惯把三维世界压成平面的像素网格与一维词元\n物体一旦彼此遮挡、发生相对位移，或者尺度稍有变化，空间关系就很容易散架'],
   ['We are exploring native spatial perception from the ground up — asking how a model can hold geometry, distance, occlusion and physical constraints directly inside its internal representation','我们想从底层探索原生空间感知\n比起在二维输出之外再补一套后处理，我们更关心模型能否在内部直接建立几何、距离、遮挡与约束关系，让空间理解成为与语言一样自然的本能']
  ],
  note:{
   title:['Representing continuous space inside discrete models','离散模型里，如何安放连续的空间？'],
   body:[
    ['Language breaks cleanly into discrete words, yet physical space is continuous. Distance, orientation, contact and clearance change smoothly rather than jumping from one token to the next','语言天然由离散的词构成，而物理空间是连续的\n距离、朝向、接触与留白都在平滑变化，很难简单切成一个个彼此孤立的符号'],
    ['When a model relies only on 2D patch sequences, small changes in scale or relative position force it to re-infer geometry from scratch. A native spatial representation should keep metric structure and topological relations intact under motion and editing','如果模型只靠二维图像块去猜测三维世界，哪怕尺度或相对位置只变动了一点，往往也要从头推演\n我们希望找到一种原生的空间表征，在物体移动、局部编辑或遮挡发生时，依然稳稳守住度量尺度与拓扑关系'],
    ['This research is still at an early stage. We are starting with compact synthetic scenes and geometric constraint tasks — testing whether a model can reason about clearance, collision and alignment directly in 3D before scaling up','这项研究目前仍在早期探索阶段\n我们计划从轻量可控的三维几何与约束验证任务起步，先检验模型能否在内部直接判断间隙、干涉与对齐，再一步步走向更真实的物理与设计场景']
   ]
  }},
 {slug:'model-architectures',menuOrder:2,mode:2,title:['Model architectures','模型架构'],
  description:['How does space live inside an architecture?','空间感，如何长进模型架构里？'],
  body:[
   ['Standard sequence architectures excel at one-dimensional order, yet spatial structure lives across three axes, symmetries and local-to-global neighborhoods','主流序列架构擅长处理一维先后顺序，但真实空间里的关系同时展开在三维坐标、对称性与局部到全局的邻域之中'],
   ['We are studying what inductive biases, coordinate encodings and attention mechanisms allow a neural architecture to compute natively over space — keeping the design simple enough to scale, yet faithful to geometry','我们关注什么样的归纳偏置、几何位置编码与信息交互结构，能让模型原生完成空间计算\n目标是在保持架构简洁与可扩展的同时，不把几何结构在层间传递中丢掉']
  ],
  note:{
   title:['Beyond flattened 1D sequences','走出压扁的一维序列'],
   body:[
    ['Flattening a 3D scene into a 1D scan order places neighboring regions far apart in the sequence and forces attention layers to rediscover basic locality through data alone','把三维空间按扫描顺序压扁成一维序列，常常会把本该紧挨着的两处空间拉得很远，迫使注意力层耗费大量算力去重新学出最基础的邻近关系'],
    ['Instead of hard-coding brittle geometric rules, we are comparing how relative 3D positional encodings, equivariant operations and structured latent fields behave when trained end to end','我们不想写死脆弱的手工几何规则，而是在对照相对三维位置编码、等变操作与结构化隐空间在端到端训练下的表现，观察哪种机制既不束缚表达力，又能稳定保持空间一致性'],
    ['Right now we are running small-scale ablations to separate what genuinely improves spatial generalization from what merely memorizes training distributions','现阶段我们正从可控规模的消融实验入手，把真正带来空间泛化能力的结构设计，和仅仅记住训练分布的巧合区分开来']
   ]
  }},
 {slug:'agent-systems',menuOrder:1,mode:0,title:['Agent systems','智能体系统'],
  homeQuestion:['What should an agent remember when work stops?','任务中断后，智能体应该记住什么？'],
  description:['What should an agent remember when work stops?','任务中断后，智能体应该记住什么？'],
  body:[
   ['Long-horizon engineering work rarely finishes in a single uninterrupted turn. Context grows noisy, files change underneath, and the workspace itself becomes the only reliable source of truth','真实的长周期工程任务很少在一次连续对话里结束\n上下文会不断变杂，项目文件也可能已被他人改动，工作区本身才是唯一可靠的事实'],
   ['Alongside our developer tools, we study state continuity, re-verification boundaries and multi-agent handoff — how an agent decides what to carry forward and what to inspect fresh','伴随编程工具的打磨，我们持续研究长周期任务里的状态延续、重检边界与多智能体交接\n核心在于让智能体分清：哪些意图值得跨回合记住，哪些现状必须回到现场重新核实']
  ],
  note:{
   title:['State continuity and fresh verification','状态延续与现场重检'],
   body:[
    ['Carrying an entire chat log across sessions often preserves stale assumptions. Carrying only a vague summary loses the exact constraints that mattered','把整段历史对话原封不动带进下一回合，往往会把已经过时的假设一起带过来；只留一句含糊摘要，又容易丢掉真正关键的约束条件'],
    ['A reliable handoff separates durable intent from mutable workspace state: record the goal, the verification command and open trade-offs, then inspect the live repository before touching a single line','更稳妥的交接方式，是把「稳定意图」和「易变现状」拆开：只保留目标、验证方式与未决取舍，在动第一行代码前先回到真实代码库重新核对'],
    ['We test these ideas directly inside CoBun on real repository workflows, turning friction in multi-project drafts and task recovery into concrete system design constraints','这些想法会直接落进 CoBun 的真实本地项目工作流里验证，把多项目草稿、任务恢复与代码审查中的摩擦转化为具体的系统设计约束']
   ]
  }}
]
export const publications = []
export const models = []
