import { createDefaultDocument, createNodeId, ROOT_ID, serializeMindMapDocument, validateMindMapDocument } from './tree';
import { MindMapDocument, MindMapDocumentError, MindMapNode } from './types';

export type BuiltInTemplateKind = 'template' | 'example';

export type BuiltInTemplateId =
  | 'project-plan'
  | 'meeting-notes'
  | 'reading-notes'
  | 'problem-breakdown'
  | 'xzy-arbor-example';

export type BuiltInTemplateSummary = {
  id: BuiltInTemplateId;
  kind: BuiltInTemplateKind;
  title: string;
  description: string;
};

type TemplateNode = {
  text: string;
  note: string;
  collapsed: boolean;
  children: TemplateNode[];
};

type TemplateSource = {
  summary: BuiltInTemplateSummary;
  root: TemplateNode;
};

export const builtInTemplates: BuiltInTemplateSummary[] = [
  {
    id: 'project-plan',
    kind: 'template',
    title: '项目计划',
    description: '目标、里程碑、任务、风险',
  },
  {
    id: 'meeting-notes',
    kind: 'template',
    title: '会议记录',
    description: '议题、结论、行动项、跟进',
  },
  {
    id: 'reading-notes',
    kind: 'template',
    title: '读书笔记',
    description: '核心观点、摘录、联想、行动',
  },
  {
    id: 'problem-breakdown',
    kind: 'template',
    title: '问题拆解',
    description: '现象、原因、方案、验证',
  },
  {
    id: 'xzy-arbor-example',
    kind: 'example',
    title: 'XZY Arbor 功能示例',
    description: '节点、备注、折叠和导出示例',
  },
];

