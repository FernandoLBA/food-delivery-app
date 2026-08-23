import type { JwtPayload } from '@food-delivery/types';
import { Request } from 'express';
import { createUploadthing, type FileRouter } from 'uploadthing/express';

type AuthenticatedRequest = Request & { user?: JwtPayload };

const f = createUploadthing();

/**
 * Defines the UploadThing routes used to upload restaurant and menu item images
 * and return their configurations.
 */
export const uploadRouter: FileRouter = {
  restaurantImage: f({
    image: {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
  })
    .middleware(({ req }) => {
      const authReq = req as AuthenticatedRequest;
      const user = authReq.user as Partial<{ sub: unknown }> | undefined;
      const uploadedBy = typeof user?.sub === 'string' ? user.sub : 'unknown';

      return { uploadedBy };
    })
    .onUploadComplete(({ file, metadata }) => {
      console.log('Upload complete by:', metadata.uploadedBy);
      console.log('File URL:', file.ufsUrl);

      return { url: file.ufsUrl }; //? it returns the configuration for restaurant image
    }),
  menuItemImage: f({
    image: {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
  })
    .middleware(({ req }) => {
      const authReq = req as AuthenticatedRequest;
      const user = authReq.user as Partial<{ sub: unknown }> | undefined;
      const uploadedBy = typeof user?.sub === 'string' ? user.sub : 'unknown';

      return { uploadedBy };
    })
    .onUploadComplete(({ file }) => {
      return { url: file.ufsUrl }; //? it returns the configuration for menu items images
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;
