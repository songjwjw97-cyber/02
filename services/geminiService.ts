// This service is currently unused in the "Lite" Starforce mode to ensure maximum speed.
// Kept for future potential flavor text generation features.

export const checkApiKey = () => {
    return !!process.env.API_KEY;
}
