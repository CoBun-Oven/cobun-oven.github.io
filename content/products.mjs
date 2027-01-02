// One place for product copy, destinations and ordering across the site.
export const repository='CoBun-Oven/CoBun'
const source='https://github.com/'+repository

export const products=[
 {
  slug:'cobun',featured:1,title:['CoBun','CoBun'],view:'cobun',art:'bun',
  description:['An open-source coding agent for local projects.','面向本地项目的开源 AI 编程助手。'],
  pitch:['An open-source coding agent','开源 AI 编程助手'],
  intro:['Ask about your codebase, turn the conversation into a task, and review each change in your local project.','在本地项目里提问，把对话变成任务，逐行检查代码改动'],
  demo:['An open-source coding agent for local projects.\nAsk about your code, turn chats into tasks, and review each diff line by line','面向本地项目的开源 AI 编程助手\n在项目里提问、拆解任务，逐行审查改动'],
  action:['Download CoBun','下载 CoBun'],url:source+'/releases/latest',
  links:[
   {label:['Source code','源代码'],url:source},
   {label:['User guide','使用指南'],url:source+'/blob/main/docs/USER_GUIDE.md'},
   {label:['China mirror','国内下载'],url:'https://cnb.cool/CoBun-Oven/CoBun/-/releases',china:true}
  ]
 },
 {
  slug:'elma',featured:2,title:['Elma','Elma'],view:'elma',
  description:['A conversation you can pick up across devices.','从手机到电脑，接着上次的话题聊'],
  pitch:['One conversation, wherever you are','换个地方，接着聊'],
  intro:['Start a poem on your phone. Sign in with the same account on your computer and finish it with Elma.','路上用手机写了半句诗？\n在电脑上登录同一账号，打开刚才的对话，和 Elma 一起写完'],
  demo:['Start a conversation on your phone, then pick it right back up on your computer','从手机到电脑，接着上次的话往下聊\n同一段对话，换个地方不断线'],
  action:['Open Elma','打开 Elma'],url:'https://api.norabrown.studio/chat/'
 },
 {
  slug:'hearth',featured:3,title:['Hearth','Hearth'],view:'hearth',art:'fire',
  description:['One workspace for model APIs, usage and costs.','接入模型 API，统一管理用量和费用。'],
  pitch:['One workspace for model APIs','统一的模型 API 工作台'],
  intro:['Connect your app with an OpenAI-compatible SDK. Manage API keys and track usage and costs for each request.','创建密钥，接入模型，查看每次调用的用量和费用。已有应用可沿用兼容 OpenAI 的 SDK'],
  demo:['One workspace for model APIs.\nSwitch models, stream replies, and track usage and cost clearly','统一的模型 API 工作台\n自由切换模型，看清每次调用的用量与费用'],
  action:['Open workspace','打开工作台'],url:'https://api.norabrown.studio/portal/'
 }
]
