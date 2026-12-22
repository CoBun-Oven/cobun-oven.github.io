// [English, 简体中文]. A reusable entry needs slug, title and description.
// Optional fields: body (array of bilingual paragraphs), link, date (ISO), topic.
// A bespoke product can specify a view under views/ and an art style.
export const products = [
 {slug:'cobun',title:['CoBun','CoBun'],description:['An open-source coding agent for local projects.','面向本地项目的开源 AI 编程助手。'],view:'cobun',art:'bun'},
 {slug:'hearth',title:['Hearth','Hearth'],description:['One workspace for model APIs, usage and costs.','接入模型 API，统一管理用量和费用。'],view:'hearth',art:'fire'}
]
export const topics = [
 {slug:'spatial-intelligence',featured:true,mode:1,title:['Spatial intelligence','空间智能'],
  description:['Can a model reason directly about geometry?','模型能直接理解几何关系吗？'],
  body:[['Imagine moving a single component in an assembly. Which faces still touch, and which parts can still move together?','想象把装配体中的一个零件移开。哪些面仍然接触，哪些零件还能一起运动？'],
  ['We want to study whether a model can predict which constraints survive that change, even when the same assembly is seen from another angle.','我们想研究模型能否判断移动后哪些约束依然成立，以及换个视角观察同一装配体时，判断是否一致。']]},
 {slug:'agent-systems',mode:0,title:['Agent systems','智能体系统'],
  description:['What should an agent remember when work stops?','任务中断后，智能体应该记住什么？'],
  body:[['A coding agent resumes a task after several hours. The project has changed, a test is failing, and an earlier decision may no longer apply.','编程智能体在几小时后重新接手一项任务。项目已经改动，一项测试没有通过，之前的决定也可能不再适用。'],
  ['We want to compare what happens when the agent receives a conversation history, a record of edits, or a summary of decisions. Can it spot stale assumptions before its next change?','我们想比较对话记录、修改历史和决策摘要对恢复任务的帮助。智能体能否在下次修改之前识别出已经过时的假设？']]},
 {slug:'model-architectures',mode:2,title:['Model architectures','模型架构'],
  description:['How does a model represent the same shape across viewpoints?','改变视角时，模型如何表示同一个物体？'],
  body:[['A shape can be represented by coordinates, a graph of connected parts, or an image. Each makes some relationships more explicit than others.','同一件物体可以用坐标、部件连接图或图像来描述。不同的表示方式会突出不同的关系。'],
  ['We want to compare which representations preserve structure when the object rotates, and how that affects a model’s ability to identify the same part.','我们想比较物体旋转时，哪些表示能保留结构信息，以及这种差异如何影响模型辨认同一零件的能力。']]}
]
export const publications = []
export const models = []
export const updates = []
