import { BoardView } from '@/Components/domain/BoardView';
import type { ContentItem, ContentStatusValue } from '@/types/domain';

interface ContentsBoardProps {
    contents: ContentItem[];
    isReadOnly: boolean;
    onSelect: (content: ContentItem) => void;
    onQuickAdd: (status: ContentStatusValue) => void;
    onMoveError: (message: string) => void;
}

export function ContentsBoard({
    contents,
    isReadOnly,
    onSelect,
    onQuickAdd,
    onMoveError,
}: ContentsBoardProps) {
    return (
        <BoardView
            contents={contents}
            onSelectContent={onSelect}
            onAddWithStatus={(status) => {
                if (!isReadOnly) {
                    onQuickAdd(status);
                }
            }}
            onMoveError={onMoveError}
        />
    );
}
