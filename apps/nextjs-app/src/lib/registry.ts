import type { IRole } from '@teable/core';
import type { IGetSpaceVo } from '@teable/openapi';
import type React from 'react';

class InternalRegistry<Entities extends IEntityMap> {
  private readonly map = new Map<keyof Entities, Entities[keyof Entities]>();

  public add<K extends keyof Entities>(name: K, item: Entities[K]) {
    if (!this.map.has(name)) {
      this.map.set(name, item);
    }
  }

  public get<K extends keyof Entities>(name: K): Entities[K] {
    if (!this.map.has(name)) {
      throw new Error(
        `组件 ${String(name)} 不存在，请在 企业版 的 _app.tsx 中使用 Registry.add('${String(name)}') 进行组件注册.`
      );
    }
    return this.map.get(name) as Entities[K];
  }
}

interface InviteModalProps {
  space?: IGetSpaceVo;
  baseId?: string;
  role?: IRole;
  children?: React.ReactNode;
}

interface NewSystemNotificationModalProps {}

export interface IEntityMap {
  InviteModal: React.ComponentType<InviteModalProps>;
  NewSystemNotificationModal: React.ComponentType<NewSystemNotificationModalProps>;
}

export const Registry = new InternalRegistry<IEntityMap>();
