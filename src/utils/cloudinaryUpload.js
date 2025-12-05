// src/utils/cloudinaryUpload.js

// Accessing environment variables with VITE_ prefix (required by Vite)
const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

/**
 * Uploads a file (Image/Video) to Cloudinary using the unsigned upload preset.
 * * @param {File} file - The file object to upload (from input type="file").
 * @returns {Promise<string>} - The secure URL of the uploaded asset.
 */
export const uploadImageToCloudinary = async (file) => {
    
    // 1. Critical Check: Ensure credentials are set
    if (!cloudName || !uploadPreset) {
        console.error("Cloudinary Configuration Missing:", { cloudName, uploadPreset });
        // Throw an error that matches the original error message for clarity
        throw new Error("Cloudinary credentials are not set in .env file or are missing VITE_ prefix. Check VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.");
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    
    // Optional: Add a folder path for better organization in Cloudinary dashboard
    formData.append('folder', 'devsphere_portfolio_assets'); 

    const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

    try {
        const response = await fetch(uploadUrl, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            // Handle HTTP errors from Cloudinary API (e.g., preset mismatch, file type error)
            const errorData = await response.json();
            console.error("Cloudinary API Error:", errorData);
            throw new Error(`Cloudinary upload failed: ${errorData.error?.message || 'Server responded with an error.'}`);
        }

        const data = await response.json();
        // Return the secure URL from the response (HTTPS link)
        return data.secure_url; 
        
    } catch (error) {
        console.error("Network or Fetch Error during Cloudinary upload:", error);
        // Re-throw the error so the calling component (BioManager) can catch it
        throw new Error(`Upload failed due to network error: ${error.message}`);
    }
};