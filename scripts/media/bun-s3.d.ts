/** The slice of Bun's built-in S3 client the media scripts use; the repo does not load Bun's types. */
declare module 'bun' {
  export class S3Client {
    constructor(options: {
      accessKeyId: string
      secretAccessKey: string
      bucket: string
      endpoint: string
    })
    write(
      key: string,
      data: Uint8Array | Blob | string,
      options?: { type?: string },
    ): Promise<number>
    size(key: string): Promise<number>
  }
  export function file(path: string): Blob
}
