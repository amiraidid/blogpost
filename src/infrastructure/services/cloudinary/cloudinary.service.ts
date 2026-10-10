import { Inject, Injectable } from "@nestjs/common";
import { UploadApiErrorResponse, UploadApiResponse } from "cloudinary";
import * as streamifier from 'streamifier'


@Injectable()
export class CloudinaryService {
    constructor(@Inject('CLOUDINARY') private readonly cloudinary: any) { }

    async uploadImage(file: Express.Multer.File): Promise<UploadApiResponse> {
        return new Promise((resolve, reject) => {
            const uploadStream = this.cloudinary.uploader.upload_stream({
                folder: 'blog-images',
                format: '',
                resource_type: "auto",
                transformation: [
                    {
                        width: 1200,
                        height: 800,
                        crop: 'limit',
                        quality: 'auto',
                        fetch_format: 'auto',
                    },
                ],
            },
                (error: UploadApiErrorResponse, result: UploadApiResponse) => {
                    if (error) reject(error);
                    resolve(result);
                }
            )

            streamifier.createReadStream(file.buffer).pipe(uploadStream);
        });
    }

    async uploadMultipleImages(files: Express.Multer.File[]): Promise<UploadApiResponse[]> {
        return Promise.all(
            files.map(async (file) => await this.uploadImage(file))
        );
    }

    async deleteFile(publicId: string): Promise<any> {
        return await this.cloudinary.uploader.destroy(publicId);
    }
}