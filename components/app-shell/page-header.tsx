import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  /** Buttons on the right, e.g. the screen's primary action. */
  actions?: ReactNode;
}

/** Figma page "Header": H1 title, muted summary line, actions on the right. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex items-center gap-3">
      <div className="flex flex-1 flex-col gap-1">
        <h1 className="text-h1 font-semibold">{title}</h1>
        {description && (
          <p className="text-body text-muted-foreground">{description}</p>
        )}
      </div>
      {actions}
    </header>
  );
}
