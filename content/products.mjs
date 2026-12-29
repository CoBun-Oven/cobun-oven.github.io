// One place for product copy, destinations and ordering across the site.
export const repository='CoBun-Oven/CoBun'
const source='https://github.com/'+repository

export const products=[
 {
  slug:'cobun',featured:1,title:['CoBun','CoBun'],view:'cobun',art:'bun',
  description:['An open-source coding agent for local projects.','面向本地项目的开源 AI 编程助手。'],
  pitch:['An open-source coding agent','开源 AI 编程助手'],
  intro:['Ask about your codebase, turn the conversation into a task, and review each change in your local project.','在本地项目里提问，把对话变成任务，逐行检查代码改动。'],
  demo:['Tell CoBun what you want to change in your local project, then review the edits line by line','和 CoBun 聊聊你想改的地方\n再逐行看看它改了哪些代码'],
  action:['Download CoBun','下载 CoBun'],url:source+'/releases/latest',
  links:[
   {label:['Source code','源代码'],url:source},
   {label:['User guide','使用指南'],url:source+'/blob/main/docs/USER_GUIDE.md'},
   {label:['China mirror','国内下载'],url:'https://cnb.cool/CoBun-Oven/CoBun/-/releases',china:true}
  ]
 },
 {
  slug:'hearth',featured:2,title:['Hearth','Hearth'],view:'hearth',art:'fire',
  description:['One workspace for model APIs, usage and costs.','接入模型 API，统一管理用量和费用。'],
  pitch:['One workspace for model APIs','统一的模型 API 工作台'],
  intro:['Connect your app with an OpenAI-compatible SDK. Manage API keys and track usage and costs for each request.','创建密钥，接入模型，查看每次调用的用量和费用。已有应用可沿用兼容 OpenAI 的 SDK。'],
  demo:['How much does one line of poetry cost? Try a sample API request in Hearth and send the verse back to the sea','请 AI 写一句诗，要花多少钱？\n在 Hearth 里试试，再把诗送回海面'],
  action:['Open workspace','打开工作台'],url:'https://api.norabrown.studio/portal/'
 }
]
