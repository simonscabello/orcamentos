import { Link } from '@inertiajs/react';
import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type PageHeaderProps = {
    title: string;
    description?: string;
    /** Rótulo curto acima do título (ex.: "Orçamento"). */
    eyebrow?: string;
    /** Link de volta exibido acima do título. */
    backHref?: string;
    backLabel?: string;
    /** Ação principal da página, alinhada à direita no desktop. */
    action?: ReactNode;
    className?: string;
};

export function PageHeader({
    title,
    description,
    eyebrow,
    backHref,
    backLabel = 'Voltar',
    action,
    className,
}: PageHeaderProps) {
    const heading = (
        <div className="min-w-0">
            {eyebrow && (
                <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                    {eyebrow}
                </p>
            )}
            <h1 className="text-2xl font-bold tracking-tight text-pretty break-words text-foreground sm:text-display">
                {title}
            </h1>
            {description && (
                <p className="mt-1 text-sm text-pretty text-muted-foreground">
                    {description}
                </p>
            )}
        </div>
    );

    // Com link de volta, as ações ficam na mesma linha dele: o título ganha a
    // largura toda e nomes longos não ficam espremidos ao lado dos botões.
    if (backHref) {
        return (
            <header className={cn('mb-5', className)}>
                <div className="mb-2 flex min-h-9 items-center justify-between gap-3">
                    <Link
                        href={backHref}
                        className="-ml-2 inline-flex min-h-9 min-w-0 items-center gap-1 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ChevronLeft
                            className="size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span className="truncate">{backLabel}</span>
                    </Link>
                    {action && <div className="shrink-0">{action}</div>}
                </div>
                {heading}
            </header>
        );
    }

    // Sem link de volta (listagens), a ação desce para a linha de baixo quando
    // não cabe ao lado do título, em vez de quebrar o texto palavra por palavra.
    return (
        <header
            className={cn(
                'mb-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-3',
                className,
            )}
        >
            {heading}
            {action && <div className="shrink-0">{action}</div>}
        </header>
    );
}
