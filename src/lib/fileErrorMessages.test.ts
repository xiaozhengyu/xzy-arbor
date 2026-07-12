import { describe, expect, it } from 'vitest';
import {
  toExportUserMessage,
  toOpenUserMessage,
  toSaveUserMessage,
  toTemplateUserMessage,
  toUserMessage,
} from './fileErrorMessages';
import { DocumentErrorCode, MindMapDocumentError } from './types';

function documentError(code: DocumentErrorCode, message = '内部错误'): MindMapDocumentError {
  return new MindMapDocumentError(code, message);
}

describe('file error messages', () => {
  it.each([
    ['INVALID_JSON', '所选文件不是有效的 JSON，当前导图未被替换。'],
    ['UNSUPPORTED_VERSION', '所选导图版本暂不支持，当前导图未被替换。'],
    ['INVALID_DOCUMENT', '所选文件不是合法的 XZY Arbor 导图，当前导图未被替换。'],
    ['READ_FAILED', '读取文件失败，当前导图未被替换。'],
  ] satisfies Array<[DocumentErrorCode, string]>)('maps %s in the open flow', (code, message) => {
    expect(toOpenUserMessage(documentError(code))).toBe(message);
  });

  it('preserves the existing open-flow fallback messages', () => {
    expect(toOpenUserMessage(new Error('桌面能力不可用'))).toBe('桌面能力不可用，当前导图未被替换。');
    expect(toOpenUserMessage(null)).toBe('打开失败，当前导图未被替换。');
  });

  it('uses stable save and export failure messages', () => {
    expect(toSaveUserMessage(documentError('WRITE_FAILED'))).toBe('保存失败，当前导图仍有未保存更改。');
    expect(toSaveUserMessage(null)).toBe('保存失败，当前导图仍有未保存更改。');
    expect(toExportUserMessage(documentError('WRITE_FAILED'))).toBe('导出 Markdown 失败，当前导图未受影响。');
    expect(toExportUserMessage(null)).toBe('导出 Markdown 失败，当前导图未受影响。');
  });

  it('distinguishes invalid template data from other failures', () => {
    expect(toTemplateUserMessage(documentError('INVALID_DOCUMENT'))).toBe('模板数据无效，当前导图未被替换。');
    expect(toTemplateUserMessage(documentError('WRITE_FAILED'))).toBe('模板创建失败，当前导图未被替换。');
  });

  it('maps known and unknown general errors', () => {
    expect(toUserMessage(documentError('INVALID_MOVE', '不能移动到此处'))).toBe('不能移动到此处');
    expect(toUserMessage(new Error('失败原因'))).toBe('失败原因');
    expect(toUserMessage(undefined)).toBe('操作失败');
  });
});
