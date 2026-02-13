import Config from '../constants/config';

interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  url: string;
  asset_id: string;
  version: number;
}

export const uploadToCloudinary = async (imageUri: string): Promise<string> => {
  try {
    // Create form data
    const formData = new FormData();

    // Extract filename and type from URI
    const uriParts = imageUri.split('.');
    const fileType = uriParts[uriParts.length - 1];

    // Append file
    formData.append('file', {
      uri: imageUri,
      type: `image/${fileType}`,
      name: `avatar_${Date.now()}.${fileType}`,
    } as any);

    formData.append('upload_preset', Config.CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', 'course-app/avatars'); // Optional: organize uploads

    // Upload to Cloudinary
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${Config.CLOUDINARY_CLOUD_NAME}/image/upload`;

    const response = await fetch(cloudinaryUrl, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Cloudinary error:', errorData);
      throw new Error(errorData.error?.message || 'Failed to upload image');
    }

    const data: CloudinaryUploadResponse = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload image. Please try again.');
  }
};

// Optional: Delete image from Cloudinary
export const deleteFromCloudinary = async (publicId: string): Promise<boolean> => {
  try {
    // Note: Deletion requires authentication, so this is just a placeholder
    // In production, you'd call your backend to delete the image
    console.log('Delete image with public_id:', publicId);
    return true;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
};