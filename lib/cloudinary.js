import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary with environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

/**
 * Upload a file to Cloudinary
 * @param {string|Buffer} file - The file buffer or URL to upload
 * @param {Object} options - Upload options
 * @returns {Promise<Object>} - Cloudinary upload response
 */
export const uploadToCloudinary = async (file, options = {}) => {
  try {
    // Default options
    const uploadOptions = {
      folder: options.folder || 'LawLevelUP',
      resource_type: options.resource_type || 'auto',
    };

    let result;
    
    // Handle Buffer uploads differently
    if (Buffer.isBuffer(file)) {
      result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        
        // Convert buffer to stream and pipe to uploadStream
        const Readable = require('stream').Readable;
        const readableInstanceStream = new Readable({
          read() {
            this.push(file);
            this.push(null);
          }
        });
        
        readableInstanceStream.pipe(uploadStream);
      });
    } else {
      // Handle string-based uploads (URLs or base64)
      result = await cloudinary.uploader.upload(file, uploadOptions);
    }
    
    return result;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
};

/**
 * Delete a file from Cloudinary
 * @param {string} publicId - The public ID of the file to delete
 * @returns {Promise<Object>} - Cloudinary deletion response
 */
export const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    throw error;
  }
};

export default cloudinary; 