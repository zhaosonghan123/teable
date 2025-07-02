import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@teable/ui-lib';
import React from 'react';

interface CollaboratorModalTriggerProps {
  trigger: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

export const CollaboratorModalTrigger: React.FC<CollaboratorModalTriggerProps> = ({
  trigger,
  title,
  children,
}) => {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="flex h-[90%] max-w-3xl flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
};