const templateSources: Record<BuiltInTemplateId, TemplateSource> = {
  'project-plan': {
    summary: builtInTemplates[0],
    root: {
      text: '项目计划',
      note: '',
      collapsed: false,
      children: [
        {
          text: '目标与范围',
          note: '先写清楚这次要解决什么，不解决什么。',
          collapsed: false,
          children: [
            { text: '目标', note: '', collapsed: false, children: [] },
            { text: '范围边界', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '里程碑',
          note: '',
          collapsed: false,
          children: [
            { text: '里程碑 1', note: '', collapsed: false, children: [] },
            { text: '里程碑 2', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '任务拆解',
          note: '',
          collapsed: false,
          children: [
            { text: '任务 A', note: '', collapsed: false, children: [] },
            { text: '任务 B', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '风险与依赖',
          note: '',
          collapsed: false,
          children: [
            { text: '关键风险', note: '', collapsed: false, children: [] },
            { text: '外部依赖', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '验收标准',
          note: '',
          collapsed: false,
          children: [
            { text: '必须满足', note: '', collapsed: false, children: [] },
          ],
        },
      ],
    },
  },
  'meeting-notes': {
    summary: builtInTemplates[1],
    root: {
      text: '会议记录',
      note: '',
      collapsed: false,
      children: [
        {
          text: '会议信息',
          note: '',
          collapsed: false,
          children: [
            { text: '时间', note: '', collapsed: false, children: [] },
            { text: '参会人', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '议题',
          note: '',
          collapsed: false,
          children: [
            { text: '议题 1', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '讨论结论',
          note: '',
          collapsed: false,
          children: [
            { text: '结论 1', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '行动项',
          note: '每个行动项可继续加负责人、截止时间等子节点。',
          collapsed: false,
          children: [
            {
              text: '行动项 1',
              note: '',
              collapsed: false,
              children: [
                { text: '负责人', note: '', collapsed: false, children: [] },
                { text: '截止时间', note: '', collapsed: false, children: [] },
              ],
            },
          ],
        },
        {
          text: '待跟进问题',
          note: '',
          collapsed: false,
          children: [
            { text: '问题 1', note: '', collapsed: false, children: [] },
          ],
        },
      ],
    },
  },
  'reading-notes': {
    summary: builtInTemplates[2],
    root: {
      text: '读书笔记',
      note: '',
      collapsed: false,
      children: [
        {
          text: '书籍信息',
          note: '',
          collapsed: false,
          children: [
            { text: '书名', note: '', collapsed: false, children: [] },
            { text: '作者', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '核心观点',
          note: '',
          collapsed: false,
          children: [
            { text: '观点 1', note: '', collapsed: false, children: [] },
            { text: '观点 2', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '重要摘录',
          note: '摘录保持纯文本；长段内容可以放备注。',
          collapsed: false,
          children: [
            { text: '摘录 1', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '个人联想',
          note: '',
          collapsed: false,
          children: [
            { text: '联想 1', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '可执行行动',
          note: '',
          collapsed: false,
          children: [
            { text: '行动 1', note: '', collapsed: false, children: [] },
          ],
        },
      ],
    },
  },
  'problem-breakdown': {
    summary: builtInTemplates[3],
    root: {
      text: '问题拆解',
      note: '',
      collapsed: false,
      children: [
        {
          text: '问题现象',
          note: '',
          collapsed: false,
          children: [
            { text: '现象描述', note: '', collapsed: false, children: [] },
            { text: '复现条件', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '影响范围',
          note: '',
          collapsed: false,
          children: [
            { text: '影响用户', note: '', collapsed: false, children: [] },
            { text: '影响模块', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '可能原因',
          note: '',
          collapsed: false,
          children: [
            { text: '原因假设 1', note: '', collapsed: false, children: [] },
            { text: '原因假设 2', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '解决方案',
          note: '',
          collapsed: false,
          children: [
            { text: '方案 A', note: '', collapsed: false, children: [] },
            { text: '方案 B', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '验证计划',
          note: '',
          collapsed: false,
          children: [
            { text: '验证步骤', note: '', collapsed: false, children: [] },
          ],
        },
      ],
    },
  },
  'xzy-arbor-example': {
    summary: builtInTemplates[4],
    root: {
      text: 'XZY Arbor 功能示例',
      note: '这份示例导图展示当前版本最核心的编辑和输出能力。',
      collapsed: false,
      children: [
        {
          text: '节点编辑',
          note: '',
          collapsed: false,
          children: [
            { text: 'Enter 新建同级', note: '', collapsed: false, children: [] },
            { text: 'Tab 新建子节点', note: '', collapsed: false, children: [] },
            { text: 'Delete 删除节点', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '拖拽与结构整理',
          note: '拖拽支持 before / inside / after 三种落点。',
          collapsed: false,
          children: [
            { text: '同级重排', note: '', collapsed: false, children: [] },
            { text: '移动到其他父节点下', note: '', collapsed: false, children: [] },
            { text: '折叠目标会在粘贴或加入子节点时自动展开', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '备注与上下文',
          note: '',
          collapsed: false,
          children: [
            { text: '节点支持纯文本备注', note: '右侧备注面板不会写入独立文件。', collapsed: false, children: [] },
            { text: '无选中节点时备注入口禁用', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '导出与复用',
          note: '',
          collapsed: true,
          children: [
            { text: '保存为 JSON 导图', note: '', collapsed: false, children: [] },
            { text: '导出 Markdown 大纲', note: '', collapsed: false, children: [] },
            { text: '从模板快速开始', note: '', collapsed: false, children: [] },
          ],
        },
        {
          text: '工程边界',
          note: '',
          collapsed: false,
          children: [
            { text: '固定右向树布局', note: '', collapsed: false, children: [] },
            { text: '不支持富文本、云同步和多标签页', note: '', collapsed: false, children: [] },
          ],
        },
      ],
    },
  },
};

export function createDocumentFromTemplate(templateId: BuiltInTemplateId): MindMapDocument {
  const source = templateSources[templateId];
  if (!source) {
    throw new MindMapDocumentError('INVALID_DOCUMENT', '模板不存在');
  }

  const document: MindMapDocument = {
    version: 1,
    root: createNodeFromTemplate(source.root, true),
    viewport: createDefaultDocument().viewport,
  };

  validateMindMapDocument(document);
  serializeMindMapDocument(document);
  return document;
}

function createNodeFromTemplate(node: TemplateNode, isRoot: boolean): MindMapNode {
  return {
    id: isRoot ? ROOT_ID : createNodeId(),
    text: node.text,
    note: node.note,
    collapsed: node.collapsed,
    children: node.children.map((child) => createNodeFromTemplate(child, false)),
  };
}
