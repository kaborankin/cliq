// lib/utils/utils.ts (for TypeScript)
export const placeholderImageUrl = '/placeholder.png';

 
  export function formatDescription(text: string | undefined): string {
    if (!text) return "";
     // Replace <br> tags with new lines
    let formattedText = text.replace(/<br\s*\/?>/gi, '\n');
  // Replace other HTML tags that might be present, as required, example bold
     formattedText = formattedText.replace(/<\/?b>/gi, '');
     // Replace multiple newlines with single newlines
   formattedText = formattedText.replace(/\n+/g, '\n');

   return formattedText;
 }