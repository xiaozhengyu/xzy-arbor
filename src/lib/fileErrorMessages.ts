import { MindMapDocumentError } from './types';

export function toOpenUserMessage(error: unknown): string {
  if (error instanceof MindMapDocumentError) {
    if (error.code === 'INVALID_JSON') {
      return '所选文件不是有效的 JSON，当前导图未被替换。';
    }
    if (error.code === 'UNSUPPORTED_VERSION') {
      return '所选导图版本暂不支持，当前导图未被替换。';
    }
    if (error.code === 'INVALID_DOCUMENT') {
      return '所选文件不是合法的 XZY Arbor 导图，当前导图未被替换。';
    }
    if (error.code === 'READ_FAILED') {
      return '读取文件失败，当前导图未被替换。';
    }
  }

  if (error instanceof Error) {
    return `${error.message}，当前导图未被替换。`;
  }

  return '打开失败，当前导图未被替换。';
}

export function toSaveUserMessage(_error: unknown): string {
  return '保存失败，当前导图仍有未保存更改。';
}

export function toExportUserMessage(_error: unknown): string {
  return '导出 Markdown 失败，当前导图未受影响。';
}

export function toTemplateUserMessage(error: unknown): string {
  if (error instanceof MindMapDocumentError && error.code === 'INVALID_DOCUMENT') {
    return '模板数据无效，当前导图未被替换。';
  }

  return '模板创建失败，当前导图未被替换。';
}

export function toUserMessage(error: unknown): string {
  if (error instanceof MindMapDocumentError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return '操作失败';
}
