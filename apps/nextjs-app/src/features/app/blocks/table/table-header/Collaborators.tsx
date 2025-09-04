import { ColorUtils, contractColorForTheme, getCollaboratorsChannel } from '@teable/core';
import { useTheme } from '@teable/next-themes';
import type { ICollaboratorUser } from '@teable/sdk';
import { useSession, CollaboratorWithHoverCard } from '@teable/sdk';
import { useConnection } from '@teable/sdk/hooks';
import { cn, Popover, PopoverContent, PopoverTrigger } from '@teable/ui-lib/shadcn';
import { isEmpty } from 'lodash';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import type { Presence } from 'sharedb/lib/client';

interface CollaboratorsProps {
  className?: string;
  maxAvatarLen?: number;
}

export const Collaborators: React.FC<CollaboratorsProps> = ({ className, maxAvatarLen = 2 }) => {
  const router = useRouter();
  const { connection } = useConnection();
  const { tableId } = router.query;
  const { user: sessionUser } = useSession();
  const { resolvedTheme } = useTheme();

  const [presence, setPresence] = useState<Presence>();
  const user = useMemo(
    () => ({
      id: sessionUser.id,
      avatar: sessionUser.avatar,
      name: sessionUser.name,
      email: sessionUser.email,
    }),
    [sessionUser]
  );
  const [users, setUsers] = useState<ICollaboratorUser[]>([{ ...user }]);
  const boardUsers = users.slice(0, maxAvatarLen);
  const hiddenUser = users.slice(maxAvatarLen);

  useEffect(() => {
    if (!connection || !tableId || !user) {
      return;
    }
    const channel = getCollaboratorsChannel(tableId as string);
    setPresence(connection.getPresence(channel));
    setUsers([{ ...user }]);
  }, [connection, tableId, user]);

  useEffect(() => {
    if (!presence) {
      return;
    }

    const channelTableId = presence.channel.split('_').pop();

    if (presence.subscribed && tableId !== channelTableId) {
      return;
    }

    presence.subscribe();

    const presenceKey = `${tableId}_${user.id}`;
    const localPresence = presence.create(presenceKey);
    localPresence.submit(user, (error) => {
      error && console.error('submit error:', error);
    });

    const receiveHandler = () => {
      let newUser;
      const { remotePresences } = presence;
      if (isEmpty(remotePresences)) {
        newUser = [{ ...user }];
      } else {
        const remoteUsers = Object.values(remotePresences);
        newUser = [{ ...user }, ...remoteUsers];
      }
      setUsers(newUser);
    };

    presence.on('receive', receiveHandler);

    return () => {
      presence.unsubscribe();
      presence?.removeListener('receive', receiveHandler);
    };
  }, [connection, presence, tableId, user]);

  return (
    <div className={cn('items-center flex', className)}>
      <div className="flex">
        {boardUsers?.map(({ id, name, avatar, email }, index) => {
          const borderColor = contractColorForTheme(
            ColorUtils.getRandomHexFromStr(`${tableId}_${id}`),
            resolvedTheme
          );
          return (
            <div
              key={id}
              className="relative"
              style={{
                marginLeft: index > 0 ? '-2px' : '0',
                zIndex: boardUsers.length - index,
              }}
            >
              <CollaboratorWithHoverCard
                id={id}
                name={name}
                avatar={avatar}
                email={email}
                borderColor={borderColor}
              />
            </div>
          );
        })}
      </div>
      {hiddenUser.length > 0 ? (
        <Popover>
          <PopoverTrigger asChild>
            <div
              className="relative size-6 shrink-0 grow-0 cursor-pointer select-none overflow-hidden rounded-full border-slate-200"
              style={{
                marginLeft: boardUsers && boardUsers.length > 0 ? '-2px' : '0',
                zIndex: boardUsers ? boardUsers.length + 1 : 1,
              }}
            >
              <p className="flex size-full items-center justify-center rounded-full border-2 bg-white text-center text-xs dark:bg-gray-800">
                +{hiddenUser.length}
              </p>
            </div>
          </PopoverTrigger>
          <PopoverContent className="max-h-64 w-36 overflow-y-auto">
            {hiddenUser.map(({ id, name, avatar, email }) => {
              const borderColor = contractColorForTheme(
                ColorUtils.getRandomHexFromStr(`${tableId}_${id}`),
                resolvedTheme
              );
              return (
                <div key={id} className="flex items-center truncate p-1">
                  <CollaboratorWithHoverCard
                    id={id}
                    name={name}
                    avatar={avatar}
                    email={email}
                    borderColor={borderColor}
                  />
                  <div className="flex-1 truncate pl-1">{name}</div>
                </div>
              );
            })}
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
};
