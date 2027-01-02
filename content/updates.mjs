// Independent posts use {slug, date, category, title, description, body?, product?, topic?}.
// Release copy appears only when the corresponding public tag is in releases.json.
export const posts=[]
export const notes={
 'cobun-v3.5.8':{
  art:'revision.svg',spotlight:1,demo:'revision',
  title:['Revise a message and try again','刚才那句话，能再改改吗？'],
  description:['Edit an earlier message in place and ask CoBun for a new response, even several turns later.','聊了几轮，才发现最初的要求没说清？回到那条消息，改好后让 CoBun 再答一次'],
  body:[
   ['Move the pointer over one of your messages to see its actions. Choose Edit, change the wording and send it again.','把指针移到自己发过的消息上，选择编辑，改好后重新发送。需要补充的条件可以写回原来的问题里'],
   ['The desktop workspace also gives more room to your code. Drag a divider to resize or collapse a pane. The sidebar and context picker now use the same visual cues.','桌面端也给代码留出了更多空间。拖动分隔线就能调整或收起面板，侧栏和上下文选择器的操作标记也更统一了']
  ]
 },
 'cobun-v3.5.7':{
  spotlight:2,
  title:['From chat to a code review','一边看对话，一边审查代码'],
  description:['Move a chat into Task and read the changes alongside the conversation.','把讨论好的需求带进任务，逐行核对改动是否符合原先的要求'],
  body:[['Switch models during a conversation or choose image and video models for each chat. You can also preview the generated media in the workspace.','对话进行到一半也可以换模型。每个对话都能单独选择图像和视频模型，并在工作区预览生成结果']]
 },
 'cobun-v2.4.3':{
  title:['Review changes before they land','写回项目前，先检查改动'],
  description:['Choose the files to verify in an isolated copy, then decide what to apply.','选中准备交付的文件，先在独立副本里验证，再决定哪些改动写回项目'],
  body:[['If you edited a file while the task ran, CoBun stops before writing to it. Compare your copy with the proposed patch and keep the changes you want.','等待期间手动改了文件，CoBun 会先停下来。你可以对照当前文件和候选补丁，决定保留哪些内容']]
 },
 'cobun-v2.0.0':{
  title:['Pick up a task where you left off','从检查点继续任务'],
  description:['Pause a multi-stage task and resume it after restarting CoBun.','长任务可以分阶段执行，在检查点暂停，重启后接着做'],
  body:[['Use /mission in Task. To continue after a restart, provide the same mission name and request.','在任务中用 /mission 创建分阶段任务。重启后，使用相同的名称和请求即可继续']]
 },
 'cobun-v1.2.0':{
  title:['Recall corrections in long chats','找回长对话里修正过的要求'],
  description:['Chat can retrieve earlier instructions and the corrections you made later.','对话超出上下文窗口时，CoBun 能按当前问题找回早先的原话和后来的更正'],
  body:[['When files change after a check passes, Task now requests another review of the updated work.','文件再次修改后，之前通过的检查会失效。任务会根据最新改动请求复查']]
 },
 'cobun-v1.1.1':{
  title:['Keep working across projects','切换项目，任务继续'],
  description:['Leave a project while its chats and tasks keep running.','切换到另一个项目时，原来的对话和任务仍能在后台运行'],
  body:[['Open several projects at once and drag projects or conversations into the order you prefer. CoBun remembers the order after a restart.','可以同时展开多个项目，拖动项目和对话调整顺序。重启后仍会保留你的排列']]
 },
 'cobun-v1.0.0':{
  title:['CoBun gets a desktop window','CoBun 有了自己的桌面窗口'],
  description:['Open CoBun directly on macOS and Windows and take your chat history into Task.','在 macOS 和 Windows 上直接打开 CoBun，把之前的对话记录一起带入任务'],
  body:[['Switch between projects and use your own model IDs alongside models discovered through your account or API.','你可以在项目间切换，也可以把自定义模型和通过账户或 API 发现的模型放在一起使用']]
 }
}
