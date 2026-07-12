import {
  BuiltInTemplateId,
  BuiltInTemplateSummary,
} from '../lib/templateDocuments';

type TemplateMenuProps = {
  open: boolean;
  templates: BuiltInTemplateSummary[];
  onToggle: () => void;
  onClose: () => void;
  onSelectTemplate: (templateId: BuiltInTemplateId) => void;
};

export function TemplateMenu({
  open,
  templates,
  onToggle,
  onClose,
  onSelectTemplate,
}: TemplateMenuProps) {
  return (
    <div className="template-menu">
      <button type="button" onClick={onToggle}>模板</button>
      {open && (
        <>
          <button
            type="button"
            className="recent-files-backdrop"
            aria-label="关闭模板列表"
            onClick={onClose}
          />
          <section className="template-panel" aria-label="模板与示例文件">
            {templates.map((template) => (
              <button
                key={template.id}
                type="button"
                className="template-item"
                onClick={() => onSelectTemplate(template.id)}
              >
                <span className="template-item-kicker">
                  {template.kind === 'example' ? '示例导图' : '内置模板'}
                </span>
                <strong>{template.title}</strong>
                <span>{template.description}</span>
              </button>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
