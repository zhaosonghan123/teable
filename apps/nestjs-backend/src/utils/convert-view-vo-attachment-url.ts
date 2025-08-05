import type { IFormViewOptions, IPluginViewOptions, IViewVo } from '@teable/core';
import { ViewType } from '@teable/core';
import { UploadType } from '@teable/openapi';
import StorageAdapter from '../features/attachments/plugins/adapter';
import { getFullStorageUrl } from '../features/attachments/plugins/utils';

export const convertViewVoAttachmentUrl = (viewVo: IViewVo) => {
  if (viewVo.type === ViewType.Form) {
    const formOptions = viewVo.options as IFormViewOptions;
    formOptions?.coverUrl &&
      (formOptions.coverUrl = formOptions.coverUrl
        ? getFullStorageUrl(StorageAdapter.getBucket(UploadType.Form), formOptions.coverUrl)
        : undefined);
    formOptions?.logoUrl &&
      (formOptions.logoUrl = formOptions.logoUrl
        ? getFullStorageUrl(StorageAdapter.getBucket(UploadType.Form), formOptions.logoUrl)
        : undefined);
  }
  if (viewVo.type === ViewType.Plugin) {
    const pluginOptions = viewVo.options as IPluginViewOptions;
    pluginOptions.pluginLogo = getFullStorageUrl(
      StorageAdapter.getBucket(UploadType.Plugin),
      pluginOptions.pluginLogo
    );
  }
  return viewVo;
};
