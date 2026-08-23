import { generateReactNativeHelpers } from "@uploadthing/expo";
import { OurFileRouter } from "../../../api/src/uploadthing/upload-router";

export const { useImageUploader, useDocumentUploader } =
  generateReactNativeHelpers<OurFileRouter>({
    //? This url must match with uploadthing main.ts file backend config
    url: `${process.env.EXPO_PUBLIC_SERVER_URL!}/api/uploadthing`,
  });
