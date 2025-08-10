import { Trash2 } from '@teable/icons';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@teable/ui-lib/shadcn';
import type { ReactElement } from 'react';
import { useState, cloneElement } from 'react';
import { BaseTrashPage } from '../../trash/BaseTrashPage';

interface DatabaseTrashModalProps {
  children: ReactElement;
}

export const DatabaseTrashModal: React.FC<DatabaseTrashModalProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  const childrenWithProps = cloneElement(children, {
    ...children.props,
    onTrash: () => setIsOpen(true),
  });

  return (
    <>
      {childrenWithProps}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="flex max-h-[560px] max-w-[900px] flex-col gap-0 p-0">
          <DialogHeader className="border-b p-4">
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="size-5" />
              回收站
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">{isOpen && <BaseTrashPage />}</div>
        </DialogContent>
      </Dialog>
    </>
  );
};
