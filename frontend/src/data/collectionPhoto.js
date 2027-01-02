import images from "./collectionImages.json";
export function collectionPhoto(key,fr){
 const image=images[key];
 if(!image)return null;
 return {...image,resized:image.src.startsWith("/archives/collection/")||image.src.includes("/thumb/"),caption:image[fr?"fr":"en"],credit:image.credit+" · Wikimedia Commons"};
}
