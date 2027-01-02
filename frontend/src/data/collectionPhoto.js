import images from "./collectionImages.json";
export function collectionPhoto(key,fr){
 const image=images[key];
 if(!image)return null;
 return {...image,caption:image[fr?"fr":"en"],credit:image.credit+" · Wikimedia Commons"};
}
